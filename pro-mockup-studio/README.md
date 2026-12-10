# PRO MOCKUP STUDIO — OFFLINE EDITION

**Version 0.2.0 · Photoshop JSX / ExtendScript · offline**

A source-protecting Photoshop preparation script. It preserves the required order **SELECT MATERIAL → SELECT LABEL DESIGN → RUN MOCKUP** and builds a layered PSD on a duplicate of the open product document.

## Implemented in 0.2.0

- Material category/finish selector, with finish choices refreshed when category changes.
- Artwork file selection for PNG, JPG/JPEG, TIFF and PSD.
- Run dialog with eight distinct soft-overlay recipes and independent intensity controls for main/fill/rim/highlights/shadows/reflection/background.
- Creates editable, named soft 2D overlay layers and organizes the product, material work areas, lighting, and label groups.
- Duplicates artwork layers into the output document; closes the artwork source without saving.
- Writes a layered PSD and optional PNG/JPEG export copies. The master PSD is never flattened. Existing PSD overwrite requires confirmation.
- Errors are reported; source document is not saved or modified by the script.

## Important limits

This is not a full commercial physically based renderer. Material choices organize named editable work areas; the script does not synthesize physical material response, true glass refraction, recover reflections, detect product masks, or infer geometry. Lighting recipes create generic feathered 2D overlay layers; they are editable but not photometric lights. The adjustments group is a work area; this release does not create native Exposure/Curves/Levels/Color Balance/Vibrance adjustments. Label placement, perspective, warp, displacement and clipping masks require manual Photoshop work. Native adjustment generation and local Blender integration are not implemented.

Do not interpret the preset names or material selection as automatic accurate rendering. Use supported local textures/masks with appropriate licensing, and a UV-mapped local 3D model/render when geometry accuracy is required.

## Install and run

1. Download this repository or copy `ProMockupStudio.jsx` from this folder.
2. Open the product document in Photoshop and run **File → Scripts → Browse…**.
3. Select material and finish, select artwork, then configure the run and choose an existing output folder.
4. Review the generated layered PSD. Use Photoshop transform/warp and masks to position the label manually.
5. Run `python tools/package.py` from this folder to create `dist/ProMockupStudio-0.2.0.zip` locally.

## Compatibility / testing status

Target intent: Windows 10/11 and macOS with Photoshop 2025/2026. **Not runtime-tested in this environment.** See `docs/COMPATIBILITY.md` and `docs/TESTING.md`; do not claim certified compatibility until all target combinations have been exercised.
