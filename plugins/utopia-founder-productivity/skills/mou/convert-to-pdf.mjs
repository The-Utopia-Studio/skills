/**
 * Convert a DOCX file to PDF by rendering it as HTML in a headless browser.
 *
 * Usage: node .claude/skills/mou/convert-to-pdf.mjs <input.docx> [output.pdf]
 *
 * Reads the DOCX, converts to styled HTML, renders in Chromium via Playwright,
 * and prints to PDF with A4 page size.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const inputPath = path.resolve(process.argv[2]);
if (!inputPath || !fs.existsSync(inputPath)) {
  console.error("Usage: node convert-to-pdf.mjs <input.docx> [output.pdf]");
  process.exit(1);
}

const outputPath = process.argv[3]
  ? path.resolve(process.argv[3])
  : inputPath.replace(/\.docx$/i, ".pdf");

async function docxToHtml(docxPath) {
  const { default: mammoth } = await import("mammoth");
  const result = await mammoth.convertToHtml({ path: docxPath });
  return result.value;
}

async function renderPdf(htmlContent, pdfPath) {
  const styledHtml = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @page {
    size: A4;
    margin: 1.38in 1in 1in 1in;
  }
  * { box-sizing: border-box; }
  body {
    font-family: 'Times New Roman', Times, serif;
    font-size: 11pt;
    line-height: 1.15;
    color: #000;
    margin: 0;
    padding: 0;
  }
  h1, h2, h3 {
    font-size: 12pt;
    font-weight: bold;
    margin-top: 18pt;
    margin-bottom: 6pt;
    page-break-after: avoid;
  }
  p {
    margin: 0 0 6pt 0;
    text-align: justify;
    orphans: 3;
    widows: 3;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    page-break-inside: avoid;
  }
  td {
    vertical-align: top;
    padding: 3pt 6pt;
  }
  .cover-page {
    text-align: center;
    padding-top: 3in;
    page-break-after: always;
  }
  .cover-page h1 {
    font-size: 16pt;
    margin-bottom: 36pt;
  }
  .cover-page .between {
    font-size: 12pt;
    margin-bottom: 24pt;
  }
  .cover-page .party-name {
    font-size: 16pt;
    font-weight: bold;
    margin-bottom: 24pt;
  }
</style>
</head>
<body>
${htmlContent}
</body>
</html>`;

  const tmpHtml = pdfPath.replace(/\.pdf$/i, "_tmp.html");
  fs.writeFileSync(tmpHtml, styledHtml, "utf8");

  const browserPaths = [
    process.env.CHROME_PATH,
    "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
    "/opt/pw-browsers/chromium/chrome",
    "/opt/pw-browsers/chromium_headless_shell/headless_shell",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ].filter(Boolean);

  // Also check playwright browser directories
  const pwDir = process.env.PLAYWRIGHT_BROWSERS_PATH || "/opt/pw-browsers";
  if (fs.existsSync(pwDir)) {
    const dirs = fs.readdirSync(pwDir);
    for (const d of dirs) {
      if (d.startsWith("chromium")) {
        const candidates = [
          path.join(pwDir, d, "chrome-linux", "chrome"),
          path.join(pwDir, d, "chrome-linux", "headless_shell"),
          path.join(pwDir, d, "chrome"),
          path.join(pwDir, d, "headless_shell"),
        ];
        browserPaths.push(...candidates);
      }
    }
  }

  const executablePath = browserPaths.find((p) => p && fs.existsSync(p));
  if (!executablePath) {
    // Try launching without explicit path (Playwright default)
    console.log("No explicit browser path found, trying Playwright default...");
  }

  const launchOpts = { headless: true };
  if (executablePath) {
    launchOpts.executablePath = executablePath;
  }

  const browser = await chromium.launch(launchOpts);
  const page = await browser.newPage();
  await page.goto(pathToFileURL(tmpHtml).href, { waitUntil: "networkidle", timeout: 30000 });
  await page.pdf({
    path: pdfPath,
    format: "A4",
    margin: { top: "1.38in", bottom: "1in", left: "1in", right: "1in" },
    printBackground: true,
  });
  await browser.close();

  // Clean up temp HTML
  fs.unlinkSync(tmpHtml);
  console.log(`Generated: ${pdfPath}`);
}

// Check for mammoth
try {
  await import("mammoth");
} catch {
  console.log("Installing mammoth for DOCX-to-HTML conversion...");
  const { execSync } = await import("child_process");
  execSync("npm install mammoth --no-save", { stdio: "inherit" });
}

const htmlContent = await docxToHtml(inputPath);
await renderPdf(htmlContent, outputPath);
