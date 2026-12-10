/*
  PRO MOCKUP STUDIO — OFFLINE EDITION
  Version: 0.1.0 (functional starter; not a physically based renderer)
  Photoshop JSX / ExtendScript, ES3 syntax.

  Safety: works on a duplicate of the active document; source document is not edited.
  Label import duplicates source layers into the output document. Geometry-dependent
  wrapping remains a manual Photoshop transform/warp step.
*/
#target photoshop
#targetengine "ProMockupStudio"
app.bringToFront();

(function () {
    var VERSION = "0.1.0";
    var MATERIALS = {
        "Glass": ["Clear transparent glass", "Frosted glass", "Amber glass", "Tinted glass", "Glossy glass"],
        "Paper and Cardboard": ["Matte paper", "Glossy paper", "Kraft paper", "Coated paper", "Textured cardboard", "Folding carton", "Corrugated cardboard"],
        "Plastic": ["Transparent plastic", "PET plastic", "HDPE plastic", "Glossy plastic", "Matte plastic", "Frosted plastic"],
        "Metal": ["Aluminium", "Brushed aluminium", "Stainless steel", "Glossy metallic", "Matte metallic"],
        "Other Materials": ["Fabric", "Ceramic", "Wood", "Rubber"]
    };
    var PRESETS = ["Studio Softbox", "Premium Commercial Lighting", "Three-Point Lighting", "Dramatic Product Lighting", "Natural Daylight", "High-Key Studio", "Low-Key Studio", "Rim Lighting"];
    var state = { category: "Paper and Cardboard", finish: "Matte paper", artwork: null, preset: PRESETS[0], light: 35, shadow: 18, output: null };

    function fail(message) { alert("PRO MOCKUP STUDIO\n\n" + message); }
    function isSupportedFile(file) {
        return file && file.exists && /\.(png|jpe?g|tif{1,2}|psd)$/i.test(file.name);
    }
    function px(value) { return value.as("px"); }
    function safeName(s) { return s.replace(/[\\\/:*?"<>|]/g, "-"); }
    function group(parent, name) {
        var g = parent.layerSets.add(); g.name = name; return g;
    }
    function pixelLayer(parent, name) {
        var l = parent.artLayers.add(); l.name = name; l.kind = LayerKind.NORMAL; return l;
    }
    function color(r, g, b) {
        var c = new SolidColor(); c.rgb.red = r; c.rgb.green = g; c.rgb.blue = b; return c;
    }
    function moveAllRootLayersInto(doc, destination, keep) {
        var i, layer;
        for (i = doc.layers.length - 1; i >= 0; i--) {
            layer = doc.layers[i];
            if (layer !== keep) layer.move(destination, ElementPlacement.INSIDE);
        }
    }
    function chooseMaterial() {
        var w = new Window("dialog", "PRO MOCKUP STUDIO — 1. SELECT MATERIAL");
        w.orientation = "column"; w.alignChildren = ["fill", "top"];
        w.add("statictext", undefined, "Choose the intended substrate and finish.");
        var cats = w.add("dropdownlist", undefined, []), key;
        for (key in MATERIALS) if (MATERIALS.hasOwnProperty(key)) cats.add("item", key);
        cats.selection = 1;
        var finishes = w.add("dropdownlist", undefined, MATERIALS["Paper and Cardboard"]);
        cats.onChange = function () {
            var list = MATERIALS[cats.selection.text]; finishes.removeAll();
            for (var i = 0; i < list.length; i++) finishes.add("item", list[i]);
            finishes.selection = 0;
        };
        var row = w.add("group"); row.alignment = "right";
        row.add("button", undefined, "Cancel", {name:"cancel"});
        row.add("button", undefined, "NEXT: SELECT LABEL DESIGN", {name:"ok"});
        if (w.show() !== 1) return false;
        state.category = cats.selection.text; state.finish = finishes.selection.text; return true;
    }
    function chooseArtwork() {
        var f = File.openDialog("Select label artwork (PNG, JPG, TIFF, PSD)", "Label artwork:*.png;*.jpg;*.jpeg;*.tif;*.tiff;*.psd", false);
        if (!f) return false;
        if (!isSupportedFile(f)) { fail("Unsupported artwork file. Choose PNG, JPG/JPEG, TIFF, or PSD."); return false; }
        state.artwork = f; return true;
    }
    function chooseRunSettings() {
        var w = new Window("dialog", "PRO MOCKUP STUDIO — 3. RUN MOCKUP");
        w.orientation = "column"; w.alignChildren = ["fill", "top"];
        w.add("statictext", undefined, "Material: " + state.finish + "   |   Artwork: " + state.artwork.name);
        w.add("statictext", undefined, "Lighting preset (creates editable soft overlay layers; not 3D lighting):");
        var preset = w.add("dropdownlist", undefined, PRESETS); preset.selection = 0;
        w.add("statictext", undefined, "Main soft-light opacity (%)");
        var light = w.add("slider", undefined, 35, 0, 100); light.preferredSize.width = 300;
        w.add("statictext", undefined, "Shadow overlay opacity (%)");
        var shadow = w.add("slider", undefined, 18, 0, 100); shadow.preferredSize.width = 300;
        w.add("statictext", undefined, "Output folder (PSD and optional flattened exports):");
        var folderRow = w.add("group"), folderText = folderRow.add("edittext", undefined, "Choose after Run");
        folderText.characters = 34; folderText.enabled = false;
        folderRow.add("button", undefined, "Browse…").onClick = function () {
            var d = Folder.selectDialog("Choose output folder"); if (d) state.output = d;
        };
        w.add("statictext", undefined, "Label is imported as editable layers; position and warp it manually after generation.");
        var row = w.add("group"); row.alignment = "right";
        row.add("button", undefined, "Cancel", {name:"cancel"});
        row.add("button", undefined, "RUN MOCKUP", {name:"ok"});
        if (w.show() !== 1) return false;
        state.preset = preset.selection.text; state.light = Math.round(light.value); state.shadow = Math.round(shadow.value);
        if (!state.output) state.output = Folder.selectDialog("Choose output folder");
        if (!state.output || !state.output.exists) { fail("An existing output folder is required."); return false; }
        return true;
    }
    function addSoftSpot(doc, parent, name, rgb, opacity, blend, xPct, yPct, wPct, hPct) {
        var layer = pixelLayer(parent, name);
        if (opacity <= 0) return layer;
        var W = px(doc.width), H = px(doc.height);
        var left = W * (xPct - wPct / 2), top = H * (yPct - hPct / 2);
        var right = W * (xPct + wPct / 2), bottom = H * (yPct + hPct / 2);
        var feather = Math.max(1, Math.min(W, H) * 0.07);
        doc.activeLayer = layer;
        doc.selection.select([[left, (top+bottom)/2], [(left+right)/2, top], [right, (top+bottom)/2], [(left+right)/2, bottom]]);
        doc.selection.feather(feather);
        var previous = app.foregroundColor;
        app.foregroundColor = color(rgb[0], rgb[1], rgb[2]);
        doc.selection.fill(app.foregroundColor, ColorBlendMode.NORMAL, 100, false);
        doc.selection.deselect(); app.foregroundColor = previous;
        layer.opacity = opacity; layer.blendMode = blend; return layer;
    }
    function importArtwork(file, doc, labelGroup) {
        var artDoc = null, originals = [], i, dup;
        try {
            artDoc = app.open(file);
            for (i = 0; i < artDoc.layers.length; i++) originals.push(artDoc.layers[i]);
            if (originals.length === 0) throw new Error("The artwork document contains no layers.");
            // Duplicate each top-level layer so PSD group/layer content remains editable where Photoshop permits.
            for (i = originals.length - 1; i >= 0; i--) {
                dup = originals[i].duplicate(doc, ElementPlacement.PLACEATBEGINNING);
                dup.move(labelGroup, ElementPlacement.INSIDE);
            }
        } finally {
            if (artDoc) artDoc.close(SaveOptions.DONOTSAVECHANGES);
        }
        if (labelGroup.layers.length === 1) labelGroup.layers[0].name = "LABEL ARTWORK";
        else labelGroup.name = "LABEL - WRAP (imported layers; organize as needed)";
    }
    function build() {
        if (!app.documents.length) { fail("Open a product document in Photoshop before running this script."); return; }
        var source = app.activeDocument;
        if (source.mode === DocumentMode.BITMAP || source.mode === DocumentMode.INDEXEDCOLOR || source.mode === DocumentMode.MULTICHANNEL) {
            fail("This document mode is not supported for layer-based output. Convert a copy to RGB or CMYK first; the source was not changed."); return;
        }
        var output = null;
        try {
            output = source.duplicate(safeName(source.name.replace(/\.[^.]+$/, "")) + " - Mockup", false);
            app.activeDocument = output;
            var root = group(output, "PRO MOCKUP STUDIO — " + VERSION);
            var product = group(root, "PRODUCT ORIGINAL");
            moveAllRootLayersInto(output, product, root);
            var adjustments = group(root, "PRODUCT ADJUSTMENTS — add native adjustments as needed");
            var lighting = group(root, "LIGHTING — editable soft overlays");
            addSoftSpot(output, lighting, "Main Light — " + state.preset, [255,255,255], state.light, BlendMode.SCREEN, 0.48, 0.30, 0.62, 0.40);
            addSoftSpot(output, lighting, "Fill Light", [230,238,255], Math.round(state.light * 0.35), BlendMode.SCREEN, 0.25, 0.52, 0.48, 0.50);
            addSoftSpot(output, lighting, "Shadow Overlay", [20,18,16], state.shadow, BlendMode.MULTIPLY, 0.52, 0.78, 0.68, 0.16);
            var material = group(root, "MATERIAL EFFECTS — " + state.finish);
            pixelLayer(material, "Material note — add appropriate local texture/mask; no geometry inferred");
            var label = group(root, "LABEL - WRAP");
            importArtwork(state.artwork, output, label);
            pixelLayer(label, "LABEL SHADOW — optional manual effect");
            pixelLayer(label, "LABEL HIGHLIGHTS — optional manual effect");
            pixelLayer(label, "LABEL TEXTURE — use a suitable local texture");
            group(label, "LABEL ADJUSTMENTS — add native adjustment layers");
            group(root, "BACKGROUND — original background retained in PRODUCT ORIGINAL");
            output.activeLayer = label.layers[0];
            var psdFile = new File(state.output.fsName + "/" + safeName(output.name) + ".psd");
            var psdOptions = new PhotoshopSaveOptions(); psdOptions.layers = true; psdOptions.embedColorProfile = true;
            output.saveAs(psdFile, psdOptions, true, Extension.LOWERCASE);
            if (confirm("Editable PSD saved. Create a flattened PNG export too?\n\nJPEG export can be created using File > Export > Save a Copy.")) {
                var flat = output.duplicate(output.name + " - PNG", false);
                flat.flatten();
                var png = new File(state.output.fsName + "/" + safeName(output.name) + ".png");
                flat.saveAs(png, new PNGSaveOptions(), true, Extension.LOWERCASE);
                flat.close(SaveOptions.DONOTSAVECHANGES);
            }
            alert("Mockup structure created.\n\nPSD: " + psdFile.fsName + "\n\nThe original document remains open and unchanged. Position/warp the label and refine masks/material integration manually. See README for supported scope.");
        } catch (e) {
            if (output) {
                try { app.activeDocument = output; } catch (ignore) {}
                // Keep the working copy open for recovery; never overwrite the source.
            }
            fail("Could not complete the mockup: " + e.message + " (line " + e.line + "). The source document was not modified. Any partial output copy has been left open for recovery.");
        }
    }

    try {
        if (!chooseMaterial()) return;
        if (!chooseArtwork()) return;
        if (!chooseRunSettings()) return;
        build();
    } catch (e) { fail("Unexpected error: " + e.message + " (line " + e.line + ")"); }
}());
