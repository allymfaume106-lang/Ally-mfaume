# Compatibility notes

## Intended target

- Windows 10/11 and macOS.
- Photoshop 2025 and Photoshop 2026.
- ExtendScript JSX run through **File → Scripts → Browse…**.

## Verification status

**Not runtime-tested in this development environment.** Compatibility with either named Photoshop version or operating system is not certified. Before production use, execute the entire checklist in `TESTING.md` on each target installation.

The script uses long-standing Photoshop DOM concepts: `app.documents`, `Document.duplicate`, `LayerSet`, `ArtLayer`, `Layer.move/duplicate`, `Document.selection`, `File.openDialog`, `Folder.selectDialog`, `saveAs`, and PNG/PSD save option objects. Availability and exact behavior must still be verified in the target release. It uses no network, CEP, UXP, external library, or ExtendScript JSON dependency.

## Known constraints

- Modal ScriptUI dialogs are used, not a persistent dockable panel.
- The script assumes a conventional RGB/CMYK layered document. Bitmap, Indexed Color, and Multichannel modes are rejected. Validate Lab, 16/32-bit, artboards, very large files, locked backgrounds, and unusual layer types separately.
- The main-light geometry and shadow are generic soft ellipses; no product segmentation, photometric calculation, reflection extraction, or true ray-traced light is performed.
- Material names organize the output only. No material is physically synthesized.
- Automatic label mapping/wrapping is not possible for arbitrary flat photographs. Use Photoshop's manual transform/warp and masks, or a suitable local UV model/renderer.
- Import of layered PSDs across documents must be checked for order, visibility, color profile, and group preservation in each target version.
- The ExtendScript host may have version-specific security prompts or file-access restrictions.

The project must not claim 100% compatibility until the test matrix is completed and recorded with exact Photoshop build, OS build, color mode, and results.
