import FontFaceObserver from "fontfaceobserver";

const loaded = new Map();
const LOAD_TIMEOUT_MS = 30000;

function getFontUrl(productOptions, fontName) {
  const fontsOpt = productOptions?.neonSignFonts?.find((o) => o.option_code === "fonts");
  const fontUrl = fontsOpt?.child_options?.font_url?.[fontName]?.url;
  if (fontUrl) return fontUrl;
  return `${fontName.replace(/\s+/g, " ")}.ttf`;
}

export function getFontsBasePath() {
  return "/";
}

function fontDescriptor(fontName, sizePx = 16) {
  const hasSpace = fontName.indexOf(" ") >= 0;
  const family = hasSpace ? `"${fontName}"` : fontName;
  return `${sizePx}px ${family}`;
}

function ensureFontReadyForCanvas(fontName) {
  const descriptor = fontDescriptor(fontName);
  if (document.fonts.load) {
    return document.fonts.load(descriptor).then(() => warmUpFontOnCanvas(fontName));
  }
  return warmUpFontOnCanvas(fontName);
}

function warmUpFontOnCanvas(fontName) {
  return new Promise((resolve) => {
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve();
        return;
      }
      ctx.font = fontDescriptor(fontName);
      ctx.measureText("A");
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    } catch {
      resolve();
    }
  });
}

function deferNextPaint() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

export function loadFont(fontName, productOptions) {
  const key = fontName;
  if (loaded.get(key)) {
    return ensureFontReadyForCanvas(fontName).then(deferNextPaint);
  }

  const url = getFontUrl(productOptions, fontName);
  const fullUrl = url.startsWith("http") || url.startsWith("/") ? url : `${getFontsBasePath()}${url}`;

  return new Promise((resolve, reject) => {
    try {
      const fontFace = new FontFace(fontName, `url(${fullUrl})`);
      fontFace
        .load()
        .then((loadedFont) => {
          document.fonts.add(loadedFont);
          return document.fonts.ready;
        })
        .then(() => {
          const observer = new FontFaceObserver(fontName, { timeout: LOAD_TIMEOUT_MS });
          return observer.load(null, LOAD_TIMEOUT_MS);
        })
        .then(() => ensureFontReadyForCanvas(fontName))
        .then(deferNextPaint)
        .then(() => {
          loaded.set(key, true);
          resolve();
        })
        .catch(() => {
          loaded.set(key, true);
          ensureFontReadyForCanvas(fontName)
            .then(deferNextPaint)
            .then(resolve);
        });
    } catch (e) {
      reject(e);
    }
  });
}

export function loadAllFonts(fontNames, productOptions) {
  return Promise.all(
    fontNames.map((name) => loadFont(name, productOptions).catch(() => {}))
  );
}

export function getFontStylesFromProductOptions(productOptions) {
  const fontsOpt = productOptions?.neonSignFonts?.find((o) => o.option_code === "fonts");
  const styles = fontsOpt?.child_options?.font_styles;
  if (!styles || typeof styles !== "object") return [];
  return Object.keys(styles)
    .sort((a, b) => Number(a) - Number(b))
    .map((k) => styles[k]);
}
