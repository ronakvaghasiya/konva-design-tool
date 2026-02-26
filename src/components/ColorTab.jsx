import React from "react";

const COLORS = [
  "#eff9ff",
  "#fdfded",
  "#fcd47c",
  "#0004ff",
  "#09ff00",
  "#ffeb00",
  "#fff14d",
  "#8400ff",
  "#ff00e7",
  "#f80302",
  "#ff6201",
];

const buttonStyle = {
  width: 32,
  height: 32,
  border: "2px solid #555",
  borderRadius: 6,
  cursor: "pointer",
  padding: 0,
  marginRight: 6,
  marginBottom: 6,
};

export function ColorTab({ onSelect }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {COLORS.map((color) => (
        <button
          key={color}
          type="button"
          style={{ ...buttonStyle, backgroundColor: color }}
          onClick={() => onSelect(color)}
        />
      ))}
    </div>
  );
}
