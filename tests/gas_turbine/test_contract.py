import json
import tempfile
import unittest
from pathlib import Path

from tools.gas_turbine.contract import load_record, sha256_file, validate_record


def record():
    return {
        "schema_version": "1.0", "artifact_id": "GT-DEMO-001",
        "discipline": "CAE", "source": {"uri": "https://example.invalid/model"},
        "toolchain": {"name": "reference-solver", "version": "0.0-test"},
        "inputs_sha256": "a" * 64, "result_sha256": "b" * 64,
        "status": "UNVERIFIED", "limitations": ["synthetic fixture; not a physical test"]
    }


class ContractTests(unittest.TestCase):
    def test_valid_record_has_no_errors(self):
        self.assertEqual(validate_record(record()), [])

    def test_non_object_is_rejected(self):
        self.assertEqual(validate_record([]), ["record must be an object"])

    def test_missing_fields_are_sorted(self):
        self.assertEqual(validate_record({}), [f"missing:{k}" for k in sorted({
            "schema_version", "artifact_id", "discipline", "source", "toolchain",
            "inputs_sha256", "result_sha256", "status", "limitations"
        })])

    def test_invalid_schema_and_enums_are_reported(self):
        item = record()
        item.update(schema_version="2", discipline="MAGIC", status="MAYBE")
        errors = validate_record(item)
        self.assertIn("schema_version must be 1.0", errors)
        self.assertIn("discipline is not supported", errors)
        self.assertIn("status must be PASS, FAIL, or UNVERIFIED", errors)

    def test_hashes_must_be_lowercase_sha256(self):
        item = record()
        item["inputs_sha256"] = "Z" * 64
        item["result_sha256"] = "short"
        errors = validate_record(item)
        self.assertIn("inputs_sha256 must be a lowercase SHA-256 hex digest", errors)
        self.assertIn("result_sha256 must be a lowercase SHA-256 hex digest", errors)

    def test_provenance_and_limitations_are_required(self):
        item = record()
        item.update(source={}, toolchain={}, limitations=[])
        errors = validate_record(item)
        self.assertIn("source.uri is required", errors)
        self.assertIn("toolchain.name and toolchain.version are required", errors)
        self.assertIn("limitations must be a non-empty list", errors)

    def test_pass_requires_independent_review(self):
        item = record()
        item["status"] = "PASS"
        self.assertIn("PASS requires independent_review=true", validate_record(item))
        item["independent_review"] = True
        self.assertEqual(validate_record(item), [])

    def test_field_type_and_empty_value_branches(self):
        variants = []
        item = record(); item["artifact_id"] = 7; variants.append((item, "artifact_id must be a non-empty string"))
        item = record(); item["artifact_id"] = "   "; variants.append((item, "artifact_id must be a non-empty string"))
        item = record(); item["source"] = "not-an-object"; variants.append((item, "source.uri is required"))
        item = record(); item["toolchain"] = "not-an-object"; variants.append((item, "toolchain.name and toolchain.version are required"))
        item = record(); item["toolchain"] = {"name": "solver"}; variants.append((item, "toolchain.name and toolchain.version are required"))
        item = record(); item["limitations"] = "not-a-list"; variants.append((item, "limitations must be a non-empty list"))
        item = record(); item["inputs_sha256"] = None; variants.append((item, "inputs_sha256 must be a lowercase SHA-256 hex digest"))
        item = record(); item["result_sha256"] = "g" * 64; variants.append((item, "result_sha256 must be a lowercase SHA-256 hex digest"))
        for candidate, expected in variants:
            with self.subTest(expected=expected, candidate=candidate):
                self.assertIn(expected, validate_record(candidate))

    def test_sha256_file_and_load_record(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "record.json"
            path.write_text(json.dumps(record()), encoding="utf-8")
            self.assertEqual(len(sha256_file(path)), 64)
            self.assertEqual(load_record(path)["artifact_id"], "GT-DEMO-001")
            path.write_text("[]", encoding="utf-8")
            with self.assertRaises(ValueError):
                load_record(path)


if __name__ == "__main__":
    unittest.main()
