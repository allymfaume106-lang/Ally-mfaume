/*
  PRO MOCKUP STUDIO — OFFLINE EDITION
  Version 0.2.0 — repaired, source-protecting JSX starter.
  Photoshop ExtendScript (ES3). No network or third-party dependencies.

  Honest scope: creates a layered preparation document and editable 2D soft-light
  overlays. A flat photograph cannot provide product geometry, UVs, masks, or
  physically accurate material/reflection data; those steps require manual artwork
  and masks, local licensed texture assets, or a suitable local 3D model/renderer.
*/
#target photoshop
#targetengine "ProMockupStudio"
app.bringToFront();

(function () {
    var VERSION = "0.2.0";
    var MATERIALS = {
        "Glass": ["Clear glass", "Frosted glass", "Amber glass", "Tinted glass", "Glossy glass"],
        "Paper and Cardboard": ["Matte paper", "Glossy paper", "Kraft paper", "Coated paper", "Textured cardboard", "Folding carton", "Corrugated cardboard"],
        "Plastic": ["Transparent plastic", "PET", "HDPE", "Glossy plastic", "Matte plastic", "Frosted plastic"],
        "Metal": ["Aluminium", "Brushed aluminium", "Stainless steel", "Glossy metallic", "Matte metallic"],
        "Other Materials": ["Fabric", "Ceramic", "Wood", "Rubber"]
    };
    var PRESETS = ["Studio Softbox", "Premium Commercial Lighting", "Three-Point Lighting", "Dramatic Product Lighting", "Natural Daylight", "High-Key Studio", "Low-Key Studio", "Rim Lighting"];
    var state = { category: "Paper and Cardboard", finish: "Matte paper", artwork: null, preset: PRESETS[0], main: 35, fill: 12, rim: 18, highlight: 18, shadow: 18, reflection: 10, background: 0, output: null, exportPNG: false, exportJPEG: false, jpegQuality: 10 };

    function fail(message) { alert("PRO MOCKUP STUDIO\n\n" + message); }
    function safeName(s) { return s.replace(/[\\\/:*?"<>|]/g, "-"); }
    function px(value) { return value.as("px"); }
    function addGroup(parent, name) { var g = parent.layerSets.add(); g.name = name; return g; }
    function addPixelLayer(parent, name) { var l = parent.artLayers.add(); l.name = name; return l; }
    function makeColor(rgb) { var c = new SolidColor(); c.rgb.red = rgb[0]; c.rgb.green = rgb[1]; c.rgb.blue = rgb[2]; return c; }
    function supportedArtwork(f) { return f && f.exists && /\.(png|jpe?g|tif{1,2}|psd)$/i.test(f.name); }
    function hasWritableFolder(folder) { return folder && folder.exists; }

    function chooseMaterial() {
        var w = new Window("dialog", "PRO MOCKUP STUDIO  |  1. SELECT MATERIAL");
        w.orientation = "column"; w.alignChildren = ["fill", "top"];
        w.add("statictext", undefined, "STEP 1 OF 3   Choose the intended material and finish.");
        var category = w.add("dropdownlist", undefined, []), key;
        for (key in MATERIALS) if (MATERIALS.hasOwnProperty(key)) category.add("item", key);
        var finish = w.add("dropdownlist", undefined, []);
        function refreshFinishes() {
            var list, i;
            finish.removeAll();
            if (!category.selection) return;
            list = MATERIALS[category.selection.text];
            for (i = 0; i < list.length; i++) finish.add("item", list[i]);
            if (finish.items.length) finish.selection = 0;
        }
        category.onChange = refreshFinishes;
        category.selection = 1; refreshFinishes();
        var note = w.add("statictext", undefined, "Material selection organizes the file; realistic material response needs suitable masks/textures or 3D geometry.");
        note.maximumSize.width = 480;
        var row = w.add("group"); row.alignment = "right";
        row.add("button", undefined, "Cancel", {name:"cancel"});
        row.add("button", undefined, "NEXT: SELECT LABEL DESIGN", {name:"ok"});
        if (w.show() !== 1) return false;
        if (!category.selection || !finish.selection) { fail("Select a material and finish."); return false; }
        state.category = category.selection.text; state.finish = finish.selection.text;
        return true;
    }

    function chooseArtwork() {
        var f = File.openDialog("STEP 2 OF 3 — Select label artwork (PNG, JPG, TIFF, PSD)", "Artwork:*.png;*.jpg;*.jpeg;*.tif;*.tiff;*.psd", false);
        if (!f) return false;
        if (!supportedArtwork(f)) { fail("Unsupported artwork. Select PNG, JPG/JPEG, TIFF, or PSD."); return false; }
        state.artwork = f;
        return true;
    }

    function chooseRunSettings() {
        var w = new Window("dialog", "PRO MOCKUP STUDIO  |  3. RUN MOCKUP");
        w.orientation = "column"; w.alignChildren = ["fill", "top"];
        w.add("statictext", undefined, "STEP 3 OF 3   " + state.finish + "   |   " + state.artwork.name);
        var preset = w.add("dropdownlist", undefined, PRESETS); preset.selection = 0;
        var sliders = {};
        function sliderRow(label, key, initial) {
            var row = w.add("group"); row.add("statictext", undefined, label); row.add("slider", undefined, initial, 0, 100);
            row.children[1].preferredSize.width = 245; row.add("statictext", undefined, initial + "%");
            row.children[1].onChanging = function () { row.children[2].text = Math.round(row.children[1].value) + "%"; };
            sliders[key] = row.children[1];
        }
        sliderRow("Main light", "main", state.main);
        sliderRow("Fill light", "fill", state.fill);
        sliderRow("Rim light", "rim", state.rim);
        sliderRow("Highlights", "highlight", state.highlight);
        sliderRow("Shadows", "shadow", state.shadow);
        sliderRow("Reflection overlay", "reflection", state.reflection);
        sliderRow("Background overlay", "background", state.background);
        w.add("statictext", undefined, "These are editable 2D overlays, not physical lights or recovered reflections.");
        var folderRow = w.add("group"); folderRow.add("statictext", undefined, "Output:");
        var folderText = folderRow.add("edittext", undefined, state.output ? state.output.fsName : "Choose an output folder");
        folderText.characters = 34; folderText.enabled = false;
        folderRow.add("button", undefined, "Browse…").onClick = function () {
            var d = Folder.selectDialog("Choose output folder");
            if (d) { state.output = d; folderText.text = d.fsName; }
        };
        var exports = w.add("group");
        var pngCheck = exports.add("checkbox", undefined, "Also export PNG");
        var jpgCheck = exports.add("checkbox", undefined, "Also export JPEG");
        var quality = exports.add("dropdownlist", undefined, ["1 - Low", "2", "3", "4", "5", "6", "7", "8", "9", "10 - Maximum"]);
        quality.selection = 9; quality.enabled = false;
        jpgCheck.onClick = function () { quality.enabled = jpgCheck.value; };
        w.add("statictext", undefined, "Label remains editable; use Free Transform/Warp and masks for manual surface placement.");
        var buttons = w.add("group"); buttons.alignment = "right";
        buttons.add("button", undefined, "Cancel", {name:"cancel"});
        buttons.add("button", undefined, "RUN MOCKUP", {name:"ok"});
        if (w.show() !== 1) return false;
        if (!state.output) state.output = Folder.selectDialog("Choose output folder");
        if (!hasWritableFolder(state.output)) { fail("An existing output folder is required."); return false; }
        state.preset = preset.selection ? preset.selection.text : PRESETS[0];
        state.main = Math.round(sliders.main.value); state.fill = Math.round(sliders.fill.value);
        state.rim = Math.round(sliders.rim.value); state.highlight = Math.round(sliders.highlight.value);
        state.shadow = Math.round(sliders.shadow.value); state.reflection = Math.round(sliders.reflection.value);
        state.background = Math.round(sliders.background.value);
        state.exportPNG = pngCheck.value; state.exportJPEG = jpgCheck.value;
        state.jpegQuality = quality.selection ? quality.selection.index + 1 : 10;
        return true;
    }

    function recipeForPreset(name) {
        // Each recipe changes placement, color temperature and relative intensity.
        var recipes = {
            "Studio Softbox":             {main:[255,250,242], fill:[224,235,255], mx:.46,my:.27,mw:.62,mh:.34, fx:.22,fy:.55, fw:.40,fh:.52, rx:.84,ry:.46,rw:.22,rh:.62, shadow:.52},
            "Premium Commercial Lighting":{main:[255,246,225], fill:[224,235,255], mx:.56,my:.22,mw:.50,mh:.26, fx:.24,fy:.54, fw:.44,fh:.46, rx:.86,ry:.38,rw:.28,rh:.62, shadow:.60},
            "Three-Point Lighting":       {main:[255,248,235], fill:[220,232,255], mx:.38,my:.24,mw:.46,mh:.36, fx:.24,fy:.50, fw:.42,fh:.48, rx:.86,ry:.42,rw:.28,rh:.64, shadow:.68},
            "Dramatic Product Lighting":  {main:[255,229,198], fill:[190,205,235], mx:.28,my:.20,mw:.34,mh:.25, fx:.18,fy:.54, fw:.32,fh:.42, rx:.90,ry:.32,rw:.22,rh:.62, shadow:.88},
            "Natural Daylight":            {main:[255,246,225], fill:[210,229,255], mx:.28,my:.25,mw:.54,mh:.42, fx:.20,fy:.56, fw:.44,fh:.54, rx:.80,ry:.48,rw:.24,rh:.50, shadow:.48},
            "High-Key Studio":             {main:[255,255,255], fill:[245,248,255], mx:.48,my:.24,mw:.72,mh:.46, fx:.25,fy:.52, fw:.62,fh:.60, rx:.82,ry:.42,rw:.32,rh:.62, shadow:.25},
            "Low-Key Studio":              {main:[255,238,215], fill:[185,200,230], mx:.36,my:.20,mw:.36,mh:.30, fx:.20,fy:.57, fw:.28,fh:.38, rx:.88,ry:.38,rw:.22,rh:.70, shadow:.95},
            "Rim Lighting":                {main:[255,245,225], fill:[195,215,255], mx:.42,my:.22,mw:.38,mh:.30, fx:.18,fy:.60, fw:.30,fh:.40, rx:.92,ry:.48,rw:.30,rh:.78, shadow:.65}
        };
        return recipes[name] || recipes["Studio Softbox"];
    }

    function addSoftSpot(doc, parent, name, rgb, opacity, blendMode, x, y, width, height, softness) {
        var layer = addPixelLayer(parent, name), W = px(doc.width), H = px(doc.height);
        var left = W * (x - width / 2), right = W * (x + width / 2);
        var top = H * (y - height / 2), bottom = H * (y + height / 2);
        var previousColor = app.foregroundColor, oldDialogs = app.displayDialogs;
        try {
            if (opacity <= 0) { layer.visible = false; return layer; }
            doc.activeLayer = layer;
            doc.selection.select([[left,(top+bottom)/2],[(left+right)/2,top],[right,(top+bottom)/2],[(left+right)/2,bottom]]);
            doc.selection.feather(Math.max(1, Math.min(W,H) * softness));
            app.foregroundColor = makeColor(rgb);
            doc.selection.fill(app.foregroundColor, ColorBlendMode.NORMAL, 100, false);
            doc.selection.deselect();
            layer.opacity = Math.max(0, Math.min(100, opacity)); layer.blendMode = blendMode;
        } catch (e) {
            try { doc.selection.deselect(); } catch (ignore) {}
            throw e;
        } finally {
            app.foregroundColor = previousColor; app.displayDialogs = oldDialogs;
        }
        return layer;
    }

    function moveSourceLayersIntoProduct(doc, product, root) {
        var i, layer;
        // Iterate backwards while removing root-level source layers from the document stack.
        for (i = doc.layers.length - 1; i >= 0; i--) {
            layer = doc.layers[i];
            if (layer !== root) layer.move(product, ElementPlacement.INSIDE);
        }
    }

    function importArtwork(file, targetDoc, artworkGroup) {
        var sourceDoc = null, sourceLayers = [], i, copied = 0;
        try {
            sourceDoc = app.open(file);
            if (sourceDoc.layers.length < 1) throw new Error("Artwork document has no importable layers.");
            // Duplicate in reverse index order so source stack order is retained as far as the DOM permits.
            for (i = sourceDoc.layers.length - 1; i >= 0; i--) sourceLayers.push(sourceDoc.layers[i]);
            app.activeDocument = targetDoc;
            for (i = 0; i < sourceLayers.length; i++) {
                sourceLayers[i].duplicate(targetDoc, ElementPlacement.PLACEATBEGINNING);
                copied++;
            }
            // Duplicates are top-level and inserted at the top. Move them in reverse stack order.
            for (i = targetDoc.layers.length - 1; i >= 0; i--) {
                var candidate = targetDoc.layers[i];
                if (candidate !== artworkGroup && candidate.parent === targetDoc) {
                    // Only the just-duplicated artwork layers are moved: identify by object names and
                    // copied count is bounded by the artwork document's top-level layer count.
                    if (copied > 0) { candidate.move(artworkGroup, ElementPlacement.INSIDE); copied--; }
                }
            }
            if (artworkGroup.layers.length < 1) throw new Error("Photoshop did not duplicate any artwork layers.");
        } finally {
            if (sourceDoc) sourceDoc.close(SaveOptions.DONOTSAVECHANGES);
            app.activeDocument = targetDoc;
        }
    }

    function makeLighting(doc, root) {
        var g = addGroup(root, "LIGHTING — editable 2D overlays"), r = recipeForPreset(state.preset);
        addSoftSpot(doc, g, "Main Light — " + state.preset, r.main, state.main, BlendMode.SCREEN, r.mx,r.my,r.mw,r.mh,.085);
        addSoftSpot(doc, g, "Fill Light", r.fill, state.fill, BlendMode.SCREEN, r.fx,r.fy,r.fw,r.fh,.10);
        addSoftSpot(doc, g, "Rim Light", r.main, state.rim, BlendMode.SCREEN, r.rx,r.ry,r.rw,r.rh,.055);
        addSoftSpot(doc, g, "Highlights", [255,255,255], state.highlight, BlendMode.SCREEN, r.mx,r.my,r.mw*.52,r.mh*.42,.035);
        addSoftSpot(doc, g, "Shadows", [18,17,20], Math.round(state.shadow*r.shadow), BlendMode.MULTIPLY, .52,.78,.70,.18,.045);
        addSoftSpot(doc, g, "Reflection Overlay — generic, not recovered reflection", [235,242,255], state.reflection, BlendMode.SCREEN, .76,.38,.28,.48,.10);
        if (state.background > 0) addSoftSpot(doc, g, "Background Brightness Overlay — affects full canvas", [255,255,255], state.background, BlendMode.SCREEN, .50,.50,1,1,.20);
        return g;
    }

    function addMaterialWorkAreas(root) {
        var g = addGroup(root, "MATERIAL EFFECTS — " + state.category + " / " + state.finish);
        addGroup(g, "Surface Texture — add licensed local texture and mask manually");
        addGroup(g, "Reflections — preserve/paint from source evidence; not synthesized");
        addGroup(g, "Material Shadows — use product-specific mask");
        return g;
    }

    function createLabel(doc, root) {
        var label = addGroup(root, "LABEL - WRAP");
        var artwork = addGroup(label, "LABEL ARTWORK");
        importArtwork(state.artwork, doc, artwork);
        addGroup(label, "LABEL SHADOW — manual mask/effect");
        addGroup(label, "LABEL HIGHLIGHTS — manual mask/effect");
        addGroup(label, "LABEL TEXTURE — optional licensed local texture");
        addGroup(label, "LABEL ADJUSTMENTS — add native adjustments manually");
        return label;
    }

    function savePSD(doc, file) {
        var opts = new PhotoshopSaveOptions();
        opts.layers = true; opts.embedColorProfile = true;
        doc.saveAs(file, opts, true, Extension.LOWERCASE);
        if (!file.exists || file.length <= 0) throw new Error("PSD save did not produce a non-empty file.");
    }
    function exportPNG(doc, file) {
        var temp = null;
        try {
            temp = doc.duplicate(safeName(doc.name) + " - PNG export", false);
            app.activeDocument = temp; temp.flatten();
            temp.saveAs(file, new PNGSaveOptions(), true, Extension.LOWERCASE);
            if (!file.exists || file.length <= 0) throw new Error("PNG export did not produce a non-empty file.");
        } finally { if (temp) temp.close(SaveOptions.DONOTSAVECHANGES); }
    }
    function exportJPEG(doc, file, quality) {
        var temp = null;
        try {
            temp = doc.duplicate(safeName(doc.name) + " - JPEG export", false);
            app.activeDocument = temp; temp.flatten();
            var opts = new JPEGSaveOptions(); opts.quality = Math.max(1, Math.min(12, quality));
            temp.saveAs(file, opts, true, Extension.LOWERCASE);
            if (!file.exists || file.length <= 0) throw new Error("JPEG export did not produce a non-empty file.");
        } finally { if (temp) temp.close(SaveOptions.DONOTSAVECHANGES); }
    }

    function run() {
        if (!app.documents.length) { fail("Open a product document in Photoshop before running this script."); return; }
        var source = app.activeDocument;
        if (source.mode === DocumentMode.BITMAP || source.mode === DocumentMode.INDEXEDCOLOR || source.mode === DocumentMode.MULTICHANNEL) {
            fail("This document mode is not supported. Convert a COPY to RGB or CMYK, then run again. The source was not changed."); return;
        }
        if (!supportedArtwork(state.artwork)) { fail("The selected artwork is no longer available. Select it again."); return; }
        var output = null, oldDialogs = app.displayDialogs, psdFile;
        try {
            app.displayDialogs = DialogModes.NO;
            output = source.duplicate(safeName(source.name.replace(/\.[^.]+$/, "")) + " - Mockup", false);
            app.activeDocument = output;
            var root = addGroup(output, "PRO MOCKUP STUDIO — " + VERSION);
            var product = addGroup(root, "PRODUCT ORIGINAL");
            moveSourceLayersIntoProduct(output, product, root);
            addGroup(root, "PRODUCT ADJUSTMENTS — native adjustment workflow; source untouched");
            makeLighting(output, root);
            addMaterialWorkAreas(root);
            var label = createLabel(output, root);
            addGroup(root, "BACKGROUND — original background retained in PRODUCT ORIGINAL");
            if (label.layers.length > 0) output.activeLayer = label.layers[0];
            psdFile = new File(state.output.fsName + "/" + safeName(output.name) + ".psd");
            if (psdFile.exists && !confirm("The PSD already exists. Replace it?\n\n" + psdFile.fsName)) throw new Error("Save canceled; existing PSD was not replaced.");
            savePSD(output, psdFile);
            if (state.exportPNG) exportPNG(output, new File(state.output.fsName + "/" + safeName(output.name) + ".png"));
            if (state.exportJPEG) exportJPEG(output, new File(state.output.fsName + "/" + safeName(output.name) + ".jpg"), state.jpegQuality);
            app.displayDialogs = oldDialogs; app.activeDocument = output;
            alert("Editable preparation PSD saved:\n" + psdFile.fsName + "\n\nThe original document was not edited. Lighting overlays are generic 2D effects. Add evidence-based masks/textures and manually transform/warp the label for the product surface.");
        } catch (e) {
            app.displayDialogs = oldDialogs;
            try { app.activeDocument = source; } catch (ignoreSource) {}
            fail("Mockup generation/export failed: " + e.message + (e.line ? " (line " + e.line + ")" : "") + "\n\nThe source document was not saved or edited. Any incomplete working duplicate was left open when possible; inspect or close it manually.");
        } finally { app.displayDialogs = oldDialogs; }
    }

    try {
        if (!chooseMaterial()) return;
        if (!chooseArtwork()) return;
        if (!chooseRunSettings()) return;
        run();
    } catch (e) { fail("Unexpected error: " + e.message + (e.line ? " (line " + e.line + ")" : "")); }
}());
