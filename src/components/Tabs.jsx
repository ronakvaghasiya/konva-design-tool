import React from "react";

const tabStyle = {
  padding: "8px 14px",
  border: "1px solid #444",
  background: "#333",
  color: "#aaa",
  cursor: "pointer",
  borderRadius: "4px",
  marginRight: "4px",
};

const activeStyle = { ...tabStyle, background: "#444", color: "#fff" };

export function Tabs({ tabs, activeTab, onSelect }) {
  return (
    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
      {tabs.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          style={activeTab === id ? activeStyle : tabStyle}
          onClick={() => onSelect(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
