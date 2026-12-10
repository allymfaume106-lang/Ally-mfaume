#!/usr/bin/env python3
"""Build the distributable project ZIP using only Python's standard library."""
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
VERSION = "0.2.0"
OUTPUT = ROOT / "dist" / ("ProMockupStudio-" + VERSION + ".zip")
EXCLUDED_PARTS = {".git", "dist", "__pycache__"}
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(OUTPUT, "w", zipfile.ZIP_DEFLATED) as archive:
    for path in sorted(ROOT.rglob("*")):
        rel = path.relative_to(ROOT)
        if path.is_file() and not any(part in EXCLUDED_PARTS for part in rel.parts):
            archive.write(path, pathlib.Path("ProMockupStudio") / rel)
print("Created:", OUTPUT)
