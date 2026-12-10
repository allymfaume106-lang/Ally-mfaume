# Compatibility report — 0.2.0

## Status summary

- **Implemented in source:** ordered three-step ScriptUI dialogs; material/finish list; artwork selection; editable soft 2D lighting overlays with preset-dependent position/color and independent intensity settings; source-document duplication; named PSD groups; PSD/PNG/JPEG save paths.
- **Runtime tested:** none. This environment does not provide Photoshop.
- **Requires manual intervention:** label fit/transform/warp; product masks; clipping; surface-specific highlight/shadow preservation; local texture application; native adjustment layer creation.
- **Requires geometry/additional assets:** physically accurate glass/refraction, automatic cylindrical/irregular wrapping, product segmentation, UV displacement, photometric/reflection rendering. Use locally available product geometry, masks, licensed textures, or a local 3D renderer.
- **Not implemented:** native adjustment controls, reset/default adjustment operations, persistent dockable panel, automatic geometry inference, Blender bridge, progress bar, and true physically based material engine.

## Target matrix

| OS | Photoshop 2025 | Photoshop 2026 |
|---|---|---|
| Windows 10/11 | Not tested | Not tested |
| macOS | Not tested | Not tested |

The script uses ES3-style ExtendScript and Photoshop DOM APIs, but exact support/behavior must be verified on each build. Modal ScriptUI is used. Validate RGB/CMYK documents, color depth, large dimensions, layer types, import ordering, and filesystem permissions during testing. No 100% compatibility claim is made.
