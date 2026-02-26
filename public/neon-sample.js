(function () {
  'use strict';

  var DPI = 96;
  var PRODUCT_WIDTH_INCHES = 24;
  var PRODUCT_HEIGHT_INCHES = 12;
  var MAX_LINES = 5;
  var DEFAULT_FONT = 'anjelika rose';
  var DEFAULT_SIZE = 'large';
  var SIZE_KEYS = ['small', 'medium', 'large', 'x-large', 'xx-large', 'supersized'];
  var FIXED_COLORS = [
    '#eff9ff', '#fdfded', '#fcd47c', '#0004ff', '#09ff00',
    '#ffeb00', '#fff14d', '#8400ff', '#ff00e7', '#f80302', '#ff6201'
  ];

  var productOptions = null;
  var canvas = null;
  var fontStyles = [];
  var fontSizes = {};
  var fontUrls = {};
  var fontSpace = {};
  var defaultText = 'Your Text';
  var canvasWidthPx = 0;
  var canvasHeightPx = 0;
  var lineHeightPx = 0;
  var fontsLoaded = {};
  var activeTab = 'fonts';

  function getFontsOption() {
    if (!productOptions || !productOptions.neonSignFonts) return null;
    for (var i = 0; i < productOptions.neonSignFonts.length; i++) {
      var o = productOptions.neonSignFonts[i];
      if (o.option_code === 'fonts' && o.child_options) return o.child_options;
    }
    return null;
  }

  function getTextOption() {
    if (!productOptions || !productOptions.neonSignFonts) return null;
    for (var i = 0; i < productOptions.neonSignFonts.length; i++) {
      var o = productOptions.neonSignFonts[i];
      if (o.option_code === 'text') return o;
    }
    return null;
  }

  function parseProductOptions() {
    var fontsOpt = getFontsOption();
    var textOpt = getTextOption();
    if (textOpt && textOpt.default_text) defaultText = textOpt.default_text;
    if (productOptions && productOptions.product_width_inches != null) PRODUCT_WIDTH_INCHES = Number(productOptions.product_width_inches);
    if (productOptions && productOptions.product_height_inches != null) PRODUCT_HEIGHT_INCHES = Number(productOptions.product_height_inches);
    if (!fontsOpt) {
      fontStyles = fontStyles.length ? fontStyles : [DEFAULT_FONT];
      return;
    }
    var styles = fontsOpt.font_styles;
    if (styles) {
      fontStyles = [];
      for (var k in styles) if (Object.prototype.hasOwnProperty.call(styles, k)) fontStyles.push(styles[k]);
    }
    if (fontStyles.length === 0) fontStyles = [DEFAULT_FONT];
    if (fontsOpt.font_sizes) fontSizes = fontsOpt.font_sizes;
    if (fontsOpt.font_url) fontUrls = fontsOpt.font_url;
    if (fontsOpt.font_space) fontSpace = fontsOpt.font_space;
  }

  function loadFont(name, url) {
    var fullUrl = url.indexOf('/') === 0 || url.indexOf('http') === 0 ? url : './' + url;
    var fontName = name;
    return new Promise(function (resolve, reject) {
      try {
        var font = new FontFace(fontName, 'url(' + fullUrl + ')');
        font.load().then(function (loaded) {
          document.fonts.add(loaded);
          if (typeof FontFaceObserver !== 'undefined') {
            new FontFaceObserver(fontName).load().then(function () {
              fontsLoaded[fontName] = true;
              resolve();
            }).catch(function () {
              fontsLoaded[fontName] = true;
              resolve();
            });
          } else {
            fontsLoaded[fontName] = true;
            resolve();
          }
        }).catch(reject);
      } catch (e) {
        reject(e);
      }
    });
  }

  function loadAllFonts() {
    var promises = [];
    for (var i = 0; i < fontStyles.length; i++) {
      var name = fontStyles[i];
      var url = fontUrls[name] && fontUrls[name].url ? fontUrls[name].url : name.replace(/\s+/g, '%20') + '.ttf';
      promises.push(loadFont(name, url).catch(function () { }));
    }
    return Promise.all(promises);
  }

  function getReferenceHeightInches(fontFamily, sizeKey) {
    var fontData = fontSizes[fontFamily];
    if (!fontData) return 5;
    var sizes = fontData[sizeKey];
    if (!sizes || !sizes.length) return 5;
    var maxH = 0;
    for (var i = 0; i < sizes.length; i++) {
      if (sizes[i].height > maxH) maxH = sizes[i].height;
    }
    return maxH || 5;
  }

  function getReferenceHeightForLarge(fontFamily) {
    return getReferenceHeightInches(fontFamily, 'large');
  }

  function applySizeToText(obj, sizeKey) {
    var fontFamily = obj.fontFamily || DEFAULT_FONT;
    var refInches = getReferenceHeightInches(fontFamily, sizeKey);
    var targetHeightPx = refInches * DPI;
    obj.set('fontSize', Math.round(targetHeightPx * 0.85));
    obj.set('scaleX', 1);
    obj.set('scaleY', 1);
    obj.setCoords();
    var h = obj.getScaledHeight();
    if (h > 0) {
      var scale = targetHeightPx / h;
      obj.set('scaleX', scale);
      obj.set('scaleY', scale);
    }
    obj.set('__sizeKey', sizeKey);
    obj.setCoords();
    fixSelectionBounds(obj);
  }

  function fixSelectionBounds(obj) {
    if (!obj || !obj.set) return;
    obj.set('padding', 0);
    obj.set('textBackgroundColor', '');
    obj.setCoords();
    var type = obj.getType ? obj.getType() : (obj.type || '');
    if (type === 'i-text' || type === 'IText' || type === 'text') {
      try {
        var w = obj.getScaledWidth();
        var h = obj.getScaledHeight();
        if (w > 0 && h > 0) {
          obj.set('width', w);
          obj.set('height', h);
          obj.setCoords();
        }
      } catch (e) {}
    }
  }

  function getLineIndex(obj) {
    var n = obj.get('__lineIndex');
    return typeof n === 'number' && n >= 0 && n < MAX_LINES ? n : 0;
  }

  function clampToLineRegion(obj) {
    var lineIndex = getLineIndex(obj);
    var top = obj.get('top');
    var left = obj.get('left');
    var h = obj.getScaledHeight();
    var w = obj.getScaledWidth();
    var yMin = lineIndex * lineHeightPx;
    var yMax = (lineIndex + 1) * lineHeightPx - h;
    if (yMax < yMin) yMax = yMin;
    var xMin = 0;
    var xMax = Math.max(0, canvasWidthPx - w);
    top = Math.max(yMin, Math.min(yMax, top));
    left = Math.max(xMin, Math.min(xMax, left));
    obj.set('top', top);
    obj.set('left', left);
    var maxW = canvasWidthPx - 40;
    if (obj.get('width') > maxW) obj.set('width', maxW);
    obj.setCoords();
  }

  function countTextObjects() {
    var objects = canvas.getObjects ? canvas.getObjects() : [];
    var n = 0;
    for (var i = 0; i < objects.length; i++) {
      if (objects[i].get && objects[i].get('__isLineText')) n++;
    }
    return n;
  }

  function addNewLine() {
    if (countTextObjects() >= MAX_LINES) return;
    var lineIndex = countTextObjects();
    var yMin = lineIndex * lineHeightPx;
    var padding = Math.min(20, lineHeightPx * 0.1);
    var y = yMin + padding;
    var x = 20;

    var maxLineWidth = canvasWidthPx - 40;
    var text = new fabric.IText(defaultText, {
      left: x,
      top: y,
      fontFamily: DEFAULT_FONT,
      fontSize: Math.round(getReferenceHeightInches(DEFAULT_FONT, DEFAULT_SIZE) * DPI * 0.85),
      fill: FIXED_COLORS[0],
      padding: 0,
      textBackgroundColor: '',
      width: maxLineWidth,
      splitByGrapheme: true,
      __isLineText: true,
      __lineIndex: lineIndex,
      __sizeKey: DEFAULT_SIZE,
      shadow: { color: FIXED_COLORS[0], blur: 25, offsetX: 0, offsetY: 0 }
    });

    applySizeToText(text, DEFAULT_SIZE);
    clampToLineRegion(text);

    text.on('modified', function () {
      clampToLineRegion(text);
      canvas.requestRenderAll();
    });
    text.on('moving', function () {
      clampToLineRegion(text);
    });
    text.on('scaling', function () {
      clampToLineRegion(text);
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.requestRenderAll();
  }

  function drawRulers() {
    var rt = document.getElementById('ruler-top-svg');
    var rr = document.getElementById('ruler-right-svg');
    if (!rt || !rr) return;
    var wIn = PRODUCT_WIDTH_INCHES;
    var hIn = PRODUCT_HEIGHT_INCHES;
    var step = wIn <= 24 ? 1 : 2;
    var ticks = [];
    for (var i = 0; i <= wIn; i += step) ticks.push(i);
    rt.setAttribute('width', canvasWidthPx);
    rt.setAttribute('height', 28);
    var html = '';
    for (var j = 0; j < ticks.length; j++) {
      var x = (ticks[j] / wIn) * canvasWidthPx;
      html += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="28" stroke="#666" stroke-width="1"/>';
      html += '<text x="' + (x + 2) + '" y="16" fill="#999" font-size="10" font-family="system-ui">' + ticks[j] + ' in</text>';
    }
    rt.innerHTML = html;

    var stepV = hIn <= 12 ? 1 : 2;
    var ticksV = [];
    for (var k = 0; k <= hIn; k += stepV) ticksV.push(k);
    rr.setAttribute('width', 28);
    rr.setAttribute('height', canvasHeightPx);
    var htmlV = '';
    for (var m = 0; m < ticksV.length; m++) {
      var y = (ticksV[m] / hIn) * canvasHeightPx;
      htmlV += '<line x1="0" y1="' + y + '" x2="28" y2="' + y + '" stroke="#666" stroke-width="1"/>';
      htmlV += '<text x="4" y="' + (y + 10) + '" fill="#999" font-size="10" font-family="system-ui">' + ticksV[m] + ' in</text>';
    }
    rr.innerHTML = htmlV;
  }

  function buildUI() {
    var panelFonts = document.getElementById('panel-fonts');
    var panelSizes = document.getElementById('panel-sizes');
    var panelColors = document.getElementById('panel-colors');
    panelFonts.style.display = activeTab === 'fonts' ? 'block' : 'none';
    panelSizes.style.display = activeTab === 'sizes' ? 'block' : 'none';
    panelColors.style.display = activeTab === 'colors' ? 'block' : 'none';

    panelFonts.innerHTML = '';
    for (var i = 0; i < fontStyles.length; i++) {
      (function (name) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = name;
        btn.style.fontFamily = name;
        btn.onclick = function () {
          var obj = canvas.getActiveObject();
          if (obj && obj.get && obj.get('__isLineText')) {
            obj.set('fontFamily', name);
            applySizeToText(obj, obj.get('__sizeKey') || DEFAULT_SIZE);
            fixSelectionBounds(obj);
            canvas.requestRenderAll();
          }
        };
        panelFonts.appendChild(btn);
      })(fontStyles[i]);
    }

    panelSizes.innerHTML = '';
    for (var s = 0; s < SIZE_KEYS.length; s++) {
      (function (key) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-size-key', key);
        btn.textContent = key.replace(/-/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
        btn.onclick = function () {
          var obj = canvas.getActiveObject();
          if (obj && obj.get && obj.get('__isLineText')) {
            applySizeToText(obj, key);
            clampToLineRegion(obj);
            canvas.requestRenderAll();
            document.querySelectorAll('#panel-sizes button').forEach(function (b) { b.classList.remove('active'); });
            btn.classList.add('active');
          }
        };
        panelSizes.appendChild(btn);
      })(SIZE_KEYS[s]);
    }

    panelColors.innerHTML = '';
    for (var c = 0; c < FIXED_COLORS.length; c++) {
      (function (color) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.style.backgroundColor = color;
        btn.onclick = function () {
          var obj = canvas.getActiveObject();
          if (obj && obj.get && obj.get('__isLineText')) {
            obj.set('fill', color);
            if (obj.shadow) obj.set('shadow', { color: color, blur: 25, offsetX: 0, offsetY: 0 });
            canvas.requestRenderAll();
          }
        };
        panelColors.appendChild(btn);
      })(FIXED_COLORS[c]);
    }
  }

  function initTabs() {
    document.querySelectorAll('.tabs button').forEach(function (btn) {
      btn.onclick = function () {
        activeTab = btn.getAttribute('data-tab');
        document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        document.getElementById('panel-fonts').style.display = activeTab === 'fonts' ? 'block' : 'none';
        document.getElementById('panel-sizes').style.display = activeTab === 'sizes' ? 'block' : 'none';
        document.getElementById('panel-colors').style.display = activeTab === 'colors' ? 'block' : 'none';
      };
    });
    document.getElementById('btn-add-line').onclick = addNewLine;
  }

  function initCanvas() {
    canvasWidthPx = Math.round(PRODUCT_WIDTH_INCHES * DPI);
    canvasHeightPx = Math.round(PRODUCT_HEIGHT_INCHES * DPI);
    lineHeightPx = canvasHeightPx / MAX_LINES;

    var el = document.getElementById('c');
    var cell = document.getElementById('canvas-cell');
    if (!el || !cell) return;
    cell.style.width = canvasWidthPx + 'px';
    cell.style.flexShrink = '0';
    document.getElementById('ruler-right').style.height = canvasHeightPx + 'px';
    document.getElementById('ruler-right').style.minHeight = canvasHeightPx + 'px';
    canvas = new fabric.Canvas('c', {
      width: canvasWidthPx,
      height: canvasHeightPx,
      backgroundColor: '#000',
      preserveObjectStacking: true
    });

    canvas.on('selection:created', function (e) {
      var obj = e.selected && e.selected[0];
      if (obj && obj.get && obj.get('__isLineText')) {
        var key = (obj.get('__sizeKey') || DEFAULT_SIZE).toLowerCase();
        document.querySelectorAll('#panel-sizes button').forEach(function (b) {
          var btnKey = b.getAttribute('data-size-key') || b.textContent.toLowerCase().replace(/\s+/g, '-');
          b.classList.toggle('active', btnKey === key);
        });
      }
    });
    canvas.on('object:modified', function (e) {
      var obj = e.target;
      if (obj && obj.get && obj.get('__isLineText')) {
        fixSelectionBounds(obj);
        clampToLineRegion(obj);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        var obj = canvas.getActiveObject();
        if (obj && obj.get && obj.get('__isLineText')) {
          e.preventDefault();
          canvas.remove(obj);
          canvas.discardActiveObject();
          canvas.requestRenderAll();
        }
      }
    });

    drawRulers();
  }

  function setStatus(msg) {
    var el = document.getElementById('status');
    if (el) el.textContent = msg;
  }

  function run() {
    var url = './productOptions.json';
    if (typeof PRODUCT_OPTIONS_URL !== 'undefined') url = PRODUCT_OPTIONS_URL;
    setStatus('Loading product options…');
    fetch(url)
      .then(function (r) {
        if (!r.ok) throw new Error('productOptions.json not found. Place it in the same directory as this page.');
        return r.json();
      })
      .then(function (data) {
        productOptions = data;
        parseProductOptions();
        setStatus('Loading fonts…');
        return loadAllFonts();
      })
      .then(function () {
        setStatus('Ready');
        initCanvas();
        buildUI();
        initTabs();
      })
      .catch(function (err) {
        setStatus('Error: ' + (err.message || err));
        productOptions = {};
        parseProductOptions();
        initCanvas();
        buildUI();
        initTabs();
      });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
