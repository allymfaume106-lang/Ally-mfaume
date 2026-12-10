# PRO MOCKUP STUDIO — OFFLINE EDITION

**Version 0.1.0 · Photoshop JSX starter · Offline by design**

A practical, source-protecting Photoshop JSX starter for preparing an editable product-mockup document. This is intentionally not described as a completed physically based material or automatic wrapping engine. A flat product photo does not contain recoverable 3D geometry, surface masks, depth, or UVs.

## What the included script actually does

- Presents the required sequence: **Select Material → Select Label Design → Run Mockup**.
- Offers the requested material category/finish choices and eight lighting preset names.
- Checks for an open document, supported document modes, supported artwork extensions, and a valid output folder.
- Duplicates the product document and does its work only in the duplicate. The source document stays open and untouched.
- Builds named, editable Photoshop groups and retains the duplicated product layers.
- Opens PNG/JPEG/TIFF/PSD artwork and duplicates its top-level layers into `LABEL - WRAP` where Photoshop allows.
- Creates soft, editable pixel overlay layers for a main light, fill light and shadow. Their opacity is adjustable in the run dialog. These are generic 2D overlays, not measured physical lights.
- Saves a layered PSD and optionally a flattened PNG. JPEG can be saved using Photoshop's Save a Copy/Export UI.
- Leaves the label available for manual Photoshop transform, perspective, warp, masks, and displacement-map work.

## Known limits — important

This version does **not** automatically detect a product silhouette or surface, create real material textures, apply native adjustment layers, generate physically accurate glass/refraction/reflections, implement cylindrical UV wrapping, create an automatic displacement map, offer non-modal panel controls, or integrate Blender. The adjustment/material groups and label effect layers are clearly named work areas, not falsely represented as applied effects. Imported multi-layer PSD structure should be checked after import; Photoshop may alter cross-document group/layer behavior. Output needs visual QA.

For geometry-accurate results, use a locally installed 3D tool such as Blender with a suitable UV-mapped model/material and render locally, then bring the render/maps into Photoshop. Blender is not required for this JSX's basic workflow.

## Install / run

1. Download the repository or copy `ProMockupStudio.jsx` from this folder.
2. In Photoshop, open a product document. Save it first if you need a saved source file; the script itself works on a duplicate.
3. Run **File → Scripts → Browse…**, select `ProMockupStudio.jsx`, then follow its three dialogs in order.
4. Choose an existing output folder. The script writes a layered PSD and optionally a PNG.
5. In the generated PSD, select label artwork and use Photoshop Free Transform/Warp plus masks to position it. Inspect the material, lighting, and edges; make only evidence-based changes.

The script is ES3-style ExtendScript and uses Photoshop DOM operations. It has not been runtime-tested in Photoshop 2025 or 2026 on either OS. Run only on a copy during initial validation. See `docs/TESTING.md` and `docs/COMPATIBILITY.md`.

## Repository contents

- `ProMockupStudio.jsx` — implementation.
- `assets/README.md` — offline asset structure and licensing guidance.
- `docs/COMPATIBILITY.md` — compatibility status and constraints.
- `docs/TESTING.md` — manual matrix/checklist.
- `docs/TEMPLATE_SPEC.md` — PSD organization specification.
- `docs/ERROR_HANDLING.md` — errors and recovery behavior.
- `tools/package.py` — standard-library ZIP creator.

## Create ZIP package

With Python 3 installed, run from this project directory:

```bash
python tools/package.py
```

This produces `dist/ProMockupStudio-0.1.0.zip`. ZIP is generated locally and is not committed as a binary file.

## Version / status

Version `0.1.0` is an initial functional starter, not the full feature set in the aspirational specification. No runtime tests have been performed in this repository environment. Do not market or rely on it as a tested commercial production renderer.
