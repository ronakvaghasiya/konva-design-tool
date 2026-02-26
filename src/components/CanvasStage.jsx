import React, { useRef, useEffect, useCallback } from "react";
import { Stage, Layer, Text, Transformer } from "react-konva";
import { createDragBoundFunc, MAX_LINES } from "../utils/zoneLogic.js";
import { LineZoneManager } from "./LineZoneManager.jsx";

export function CanvasStage({
  stageWidthPx,
  stageHeightPx,
  elements,
  selectedId,
  productOptions,
  onSelect,
  onUpdateElement,
  onDeleteElement,
}) {
  const stageRef = useRef(null);
  const trRef = useRef(null);

  useEffect(() => {
    if (!selectedId || !trRef.current || !stageRef.current) return;
    const node = stageRef.current.findOne(`#${selectedId}`);
    if (node) {
      trRef.current.nodes([node]);
      trRef.current.getLayer().batchDraw();
    } else {
      trRef.current.nodes([]);
    }
  }, [selectedId, elements]);

  useEffect(() => {
    if (!stageRef.current) return;
    const layer = stageRef.current.getLayer();
    if (!layer) return;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        layer.batchDraw();
      });
    });
    return () => cancelAnimationFrame(id);
  }, [elements]);

  const handleDragEnd = useCallback(
    (el, e) => {
      const node = e.target;
      onUpdateElement(el.id, { x: node.x(), y: node.y() });
    },
    [onUpdateElement]
  );

  return (
    <Stage
      width={stageWidthPx}
      height={stageHeightPx}
      ref={stageRef}
      style={{ background: "#0a0a0a", borderRadius: 0 }}
      onMouseDown={(e) => {
        if (e.target === e.target.getStage()) {
          onSelect(null);
        }
      }}
    >
      <Layer>
        <LineZoneManager
          stageWidthPx={stageWidthPx}
          stageHeightPx={stageHeightPx}
          lineCount={MAX_LINES}
        />
        {elements.map((el) => {
          const dragBound = createDragBoundFunc(el.lineIndex, stageWidthPx, stageHeightPx);
          return (
            <Text
              key={`${el.id}-${el.fontFamily}`}
              id={el.id}
              x={el.x}
              y={el.y}
              width={el.widthPx}
              height={el.heightPx}
              text={el.text}
              fontFamily={el.fontFamily}
              fontSize={el.heightPx}
              fill={el.fill}
              listening={true}
              draggable
              hitStrokeWidth={0}
              shadowColor={el.fill}
              shadowBlur={20}
              shadowOpacity={0.8}
              stroke={el.fill}
              strokeWidth={0.5}
              wrap="none"
              ellipsis={false}
              onClick={() => onSelect(el.id)}
              onTap={() => onSelect(el.id)}
              onDblClick={() => onDeleteElement(el.id)}
              onDblTap={() => onDeleteElement(el.id)}
              onDragEnd={(e) => handleDragEnd(el, e)}
              dragBoundFunc={dragBound}
            />
          );
        })}
        <Transformer
          ref={trRef}
          resizeEnabled={false}
          rotateEnabled={false}
          boundBoxFunc={(oldBox, newBox) => {
            const el = elements.find((e) => e.id === selectedId);
            if (!el) return newBox;
            const zoneH = stageHeightPx / MAX_LINES;
            const yMin = el.lineIndex * zoneH;
            const yMax = (el.lineIndex + 1) * zoneH;
            let box = { ...newBox };
            if (box.y < yMin) box.y = yMin;
            if (box.y + box.height > yMax) box.height = yMax - box.y;
            if (box.x < 0) box.x = 0;
            if (box.x + box.width > stageWidthPx) box.width = stageWidthPx - box.x;
            return box;
          }}
        />
      </Layer>
    </Stage>
  );
}
