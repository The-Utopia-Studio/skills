"""Offline regression tests for both standalone workbook recalculators."""
import importlib.util
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch


class RecalcTests(unittest.TestCase):
    def run_case(self, edit):
        for skill in ("dcf-model", "3-statement-model"):
            with self.subTest(skill=skill, edit=edit), tempfile.TemporaryDirectory() as tmp:
                path = Path(__file__).resolve().parents[1] / "skills" / "investments" / skill / "scripts" / "recalc.py"
                spec = importlib.util.spec_from_file_location("recalc", path)
                recalc = importlib.util.module_from_spec(spec)
                spec.loader.exec_module(recalc)
                src = Path(tmp) / "model.xlsx"
                src.write_bytes(b"original")
                src.chmod(0o600)

                def convert(cmd, **kwargs):
                    out = Path(cmd[cmd.index("--outdir") + 1]) / src.name
                    out.write_bytes(b"recalculated")
                    if edit == "replace":
                        saved = src.with_name("save.xlsx")
                        saved.write_bytes(b"new save")
                        saved.replace(src)
                    elif edit == "overwrite":
                        src.write_bytes(b"longer updated workbook")
                    elif edit == "delete":
                        src.unlink()

                stdout = io.StringIO()
                with patch.object(sys, "argv", ["recalc.py", str(src)]), \
                     patch.object(recalc, "find_soffice", return_value="soffice"), \
                     patch.object(recalc.subprocess, "run", side_effect=convert), \
                     patch.object(recalc, "errors_in", return_value={}), \
                     patch.object(recalc, "scan", return_value=1), redirect_stdout(stdout):
                    code = recalc.main()
                result = json.loads(stdout.getvalue())
                if edit:
                    self.assertEqual(code, 2)
                    self.assertEqual(result["status"], "error")
                    if edit == "delete":
                        self.assertFalse(src.exists())
                    else:
                        self.assertEqual(src.read_bytes(), b"new save" if edit == "replace" else b"longer updated workbook")
                else:
                    self.assertEqual(code, 0)
                    self.assertEqual(result["status"], "success")
                    self.assertEqual(src.read_bytes(), b"recalculated")
                    self.assertEqual(src.stat().st_mode & 0o777, 0o600)

    def test_concurrent_changes_are_preserved(self):
        for edit in ("replace", "overwrite", "delete"):
            self.run_case(edit)

    def test_unchanged_source_is_updated(self):
        self.run_case(None)


if __name__ == "__main__":
    unittest.main()
