# Test plan and checklist

Status at delivery: **all cases untested**. Record date, OS build, exact Photoshop version/build, document mode/bit depth, outcome, and reproducible notes for every run. Use disposable copies.

## Platform matrix

| Operating system | Photoshop 2025 | Photoshop 2026 |
|---|---|---|
| Windows 10/11 | Not tested | Not tested |
| macOS | Not tested | Not tested |

## Product / artwork matrix

Run each product category with a small RGB 8-bit PSD and a saved source copy:

- Glass bottles
- Plastic bottles
- Cardboard boxes
- Cosmetic jars
- Cups and mugs
- Product packaging

Artwork: transparent PNG, JPG, TIFF, single-layer PSD, multi-layer PSD. Include missing file, unsupported extension, corrupted file, and very large artwork cases.

## Functional checklist

- [ ] No-open-document message; no crash or document mutation.
- [ ] Material category change repopulates finish list; chosen finish is reflected in output layer naming.
- [ ] File picker accepts PNG/JPG/JPEG/TIF/TIFF/PSD and rejects unsupported extensions.
- [ ] Workflow order remains material → label → run.
- [ ] Source document remains open and has unchanged layer count, visibility, and pixel content.
- [ ] Duplicate preserves dimensions, resolution, color profile, and source layers.
- [ ] Layer hierarchy/names and artwork order/visibility are correct.
- [ ] Main/fill/shadow overlays render, remain editable, and opacity controls behave as expected.
- [ ] Manual label transform/warp/mask integration works for each product type; document where automatic mapping is unavailable.
- [ ] PSD reopens with layers intact.
- [ ] Optional PNG dimensions and appearance match the generated PSD composite.
- [ ] JPEG export through Photoshop UI works and quality is checked.
- [ ] Missing/unwritable output folder and save failures display actionable errors; recoverable working duplicate remains available.
- [ ] Cancel at each dialog does not alter source or leave unwanted documents open.
- [ ] Re-run behavior and duplicate names are safe.

Do not mark material realism, automatic wrapping, non-destructive adjustment generation, Blender integration, or physically accurate lighting as passing: those features are not implemented in 0.1.0.
