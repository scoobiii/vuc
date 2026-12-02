"""Fail-closed evidence contract for gas-turbine engineering examples.

This module validates metadata and provenance only. It does not certify a design,
predict physical performance, or replace a qualified engineering review.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
from typing import Any

REQUIRED = {
    "schema_version", "artifact_id", "discipline", "source", "toolchain",
    "inputs_sha256", "result_sha256", "status", "limitations",
}
STATUSES = {"PASS", "FAIL", "UNVERIFIED"}
DISCIPLINES = {"CAD", "CAE", "CAM", "TEST", "MATERIALS", "INSTRUMENTATION"}


def sha256_file(path: str | Path) -> str:
    """Return the SHA-256 hex digest for a file."""
    digest = hashlib.sha256()
    with Path(path).open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def validate_record(record: Any) -> list[str]:
    """Return deterministic validation errors; empty means schema-valid, not certified."""
    if not isinstance(record, dict):
        return ["record must be an object"]
    errors = [f"missing:{key}" for key in sorted(REQUIRED - record.keys())]
    if errors:
        return errors
    if record["schema_version"] != "1.0":
        errors.append("schema_version must be 1.0")
    if not isinstance(record["artifact_id"], str) or not record["artifact_id"].strip():
        errors.append("artifact_id must be a non-empty string")
    if record["discipline"] not in DISCIPLINES:
        errors.append("discipline is not supported")
    if record["status"] not in STATUSES:
        errors.append("status must be PASS, FAIL, or UNVERIFIED")
    for key in ("inputs_sha256", "result_sha256"):
        value = record[key]
        if not isinstance(value, str) or len(value) != 64 or any(c not in "0123456789abcdef" for c in value):
            errors.append(f"{key} must be a lowercase SHA-256 hex digest")
    if not isinstance(record["source"], dict) or not record["source"].get("uri"):
        errors.append("source.uri is required")
    if not isinstance(record["toolchain"], dict) or not record["toolchain"].get("name") or not record["toolchain"].get("version"):
        errors.append("toolchain.name and toolchain.version are required")
    if not isinstance(record["limitations"], list) or not record["limitations"]:
        errors.append("limitations must be a non-empty list")
    if record["status"] == "PASS" and record.get("independent_review") is not True:
        errors.append("PASS requires independent_review=true")
    return errors


def load_record(path: str | Path) -> dict[str, Any]:
    """Load a JSON record and reject non-object documents."""
    with Path(path).open(encoding="utf-8") as stream:
        value = json.load(stream)
    if not isinstance(value, dict):
        raise ValueError("evidence document must contain an object")
    return value
