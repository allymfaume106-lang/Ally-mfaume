# Sample PSD template specification

The script generates a PSD structure based on the source document and inserts the following top-level group. Exact stacking order should be inspected in Photoshop after each supported version test.

```text
PRO MOCKUP STUDIO — 0.1.0
├── BACKGROUND — original background retained in PRODUCT ORIGINAL
├── LABEL - WRAP
│   ├── LABEL ADJUSTMENTS — add native adjustment layers
│   ├── LABEL TEXTURE — use a suitable local texture
│   ├── LABEL HIGHLIGHTS — optional manual effect
│   ├── LABEL SHADOW — optional manual effect
│   └── imported artwork layer(s)
├── MATERIAL EFFECTS — <selected finish>
│   └── Material note — add appropriate local texture/mask; no geometry inferred
├── LIGHTING — editable soft overlays
│   ├── Shadow Overlay
│   ├── Fill Light
│   └── Main Light — <selected preset>
├── PRODUCT ADJUSTMENTS — add native adjustments as needed
└── PRODUCT ORIGINAL
    └── original source layers copied into output document
```

The duplicated source document is retained intact inside `PRODUCT ORIGINAL`; no source layer is flattened. Imported label source files are not changed. The PSD is an editable preparation document, not a finished automatically wrapped mockup. Empty/effect work areas are explicitly named as optional/manual rather than claimed as generated effects.
