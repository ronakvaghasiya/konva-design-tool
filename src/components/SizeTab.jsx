import React from "react";
import { getSizeKeysOrdered } from "../utils/fontScaling.js";

const DEFAULT_SIZE = "large";

const buttonStyle = {
  padding: "8px 14px",
  cursor: "pointer",
  border: "1px solid #444",
  background: "#333",
  color: "#eee",
  borderRadius: 4,
  marginRight: 6,
  marginBottom: 6,
};

const activeStyle = { ...buttonStyle, background: "#0d6efd", borderColor: "#0d6efd" };

function labelFromKey(key) {
  return key
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("-");
}

export function SizeTab({ selectedSizeKey, onSelect }) {
  const sizeKeys = getSizeKeysOrdered();

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {sizeKeys.map((key) => (
        <button
          key={key}
          type="button"
          style={selectedSizeKey === key ? activeStyle : buttonStyle}
          onClick={() => onSelect(key)}
        >
          {labelFromKey(key)}
        </button>
      ))}
    </div>
  );
}
