# PSD structure specification — 0.2.0

```text
PRO MOCKUP STUDIO — 0.2.0
├── BACKGROUND — original background retained in PRODUCT ORIGINAL
├── LABEL - WRAP
│   ├── LABEL ADJUSTMENTS — add native adjustments manually
│   ├── LABEL TEXTURE — optional licensed local texture
│   ├── LABEL HIGHLIGHTS — manual mask/effect
│   ├── LABEL SHADOW — manual mask/effect
│   └── LABEL ARTWORK
│       └── duplicated source artwork layers (remain editable where Photoshop supports)
├── MATERIAL EFFECTS — <category> / <finish>
│   ├── Material Shadows — use product-specific mask
│   ├── Reflections — preserve/paint from source evidence
│   └── Surface Texture — add licensed local texture and mask manually
├── LIGHTING — editable 2D overlays
│   ├── Main Light
│   ├── Fill Light
│   ├── Rim Light
│   ├── Highlights
│   ├── Shadows
│   ├── Reflection Overlay
│   └── optional Background Brightness Overlay
├── PRODUCT ADJUSTMENTS — work area; no native adjustments generated
└── PRODUCT ORIGINAL
    └── copied source document layers
```

Order and blend appearance must be visually checked in target Photoshop builds. The master PSD remains layered; flattened exports are produced from temporary duplicate documents.
