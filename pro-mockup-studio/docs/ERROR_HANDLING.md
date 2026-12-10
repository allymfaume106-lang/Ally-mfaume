# Error handling and recovery — 0.2.0

- Requires an open document and supported RGB/CMYK-like layer-capable mode; Bitmap, Indexed Color and Multichannel are rejected before duplication.
- Unsupported/missing artwork or canceled selection stops before output generation.
- Artwork source is closed without saving in a `finally` path after import.
- Output directory must exist. PSD overwrite prompts before replacement. PSD/PNG/JPEG outputs are checked for existence and non-zero length.
- Generation exceptions display the error and line when available. The original source is not saved or edited; any incomplete output duplicate should be reviewed and manually closed.
- Flattened PNG/JPEG export operates on a temporary duplicate which is closed without saving; the PSD is never flattened.

Filesystem writeability is ultimately confirmed by the save operation, not by folder selection. Photoshop/OS errors, unsupported layer types, import ordering, color mode conversion, disk space and very large files remain possible failure points. Inspect all generated output before use.
