import React from "react";
import { Line } from "react-konva";
import { getZoneBounds } from "../utils/zoneLogic.js";

export function LineZoneManager({ stageWidthPx, stageHeightPx, lineCount }) {
  const lines = [];
  for (let i = 1; i < (lineCount || 5); i++) {
    const zone = getZoneBounds(i, stageWidthPx, stageHeightPx);
    lines.push(
      <Line
        key={i}
        points={[0, zone.y, stageWidthPx, zone.y]}
        stroke="#333"
        strokeWidth={1}
        listening={false}
        dash={[4, 4]}
      />
    );
  }
  return <>{lines}</>;
}
