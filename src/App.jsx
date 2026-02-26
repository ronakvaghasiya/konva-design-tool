import React, { useState, useEffect, useCallback, useMemo } from "react";
import { CanvasStage } from "./components/CanvasStage.jsx";
import { Tabs } from "./components/Tabs.jsx";
import { FontTab } from "./components/FontTab.jsx";
import { SizeTab } from "./components/SizeTab.jsx";
import { ColorTab } from "./components/ColorTab.jsx";
import { RulerTop, RulerRight } from "./components/Ruler.jsx";
import { getStageDimensionsFromProductOptions } from "./utils/measurement.js";
import { calculateRealDimensions, getNextSmallerSizeKey } from "./utils/fontScaling.js";
import { getZoneBounds, MAX_LINES } from "./utils/zoneLogic.js";
import { loadFont } from "./utils/fontLoader.js";

const DEFAULT_FONT = "anjelika rose";
const DEFAULT_SIZE = "large";
const COLORS = [
  "#eff9ff", "#fdfded", "#fcd47c", "#0004ff", "#09ff00",
  "#ffeb00", "#fff14d", "#8400ff", "#ff00e7", "#f80302", "#ff6201",
];

function getDefaultText(productOptions) {
  const textOpt = productOptions?.neonSignFonts?.find((o) => o.option_code === "text");
  return textOpt?.default_text ?? "Your Text";
}

function centerInZone(zone, widthPx, heightPx) {
  const x = zone.x + (zone.width - widthPx) / 2;
  const y = zone.y + (zone.height - heightPx) / 2;
  return { x: Math.max(zone.x, x), y: Math.max(zone.y, y) };
}

function applyAutoFit(text, fontName, sizeKey, productOptions, zoneWidthPx) {
  let dim = calculateRealDimensions(text, fontName, sizeKey, productOptions);
  let key = sizeKey;
  while (dim.widthPx > zoneWidthPx) {
    const next = getNextSmallerSizeKey(key);
    if (!next) break;
    key = next;
    dim = calculateRealDimensions(text, fontName, key, productOptions);
  }
  return { ...dim, sizeKey: key };
}

let nextId = 1;
function generateId() {
  return `line-${nextId++}`;
}

