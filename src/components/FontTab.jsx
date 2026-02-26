import React, { useMemo } from "react";
import { getFontStylesFromProductOptions } from "../utils/fontLoader.js";

const DEFAULT_FONT = "anjelika rose";

const buttonStyle = {
  padding: "6px 10px",
  textAlign: "left",
  fontSize: 12,
  cursor: "pointer",
  border: "1px solid #444",
  background: "#333",
  color: "#eee",
  borderRadius: 4,
};

export function FontTab({ productOptions, selectedFont, onSelect }) {
  const fontList = useMemo(
    () => getFontStylesFromProductOptions(productOptions) || [DEFAULT_FONT],
    [productOptions]
  );

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 6 }}>
      {fontList.map((fontName) => (
        <button
          key={fontName}
          type="button"
          style={{ ...buttonStyle, fontFamily: fontName }}
          onClick={() => onSelect(fontName)}
        >
          {fontName}
        </button>
      ))}
    </div>
  );
}
