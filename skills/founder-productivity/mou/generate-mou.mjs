/**
 * Generate a professional MOU as DOCX from a JSON data file.
 *
 * Usage: node .claude/skills/mou/generate-mou.mjs <data.json> [output-name]
 *
 * The JSON data file must contain the fields described in SKILL.md.
 * Output name defaults to "MOU_<PartyA>_<PartyB>".
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  BorderStyle,
  PageBreak,
  TabStopType,
  TabStopPosition,
  SectionType,
  convertInchesToTwip,
} from "docx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const dataPath = process.argv[2];
if (!dataPath) {
  console.error("Usage: node generate-mou.mjs <data.json> [output-name]");
  process.exit(1);
}

const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));
const outputName =
  process.argv[3] ||
  `MOU_${(data.partyA?.shortName || "PartyA").replace(/\s+/g, "_")}_${(data.partyB?.shortName || "PartyB").replace(/\s+/g, "_")}`;

const FONT = "Times New Roman";
const FONT_SIZE_BODY = 22; // half-points (11pt)
const FONT_SIZE_HEADING = 24; // 12pt
const FONT_SIZE_TITLE = 32; // 16pt
const LINE_SPACING = 276; // 1.15x in twips (240 * 1.15)

function text(content, opts = {}) {
  return new TextRun({
    text: content,
    font: FONT,
    size: opts.size || FONT_SIZE_BODY,
    bold: opts.bold || false,
    italics: opts.italics || false,
    underline: opts.underline ? {} : undefined,
  });
}

function bodyPara(runs, opts = {}) {
  const runsArr = Array.isArray(runs) ? runs : [text(runs)];
  return new Paragraph({
    children: runsArr,
    spacing: { after: 120, line: LINE_SPACING },
    alignment: opts.alignment || AlignmentType.JUSTIFIED,
    indent: opts.indent,
    ...opts.extra,
  });
}

function heading(content, level = 1) {
  return new Paragraph({
    children: [text(content, { bold: true, size: FONT_SIZE_HEADING })],
    spacing: { before: 240, after: 120, line: LINE_SPACING },
    alignment: AlignmentType.LEFT,
  });
}

function numberedHeading(number, title) {
  return new Paragraph({
    children: [text(`${number}.  ${title}`, { bold: true, size: FONT_SIZE_HEADING })],
    spacing: { before: 240, after: 120, line: LINE_SPACING },
    alignment: AlignmentType.LEFT,
  });
}

function subNumbered(number, content, opts = {}) {
  const runsArr =
    typeof content === "string"
      ? [text(content)]
      : Array.isArray(content)
        ? content
        : [content];
  return bodyPara(runsArr, {
    indent: { left: convertInchesToTwip(0.5) },
    ...opts,
  });
}

function subSubNumbered(number, content) {
  const runsArr = typeof content === "string" ? [text(content)] : content;
  return bodyPara(runsArr, {
    indent: { left: convertInchesToTwip(1.0) },
  });
}

const noBorder = {
  top: { style: BorderStyle.NONE, size: 0 },
  bottom: { style: BorderStyle.NONE, size: 0 },
  left: { style: BorderStyle.NONE, size: 0 },
  right: { style: BorderStyle.NONE, size: 0 },
};

function sigCell(lines) {
  return new TableCell({
    children: lines.map(
      (l) =>
        new Paragraph({
          children: [text(l)],
          spacing: { after: 60 },
        }),
    ),
    borders: noBorder,
    width: { size: 50, type: WidthType.PERCENTAGE },
  });
}

function emptyCell() {
  return new TableCell({
    children: [new Paragraph({ children: [] })],
    borders: noBorder,
    width: { size: 5, type: WidthType.PERCENTAGE },
  });
}

// Build sections
const a = data.partyA;
const b = data.partyB;
const project = data.project;
const term = data.term;
const governing = data.governingLaw || "the State of Qatar";
const dispute = data.disputeResolution || "amicable negotiation, failing which by arbitration";
const confidentialitySurvival = data.confidentialitySurvivalYears || 3;
const terminationNoticeDays = term?.terminationNoticeDays || 30;
const dataProtectionLaw =
  data.dataProtectionLaw ||
  'Qatari Law No. (13) of year 2016 on "Protecting Personal Data Privacy"';

const effectiveDateDisplay = term?.effectiveDate || "[DATE]";
const expiryDisplay = term?.expiryDate || term?.initialTerm || "[DATE/PERIOD]";

// Build the full document
const children = [];

// --- COVER PAGE ---
children.push(
  new Paragraph({ children: [], spacing: { before: 4000 } }),
  new Paragraph({
    children: [text("MEMORANDUM OF UNDERSTANDING", { bold: true, size: FONT_SIZE_TITLE })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 600, line: LINE_SPACING },
  }),
  new Paragraph({
    children: [text("BETWEEN", { size: FONT_SIZE_HEADING })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: LINE_SPACING },
  }),
  new Paragraph({
    children: [text(a.legalName, { bold: true, size: FONT_SIZE_TITLE })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: LINE_SPACING },
  }),
  new Paragraph({
    children: [text("AND", { size: FONT_SIZE_HEADING })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 400, line: LINE_SPACING },
  }),
  new Paragraph({
    children: [text(b.legalName, { bold: true, size: FONT_SIZE_TITLE })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 200, line: LINE_SPACING },
  }),
);

// Page break after cover
children.push(new Paragraph({ children: [new PageBreak()] }));

// --- TITLE ---
children.push(
  new Paragraph({
    children: [text("MEMORANDUM OF UNDERSTANDING", { bold: true, size: FONT_SIZE_HEADING })],
    alignment: AlignmentType.CENTER,
    spacing: { after: 240, line: LINE_SPACING },
  }),
);

// --- PREAMBLE ---
children.push(
  bodyPara([
    text('THIS MEMORANDUM OF UNDERSTANDING (this "MOU") is entered into this '),
    text(effectiveDateDisplay, { bold: true }),
    text(";"),
  ]),
  bodyPara([text("BETWEEN:", { bold: true })]),
);

// Party A identification
const aDesc = `${a.legalName}, a ${a.entityType || "limited liability company"}, ${a.incorporationDetails || `incorporated under the laws of ${governing}`}${a.registrationNumber ? `, with Registration number ${a.registrationNumber}` : ""} having its registered office at ${a.address || "[ADDRESS]"}${a.poBox ? ` with P.O. Box: ${a.poBox}` : ""}${a.fax ? `, Fax No. ${a.fax}` : ""}, referred to hereinafter as (the "First Party");`;
children.push(bodyPara(aDesc));

children.push(bodyPara("And"));

// Party B identification
const bLabel = b.referenceLabel || "Second Party";
const bDesc = `${b.legalName}, a ${b.entityType || "limited liability company"}, ${b.incorporationDetails || `incorporated under the laws of ${governing}`}${b.registrationNumber ? `, with Commercial Registration No. ${b.registrationNumber}` : ""} having its registered office at ${b.address || "[ADDRESS]"}${b.poBox ? ` P.O. Box: ${b.poBox}` : ""}${b.fax ? ` Fax No.: ${b.fax}` : ""}, hereinafter referred to as the ("${bLabel}");`;
children.push(bodyPara(bDesc));

children.push(
  bodyPara(
    `The First Party and the ${bLabel} are referred to hereinafter collectively as the "Parties" and individually as the "Party".`,
  ),
);

// --- RECITALS ---
children.push(heading("RECITALS"));
children.push(
  bodyPara(
    `WHEREAS, the First Party ${a.background || "has special experience and expertise in its field of operations"};`,
  ),
);
children.push(
  bodyPara(
    `WHEREAS, the ${bLabel} ${b.background || "has special experience and expertise in its field of operations"}; and`,
  ),
);
children.push(
  bodyPara(
    `WHEREAS, the Parties are interested to enter into discussions with respect to ${project?.name || "the Project"} (the "Project") subject to the terms and conditions of this MOU;`,
  ),
);
children.push(
  bodyPara(
    "NOW, THEREFORE, in consideration of the mutual promises and covenants hereinafter contained, the Parties hereto agree as follows:",
    { alignment: AlignmentType.JUSTIFIED },
  ),
);

// --- ARTICLE 1: INTEGRAL PART ---
children.push(numberedHeading(1, "Integral Part"));
children.push(
  subNumbered(
    "1.1",
    "The above Recitals shall be considered as an integral and interpretative part of this MOU.",
  ),
);

// --- ARTICLE 2: PURPOSE ---
children.push(numberedHeading(2, "Purpose"));
children.push(
  subNumbered(
    "2.1",
    "The purpose of this MOU is to set forth the terms and conditions which shall govern the discussions between the Parties in relation to the Project.",
  ),
);

// --- ARTICLE 3: THE PROJECT ---
children.push(numberedHeading(3, "The Project"));
children.push(
  subNumbered(
    "3.1",
    "The Parties contemplate a potential cooperation between them directly or through their affiliates and subsidiaries as may be applicable.",
  ),
);
children.push(
  subNumbered(
    "3.2",
    `The Parties anticipate a particular interest in ${project?.description || "[PROJECT DESCRIPTION]"}.`,
  ),
);
if (project?.areas) {
  children.push(
    subNumbered(
      "3.3",
      `The specific areas of cooperation include: ${project.areas}.`,
    ),
  );
}
children.push(
  subNumbered(
    "",
    '(The contemplated opportunities and interests mentioned above shall be referred to in this MOU as the "Project").',
  ),
);

// --- ARTICLE 4: ROLES AND RESPONSIBILITIES ---
children.push(numberedHeading(4, "Roles and Responsibilities"));
children.push(
  subNumbered(
    "4.1",
    `The Parties shall cooperate together in good faith in view of ${project?.name || "the Project"}.`,
  ),
);
if (data.roles?.partyA) {
  children.push(
    subNumbered("4.2", [
      text("The First Party shall: ", { bold: true }),
      text(data.roles.partyA),
    ]),
  );
}
if (data.roles?.partyB) {
  children.push(
    subNumbered("4.3", [
      text(`The ${bLabel} shall: `, { bold: true }),
      text(data.roles.partyB),
    ]),
  );
}
if (data.roles?.shared) {
  children.push(subNumbered("4.4", `The Parties shall jointly: ${data.roles.shared}`));
}

// --- ARTICLE 5: CONFIDENTIALITY ---
children.push(numberedHeading(5, "Confidentiality and Data Protection"));
children.push(
  subNumbered(
    "5.1",
    "In fulfilling their obligations under this Agreement, the Parties may need to disclose Confidential Information to each other and their respective personnel.",
  ),
);
children.push(
  subNumbered(
    "5.2",
    "Any provisions of a non-disclosure agreement executed between the Parties shall be binding on the Parties and shall be deemed incorporated into and considered as integral part of the obligations of this Agreement.",
  ),
);
children.push(
  subNumbered(
    "5.3",
    "The Parties agree that any such Confidential Information shall be treated by the receiving Party as confidential and shall not be used for any purpose other than the performance of this Agreement.",
  ),
);
children.push(
  subNumbered(
    "5.4",
    "The Parties shall ensure that their respective personnel shall not (except in the proper course of their duties):",
  ),
);
children.push(
  subSubNumbered(
    "5.4.1",
    "Use or exploit any Confidential Information for their own purposes or those of any third party.",
  ),
);
children.push(
  subSubNumbered(
    "5.4.2",
    "Disclose, facilitate the disclosure of, or communicate or publish to any person, company, or other organization whatsoever (and shall use their best endeavours to prevent such disclosure, communication, or publication of) any Confidential Information.",
  ),
);
children.push(
  subSubNumbered(
    "5.4.3",
    'Make any adverse or derogatory comments about any affiliated companies ("Affiliate") or any personnel and shall not do or omit to do anything which shall, or may, bring any Affiliate or any personnel into disrepute; and/or',
  ),
);
children.push(
  subSubNumbered(
    "5.4.4",
    "Make any copy, record, or memorandum (whether in writing or in electronic format) of any Confidential Information.",
  ),
);
children.push(
  subNumbered(
    "5.5",
    "Each Party shall ensure that it shall, and procures that its personnel shall, promptly return to the other Party all Confidential Information in their possession or under their control upon request by the other Party.",
  ),
);
children.push(
  subNumbered(
    "5.6",
    "Each Party agrees to employ the same means used to protect its own Confidential Information, and in any event, not less than reasonable means, to prevent the disclosure and protect the Confidential Information obtained pursuant to this Agreement.",
  ),
);
children.push(
  subNumbered(
    "5.7",
    "Upon request by the disclosing Party, at any time during the term of this Agreement or promptly upon termination of the Agreement, any Confidential Information furnished or disclosed under this Agreement shall be promptly returned to the disclosing Party within ten (10) days following notification by the disclosing Party. Alternatively, at the disclosing Party's option and upon notification to the receiving Party, the receiving Party shall delete and/or destroy all Confidential Information.",
  ),
);
children.push(
  subNumbered(
    "5.8",
    `The Parties agree that the obligations under this Section shall survive the termination of this Agreement for a period of ${confidentialitySurvival === 1 ? "one (1) year" : `${numberToWords(confidentialitySurvival)} (${confidentialitySurvival}) years`}.`,
  ),
);
children.push(
  subNumbered(
    "5.9",
    'For the purposes of this provision, "Confidential Information" means any information and data of whatever nature disclosed by a Party to the other, which is identified as confidential at the time of disclosure, or which should be understood to be confidential by the nature of the information or the circumstances of the disclosure. This shall include, without limitation, business plans, strategies, financial information, methodologies, technical information, trade secrets, design concepts, processes, know-how, sales and marketing contacts and information, price lists, business projections, and customer lists.',
  ),
);
children.push(
  subNumbered(
    "5.10",
    `The Parties acknowledge and agree to comply with all applicable laws and regulations governing the protection of personal data, including but not limited to ${dataProtectionLaw}. Both Parties hereby undertake to abide by and adhere to the provisions outlined in said law, its related regulations and guidelines, ensuring that all processing of personal data is conducted in accordance with the requirements thereof. Furthermore, the Parties agree to cooperate fully with each other to ensure compliance with applicable data protection laws, regulations and guidelines throughout the duration of their relationship.`,
  ),
);

// --- ARTICLE 6: NON-BINDING EFFECT ---
children.push(numberedHeading(6, "Non-Binding Effect"));
children.push(
  subNumbered(
    "6.1",
    "The Parties acknowledge that this Memorandum of Understanding (MOU) solely outlines the terms and conditions for discussions regarding the Project and is not intended to be exhaustive in defining the Project's terms.",
  ),
);
children.push(
  subNumbered(
    "6.2",
    'The Parties understand that nothing in this MOU shall compel either Party to enter into or proceed with the finalization of any agreement or other commitments. Neither Party shall, under any circumstances, assert against the other any claim for damages arising from or related to the Parties\' failure, for any reason, to negotiate and finalize a definitive agreement concerning the Project.',
  ),
);

// --- ARTICLE 7: LIMITATION OF LIABILITY ---
children.push(numberedHeading(7, "Limitation of Liability"));
children.push(
  subNumbered(
    "7.1",
    "Except for breaches of Clause 8 (Proprietary Rights) and Clause 5 (Confidentiality), if either Party breaches this Agreement, the non-breaching Party's remedy shall be limited to recovering its direct costs and applicable overhead incurred in fulfilling its obligations.",
  ),
);
children.push(
  subNumbered(
    "7.2",
    'Neither Party shall be liable to the other Party ("Aggrieved Party") for the loss of profits, loss of use, or interruption of business, nor for consequential, indirect, special, punitive, or incidental damages incurred by the Aggrieved Party as a result of any breach of this MOU, even if such Party shall have acquired knowledge of the potential for those damages.',
  ),
);
children.push(
  subNumbered(
    "7.3",
    "Both Parties agree that this limitation of liability shall apply to all claims, actions, or demands, including, but not limited to, those arising from breach of contract, breach of warranty, negligence, strict liability, or any other legal or equitable theory.",
  ),
);
children.push(
  subNumbered(
    "7.4",
    "The Parties also agree that this limitation of liability shall extend to cover the respective affiliates, officers, directors, employees, agents, representatives, and subcontractors of each Party.",
  ),
);
children.push(
  subNumbered(
    "7.5",
    'Nothing in this clause shall limit either Party\'s liability for: (a) death or personal injury resulting from its negligence; (b) fraud or fraudulent misrepresentation; (c) gross negligence; (d) wilful misconduct; (e) breach of confidentiality obligations under this MOU; or (f) any other liability which cannot be excluded or limited under applicable law.',
  ),
);
children.push(
  subNumbered(
    "7.6",
    'In the event of any dispute or claim arising out of or in connection with this MOU, the Parties agree to cooperate in good faith to resolve the matter promptly and amicably, without prejudice to Article 14 "Dispute Resolution" of this MOU.',
  ),
);

// --- ARTICLE 8: PROPRIETARY RIGHTS ---
children.push(numberedHeading(8, "Proprietary Rights"));
children.push(
  subNumbered(
    "8.1",
    `Each of the First Party and the ${bLabel} shall retain ownership of all proprietary rights, including intellectual property rights, held prior to this Agreement. Parties agree not to utilize the intellectual property of the other Party without prior written consent. Unless otherwise agreed, any inventions, discoveries, technologies, trademarks, or copyrights developed during or after this Agreement shall remain the property of the originating Party.`,
  ),
);
children.push(
  subNumbered(
    "8.2",
    "Except as explicitly provided herein, neither Party gains any interest or license to use the other Party's Intellectual Property Rights existing at the Agreement's commencement or developed independently thereafter.",
  ),
);
children.push(
  subNumbered(
    "8.3",
    "Parties and their personnel must not infringe upon any third-party Intellectual Property Rights during Agreement performance. Any breach must be promptly reported to the other Party.",
  ),
);
children.push(
  subNumbered(
    "8.4",
    "All software, documentation, and materials supplied by one Party to the other shall remain the supplier's property and must be returned upon Agreement termination.",
  ),
);
children.push(
  subNumbered(
    "8.5",
    "Notes, documents, and data, regardless of format, remain the property of the respective Party.",
  ),
);

// --- ARTICLE 9: NOTICES ---
children.push(numberedHeading(9, "Notices"));
children.push(
  subNumbered(
    "9.1",
    "Any notices required hereunder shall be made by email (unless required otherwise by laws) or in writing, signed by the Party giving it and shall be personally delivered, sent by courier, certified mail, or fax to the address of the notified Party as set forth hereabove, or to such other address as that Party may designate in writing.",
  ),
);
children.push(
  subNumbered(
    "9.2",
    "A notice shall be deemed to be received: (a) at the time of delivery, if delivered personally; (b) three business days following delivery, if sent by courier; (c) in the case of fax or email, on the day of transmission if sent before 3:30 p.m. on any Business Day and otherwise at 8:30 a.m. on the next Business Day provided that, at the time of proven transmission/sending.",
  ),
);

// --- ARTICLE 10: COSTS ---
children.push(numberedHeading(10, "Costs"));
children.push(
  subNumbered(
    "10.1",
    "Unless expressly agreed upon in writing by both Parties, each Party shall be responsible for covering all costs and expenses arising from their involvement in this MOU.",
  ),
);
children.push(
  subNumbered(
    "10.2",
    "Neither Party shall be entitled to seek reimbursement or compensation of any nature from the other Party pertaining to this MOU and the activities conducted under it.",
  ),
);

// --- ARTICLE 11: TERM AND TERMINATION ---
children.push(numberedHeading(11, "Term and Termination"));
children.push(
  subNumbered(
    "11.1",
    [
      text('The term of this MOU shall commence on '),
      text(effectiveDateDisplay, { bold: true }),
      text(' ("Effective Date") and expire on '),
      text(expiryDisplay, { bold: true }),
      text(' ("Initial Term"), unless sooner terminated as set forth herein. The Parties may extend the term of this MOU by mutual written agreement signed by the authorised representatives of the Parties.'),
    ],
  ),
);
children.push(
  subNumbered(
    "11.2",
    `Either Party shall have the right to terminate this MOU at any time without court order and without any liability or obligation whatsoever upon giving the other Party ${terminationNoticeDays} calendar days prior written notice.`,
  ),
);
children.push(
  subNumbered(
    "11.3",
    "This MOU shall be deemed terminated if the Parties enter into a definitive agreement with respect to the Project during the Initial Term or any extension thereof.",
  ),
);
children.push(
  subNumbered(
    "11.4",
    "This MOU may be terminated by either Party with immediate effect and without court order for any of the following reasons: (i) breach by the other Party of any material provision of this MOU; (ii) Either Party becomes insolvent or goes into liquidation or receivership or is admitted to the benefits of any procedure for settlement of debts or is declared bankrupt.",
  ),
);
children.push(
  subNumbered(
    "11.5",
    "Termination/expiration of this MOU shall not affect the rights or obligations of the Parties with respect to intellectual property rights and protection of confidential and proprietary information.",
  ),
);
children.push(
  subNumbered(
    "11.6",
    "In the event of the termination/expiry of this MOU, each Party shall return all property and materials belonging to the other Party and hereby undertakes not to use the proprietary or confidential information of the other Party in any manner whatsoever without seeking the prior written consent of the other Party.",
  ),
);

// --- ARTICLE 12: MISCELLANEOUS ---
children.push(numberedHeading(12, "Miscellaneous"));
children.push(
  subNumbered("12.1", [
    text("Assignment. ", { bold: true }),
    text(
      "Neither Party shall assign or transfer or purport to assign or transfer this MOU or any part thereof to third parties, without the prior written consent of the other Party.",
    ),
  ]),
);
children.push(
  subNumbered("12.2", [
    text("Relationship Between Parties. ", { bold: true }),
    text(
      "Nothing in this MOU shall constitute or be deemed to constitute or construed to constitute any partnership, joint-venture or relationship of principal and agent between the Parties or to provide either Party with the right, power or authority, whether express or implied, to create any duty or obligation on behalf of the other Party other than the obligations provided for in this MOU. It is fully understood by the Parties that no party shall have authority or power to bind the other to enter into contract in the name of the other or create any liability against the other in any way for any purpose.",
    ),
  ]),
);
children.push(
  subNumbered("12.3", [
    text("Entire Agreement. ", { bold: true }),
    text(
      "This MOU constitutes the entire agreement and understanding between the Parties with respect to the Project. It is agreed that this MOU supersedes and replaces all earlier discussions, communications, understandings, and arrangements of any kind between the Parties relating to the subject matter described herein.",
    ),
  ]),
);
children.push(
  subNumbered("12.4", [
    text("Amendment. ", { bold: true }),
    text(
      "This MOU is not exhaustive and may need amendment and/or additions in order to reflect the ongoing progress in relation to the subject matter hereof and each Party therefore agrees to cooperate and negotiate in good faith with the other Party so as to ensure that this MOU can be modified and/or added to in order to reflect such ongoing progress. However, the Parties agree that no amendment to this MOU shall be valid unless set forth in writing and duly executed by the authorised representatives of both Parties.",
    ),
  ]),
);
children.push(
  subNumbered("12.5", [
    text("Waiver. ", { bold: true }),
    text(
      "A waiver by any Party of any right under this MOU shall be in writing and signed by the Party waiving such right. Except as expressly stated herein: (i) the waiver of either Party of any right under this MOU shall not constitute a waiver of any further right hereunder; (ii) the failure of either Party to exercise in any respect any right provided for such Party in this MOU, or in law, shall not be deemed a waiver of such right or any other right available to such Party at any time during any term of this MOU.",
    ),
  ]),
);
children.push(
  subNumbered("12.6", [
    text("Severability. ", { bold: true }),
    text(
      "If any term, clause or provision of this MOU or the application thereof, becomes or declared to be invalid, illegal, void or unenforceable to any extent, the validity, legality and enforceability of the remaining provisions shall not in any way be affected or impaired thereby and each of the provisions of this MOU shall be valid, legal and enforceable to the fullest extent permitted by law.",
    ),
  ]),
);
children.push(
  subNumbered("12.7", [
    text("Good Faith Negotiations. ", { bold: true }),
    text(
      "The Parties are entering into this MOU in good faith and with a view to reaching definitive agreements concerning the Project. The Parties shall make reasonable commercial best efforts to dedicate such resources as are consistent with the object of this MOU.",
    ),
  ]),
);
children.push(
  subNumbered("12.8", [
    text("Headings. ", { bold: true }),
    text(
      'The clauses headings used herein are for reference and convenience only and shall not enter into the interpretation thereof. The terms "hereof", "hereunder", "herein" and similar expressions refer to this MOU and not to any particular clause, Section or other portion hereof. Unless something in the subject matter or context is inconsistent therewith, references herein to Clauses are to Clauses of this MOU.',
    ),
  ]),
);
children.push(
  subNumbered("12.9", [
    text("Extended Meanings. ", { bold: true }),
    text(
      "In this MOU words importing the singular number only include the plural and vice versa, words importing any gender include all genders and words importing persons include individuals, corporations, limited and unlimited liability companies, partnerships, associations, trusts, foundations, unincorporated organizations, joint ventures and governmental authorities.",
    ),
  ]),
);
children.push(
  subNumbered("12.10", [
    text("Cooperation. ", { bold: true }),
    text(
      "The Parties shall, in performing their respective obligations under this MOU, operate in a manner that preserves the professional image and standing of each other.",
    ),
  ]),
);
children.push(
  subNumbered("12.11", [
    text("Authority. ", { bold: true }),
    text(
      "Each Party hereto represents and warrants to the other that it has the corporate power and authority to enter this MOU and that the representative executing this MOU on behalf of it has express authority to enter into and sign this MOU.",
    ),
  ]),
);

// --- ARTICLE 13: COMPLIANCE ---
children.push(numberedHeading(13, "Compliance with Laws, Regulations and Ethics"));
children.push(
  subNumbered(
    "13.1",
    "In performing their obligations under this MOU, both Parties agree that their individual conduct and ethics shall at all times comply with all the applicable laws, rules and regulations.",
  ),
);

// --- ARTICLE 14: GOVERNING LAW ---
children.push(numberedHeading(14, "Governing Law and Dispute Resolution"));
children.push(
  subNumbered(
    "14.1",
    `This MOU shall be governed by and construed in accordance with the laws of ${governing}.`,
  ),
);
children.push(
  subNumbered(
    "14.2",
    `Any dispute arising out of or in connection with this MOU shall be resolved by ${dispute}.`,
  ),
);

// --- ARTICLE 15: COUNTERPARTS ---
children.push(numberedHeading(15, "Counterparts and Signatures"));
children.push(
  subNumbered(
    "15.1",
    "This MOU may be executed in several counterparts that together shall constitute one and the same instrument. The Parties may intend to sign and deliver this MOU by facsimile or email transmission. Each Party agrees and declares that the signature and delivery of this MOU by facsimile or email shall have the same force and effect of the original signatures executed in the presence of both Parties and that each Party may use the copies of the MOU signed and delivered by facsimile or email as an evidence of the execution and delivery of the MOU by all Parties to the same extent that an original signature in the presence of both Parties could be used.",
  ),
);

// --- SIGNATURE BLOCK ---
children.push(
  new Paragraph({ children: [], spacing: { before: 400 } }),
  bodyPara(
    "IN WITNESS WHEREOF, the Parties have caused this MOU to be executed by their duly authorised representatives on the above written date.",
    { alignment: AlignmentType.JUSTIFIED },
  ),
  new Paragraph({ children: [], spacing: { before: 400 } }),
);

const sigTable = new Table({
  rows: [
    new TableRow({
      children: [
        sigCell([a.legalName]),
        emptyCell(),
        sigCell([b.legalName]),
      ],
    }),
    new TableRow({
      children: [
        sigCell([""]),
        emptyCell(),
        sigCell([""]),
      ],
    }),
    new TableRow({
      children: [
        sigCell(["By: ____________________"]),
        emptyCell(),
        sigCell(["By: ____________________"]),
      ],
    }),
    new TableRow({
      children: [
        sigCell([`Name: ${a.signatoryName || "[NAME]"}`]),
        emptyCell(),
        sigCell([`Name: ${b.signatoryName || "[NAME]"}`]),
      ],
    }),
    new TableRow({
      children: [
        sigCell([`Title: ${a.signatoryTitle || "[TITLE]"}`]),
        emptyCell(),
        sigCell([`Title: ${b.signatoryTitle || "[TITLE]"}`]),
      ],
    }),
  ],
  width: { size: 100, type: WidthType.PERCENTAGE },
});

children.push(sigTable);

// Build document
const doc = new Document({
  sections: [
    {
      properties: {
        page: {
          size: {
            width: convertInchesToTwip(8.27),
            height: convertInchesToTwip(11.69),
          },
          margin: {
            top: convertInchesToTwip(1.38),
            bottom: convertInchesToTwip(1),
            left: convertInchesToTwip(1),
            right: convertInchesToTwip(1),
          },
        },
      },
      children,
    },
  ],
});

// Write output
const outPath = path.resolve(outputName.endsWith(".docx") ? outputName : `${outputName}.docx`);
const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(outPath, buffer);
console.log(`Generated: ${outPath}`);

function numberToWords(n) {
  const words = [
    "zero", "one", "two", "three", "four", "five",
    "six", "seven", "eight", "nine", "ten",
  ];
  return words[n] || String(n);
}