export default function App() {
  const [productOptions, setProductOptions] = useState(null);
  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState("fonts");
  const [status, setStatus] = useState("Loading…");

  const stageDimensions = useMemo(
    () => (productOptions ? getStageDimensionsFromProductOptions(productOptions) : null),
    [productOptions]
  );

  useEffect(() => {
    fetch("/productOptions.json")
      .then((r) => {
        if (!r.ok) throw new Error("productOptions.json not found");
        return r.json();
      })
      .then((data) => {
        setProductOptions(data);
        setStatus("Ready");
      })
      .catch((err) => {
        setStatus("Error: " + (err.message || String(err)));
        setProductOptions({});
      });
  }, []);

  useEffect(() => {
    if (!productOptions) return;
    loadFont(DEFAULT_FONT, productOptions).catch(() => {});
  }, [productOptions]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        setElements((prev) => prev.filter((el) => el.id !== selectedId));
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  const addNewLine = useCallback(() => {
    if (!productOptions || !stageDimensions) return;
    if (elements.length >= MAX_LINES) return;
    const lineIndex = elements.length;
    const zone = getZoneBounds(lineIndex, stageDimensions.widthPx, stageDimensions.heightPx);
    const defaultText = getDefaultText(productOptions);
    setStatus("Loading font…");
    loadFont(DEFAULT_FONT, productOptions)
      .then(() => {
        const result = applyAutoFit(
          defaultText,
          DEFAULT_FONT,
          DEFAULT_SIZE,
          productOptions,
          zone.width
        );
        const pos = centerInZone(zone, result.widthPx, result.heightPx);
        const newEl = {
          id: generateId(),
          text: defaultText,
          fontFamily: DEFAULT_FONT,
          sizeKey: result.sizeKey,
          lineIndex,
          fill: COLORS[0],
          x: pos.x,
          y: pos.y,
          widthPx: result.widthPx,
          heightPx: result.heightPx,
        };
        setElements((prev) => [...prev, newEl]);
        setSelectedId(newEl.id);
        setStatus("Ready");
      })
      .catch(() => {
        setStatus("Ready");
      });
  }, [productOptions, stageDimensions, elements.length]);

  const updateElement = useCallback((id, updates) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? { ...el, ...updates } : el))
    );
  }, []);

  const applyFont = useCallback(
    (fontName) => {
      if (!selectedId || !productOptions || !stageDimensions) return;
      const el = elements.find((e) => e.id === selectedId);
      if (!el) return;
      setStatus("Loading font…");
      loadFont(fontName, productOptions)
        .then(() => {
          const zone = getZoneBounds(el.lineIndex, stageDimensions.widthPx, stageDimensions.heightPx);
          const result = applyAutoFit(el.text, fontName, el.sizeKey, productOptions, zone.width);
          const pos = centerInZone(zone, result.widthPx, result.heightPx);
          requestAnimationFrame(() => {
            updateElement(selectedId, {
              fontFamily: fontName,
              sizeKey: result.sizeKey,
              widthPx: result.widthPx,
              heightPx: result.heightPx,
              x: pos.x,
              y: pos.y,
            });
            setStatus("Ready");
          });
        })
        .catch(() => setStatus("Ready"));
    },
    [selectedId, productOptions, stageDimensions, elements, updateElement]
  );

  const applySize = useCallback(
    (sizeKey) => {
      if (!selectedId || !productOptions || !stageDimensions) return;
      const el = elements.find((e) => e.id === selectedId);
      if (!el) return;
      const zone = getZoneBounds(el.lineIndex, stageDimensions.widthPx, stageDimensions.heightPx);
      const result = applyAutoFit(el.text, el.fontFamily, sizeKey, productOptions, zone.width);
      const pos = centerInZone(zone, result.widthPx, result.heightPx);
      updateElement(selectedId, {
        sizeKey: result.sizeKey,
        widthPx: result.widthPx,
        heightPx: result.heightPx,
        x: pos.x,
        y: pos.y,
      });
    },
    [selectedId, productOptions, stageDimensions, elements, updateElement]
  );

  const applyColor = useCallback(
    (color) => {
      if (!selectedId) return;
      updateElement(selectedId, { fill: color });
    },
    [selectedId, updateElement]
  );

  const selectedElement = useMemo(
    () => elements.find((e) => e.id === selectedId),
    [elements, selectedId]
  );

  const tabList = [
    { id: "fonts", label: "Fonts" },
    { id: "sizes", label: "Sizes" },
    { id: "colors", label: "Colors" },
  ];

  if (!stageDimensions) {
    return (
      <div style={{ padding: 20, background: "#1a1a1a", color: "#eee", minHeight: "100vh" }}>
        <p>{status}</p>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#1a1a1a", color: "#eee" }}>
      <div style={{ padding: 10, background: "#252525", borderRadius: 8, margin: 8, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <button
          type="button"
          onClick={addNewLine}
          disabled={elements.length >= MAX_LINES}
          style={{ padding: "8px 14px", background: "#0d6efd", border: "none", color: "#fff", borderRadius: 6, cursor: "pointer" }}
        >
          Add New Line
        </button>
        <span style={{ fontSize: 12, color: "#888" }}>{status}</span>
        <Tabs tabs={tabList} activeTab={activeTab} onSelect={setActiveTab} />
      </div>

      {activeTab === "fonts" && (
        <div style={{ padding: 10, background: "#252525", borderRadius: 8, margin: 0, marginBottom: 8, maxHeight: 180, overflowY: "auto" }}>
          <FontTab productOptions={productOptions} selectedFont={selectedElement?.fontFamily} onSelect={applyFont} />
        </div>
      )}
      {activeTab === "sizes" && (
        <div style={{ padding: 10, background: "#252525", borderRadius: 8, margin: 0, marginBottom: 8, maxHeight: 180, overflowY: "auto" }}>
          <SizeTab selectedSizeKey={selectedElement?.sizeKey} onSelect={applySize} />
        </div>
      )}
      {activeTab === "colors" && (
        <div style={{ padding: 10, background: "#252525", borderRadius: 8, margin: 0, marginBottom: 8, maxHeight: 180, overflowY: "auto" }}>
          <ColorTab onSelect={applyColor} />
        </div>
      )}

      <div style={{ display: "flex", flex: 1, minHeight: 0, overflow: "auto", padding: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", marginRight: 0 }}>
          <RulerTop widthPx={stageDimensions.widthPx} />
          <div style={{ display: "flex" }}>
            <div style={{ position: "relative", background: "#000", borderRadius: 0 }}>
              <CanvasStage
                stageWidthPx={stageDimensions.widthPx}
                stageHeightPx={stageDimensions.heightPx}
                elements={elements}
                selectedId={selectedId}
                productOptions={productOptions}
                onSelect={setSelectedId}
                onUpdateElement={updateElement}
                onDeleteElement={(id) => {
                  setElements((prev) => prev.filter((el) => el.id !== id));
                  setSelectedId(null);
                }}
              />
            </div>
            <RulerRight heightPx={stageDimensions.heightPx} />
          </div>
        </div>
      </div>
    </div>
  );
}
