# Test checklist — 0.2.0

**Current status: not runtime-tested.** Use disposable product and artwork files. Record exact OS and Photoshop build, color mode/bit depth, date, and result.

## Required platform matrix

| OS | Photoshop 2025 | Photoshop 2026 |
|---|---|---|
| Windows 10/11 | Pending | Pending |
| macOS | Pending | Pending |

## Cases

Run with glass bottles, plastic bottles, cardboard boxes, cosmetic jars, cups/mugs and packaging. Try RGB/CMYK; PNG/JPG/TIFF/single-layer PSD/multi-layer PSD; transparent and opaque art.

- [ ] No active document: actionable error, no mutation.
- [ ] Each material category refreshes matching finish choices.
- [ ] Cancel at each stage leaves source unmodified.
- [ ] Missing/unsupported artwork is rejected.
- [ ] Presets create visibly distinct overlay placement/recipe; each opacity slider changes its layer.
- [ ] Source layer count, dimensions, resolution and pixel content remain unchanged.
- [ ] Product layers are in `PRODUCT ORIGINAL`; all required groups have expected names.
- [ ] Artwork import keeps layer content/order/visibility and source file unchanged.
- [ ] PSD saves/reopens with layers; overwrite confirmation works.
- [ ] Optional PNG/JPEG dimensions/composite match PSD; JPEG quality levels are verified.
- [ ] Save failures, disk-full and inaccessible output folder report failure without claiming success.
- [ ] Check transparency option behavior manually; current script does not expose a background-visibility toggle.
- [ ] Check overlays for clipping/selection residue and visual artifacts at very small and large dimensions.

Do not mark physical material realism, adjustment layers, automatic wrapping, displacement maps, or Blender support as passing; these are not implemented in this version.
