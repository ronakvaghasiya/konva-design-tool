import React, { useMemo } from "react";
import { SCALE_FACTOR, pxToInches } from "../utils/measurement.js";

const RULER_SIZE = 28;

export function RulerTop({ widthPx }) {
  const widthInches = pxToInches(widthPx);
  const ticks = useMemo(() => {
    const list = [];
    for (let i = 0; i <= Math.ceil(widthInches); i++) {
      list.push(i);
    }
    return list;
  }, [widthInches]);

  return (
    <div
      style={{
        width: widthPx,
        height: RULER_SIZE,
        background: "#252525",
        borderRadius: "8px 8px 0 0",
        position: "relative",
        flexShrink: 0,
      }}
    >
      <svg width={widthPx} height={RULER_SIZE} style={{ display: "block" }}>
        {ticks.map((inch) => {
          const x = inch * SCALE_FACTOR;
          return (
            <g key={`t-${inch}`}>
              <line x1={x} y1={0} x2={x} y2={RULER_SIZE} stroke="#666" strokeWidth={1} />
              <text x={x + 2} y={16} fill="#999" fontSize={10} fontFamily="system-ui">
                {inch}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function RulerRight({ heightPx }) {
  const heightInches = pxToInches(heightPx);
  const ticks = useMemo(() => {
    const list = [];
    for (let i = 0; i <= Math.ceil(heightInches); i++) {
      list.push(i);
    }
    return list;
  }, [heightInches]);

  return (
    <div
      style={{
        width: RULER_SIZE,
        height: heightPx,
        background: "#252525",
        borderRadius: "0 8px 8px 0",
        flexShrink: 0,
      }}
    >
      <svg width={RULER_SIZE} height={heightPx} style={{ display: "block" }}>
        {ticks.map((inch) => {
          const y = inch * SCALE_FACTOR;
          return (
            <g key={`r-${inch}`}>
              <line x1={0} y1={y} x2={RULER_SIZE} y2={y} stroke="#666" strokeWidth={1} />
              <text x={4} y={y + 10} fill="#999" fontSize={10} fontFamily="system-ui">
                {inch}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
