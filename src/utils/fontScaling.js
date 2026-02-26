import { SCALE_FACTOR } from "./measurement.js";

function getFontSizesMap(productOptions) {
  const fontsOpt = productOptions?.neonSignFonts?.find((o) => o.option_code === "fonts");
  return fontsOpt?.child_options?.font_sizes ?? {};
}

function findCharEntry(charArray, char) {
  for (let i = 0; i < charArray.length; i++) {
    if (charArray[i].character === char) return charArray[i];
  }
  return null;
}

function getFallbackDimensions(fontSizesMap, fontName, sizeKey) {
  const fontData = fontSizesMap[fontName];
  if (!fontData) return { width: 2, height: 5 };
  const sizeData = fontData[sizeKey];
  if (!sizeData || !Array.isArray(sizeData) || sizeData.length === 0) return { width: 2, height: 5 };
  const first = sizeData[0];
  return { width: first.width ?? 2, height: first.height ?? 5 };
}

export function calculateRealDimensions(text, fontName, sizeKey, productOptions) {
  const fontSizesMap = getFontSizesMap(productOptions);
  const fontData = fontSizesMap[fontName];
  const sizeData = fontData?.[sizeKey];
  const fallback = getFallbackDimensions(fontSizesMap, fontName, sizeKey);

  if (!sizeData || !Array.isArray(sizeData)) {
    const w = (fallback.width * (text?.length || 1)) * SCALE_FACTOR;
    const h = fallback.height * SCALE_FACTOR;
    return { widthPx: Math.round(w), heightPx: Math.round(h) };
  }

  const str = typeof text === "string" ? text : "";
  let totalWidthInches = 0;
  let maxHeightInches = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    const entry = findCharEntry(sizeData, ch);
    if (entry) {
      totalWidthInches += entry.width ?? 0;
      const eh = entry.height ?? 0;
      if (eh > maxHeightInches) maxHeightInches = eh;
    } else {
      totalWidthInches += fallback.width;
      if (fallback.height > maxHeightInches) maxHeightInches = fallback.height;
    }
  }

  if (str.length === 0) {
    totalWidthInches = fallback.width;
    maxHeightInches = fallback.height;
  }

  const widthPx = Math.round(totalWidthInches * SCALE_FACTOR);
  const heightPx = Math.round(maxHeightInches * SCALE_FACTOR);
  return { widthPx: Math.max(1, widthPx), heightPx: Math.max(1, heightPx) };
}

export function getSizeKeysOrdered() {
  return ["small", "medium", "large", "x-large", "xx-large", "supersized"];
}

export function getNextSmallerSizeKey(currentSizeKey) {
  const keys = getSizeKeysOrdered();
  const idx = keys.indexOf(currentSizeKey);
  if (idx <= 0) return null;
  return keys[idx - 1];
}
