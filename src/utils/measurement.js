export const SCALE_FACTOR = 20;

function getFontsChildOptions(productOptions) {
  if (!productOptions?.neonSignFonts) return null;
  const fontsOpt = productOptions.neonSignFonts.find((o) => o.option_code === "fonts");
  return fontsOpt?.child_options ?? null;
}

function getMaxAdditionalEnterInches(childOptions) {
  const fontSpace = childOptions?.font_space;
  if (!fontSpace) return 11.02;
  let maxSize = 0;
  for (const key of Object.keys(fontSpace)) {
    const size = fontSpace[key]?.["additional enter"]?.size;
    if (typeof size === "number" && size > maxSize) maxSize = size;
  }
  return maxSize || 11.02;
}

function getMaxEnterInches(childOptions) {
  const fontSpace = childOptions?.font_space;
  if (!fontSpace) return 5.473;
  let maxSize = 0;
  for (const key of Object.keys(fontSpace)) {
    const size = fontSpace[key]?.enter?.size;
    if (typeof size === "number" && size > maxSize) maxSize = size;
  }
  return maxSize || 5.473;
}

const LINES_COUNT = 5;
const WIDTH_ENTER_UNITS = 12;

export function getStageDimensionsFromProductOptions(productOptions) {
  const childOptions = getFontsChildOptions(productOptions);
  const maxAdditionalEnter = getMaxAdditionalEnterInches(childOptions);
  const maxEnter = getMaxEnterInches(childOptions);
  const heightInches = LINES_COUNT * maxAdditionalEnter;
  const widthInches = WIDTH_ENTER_UNITS * maxEnter;
  return {
    widthInches,
    heightInches,
    widthPx: Math.round(widthInches * SCALE_FACTOR),
    heightPx: Math.round(heightInches * SCALE_FACTOR),
  };
}

export function inchesToPx(inches) {
  return inches * SCALE_FACTOR;
}

export function pxToInches(px) {
  return px / SCALE_FACTOR;
}
