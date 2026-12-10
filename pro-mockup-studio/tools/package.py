#!/usr/bin/env python3
"""Build a ZIP of this project using only Python's standard library."""
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[1]
VERSION = "0.1.0"
OUTPUT = ROOT / "dist" / ("ProMockupStudio-" + VERSION + ".zip")
EXCLUDED_PARTS = {".git", "dist", "__pycache__"}

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(OUTPUT, "w", zipfile.ZIP_DEFLATED) as archive:
    for path in sorted(ROOT.rglob("*")):
        if not path.is_file() or any(part in EXCLUDED_PARTS for part in path.relative_to(ROOT).parts):
            continue
        archive.write(path, pathlib.Path("ProMockupStudio") / path.relative_to(ROOT))
print("Created:", OUTPUT)
