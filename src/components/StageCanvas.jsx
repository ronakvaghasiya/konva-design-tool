import { Stage, Layer, Text, Transformer } from "react-konva";
import { useSelector, useDispatch } from "react-redux";
import { updateElement, deleteElement, selectElement } from "../store/canvasSlice";
import { useRef, useEffect } from "react";

export default function StageCanvas() {
  const { elements, selectedId } = useSelector(s => s.canvas);
  const dispatch = useDispatch();
  const stageRef = useRef();
  const trRef = useRef();

  useEffect(() => {
    if (!selectedId) return;
    const node = stageRef.current.findOne(`#${selectedId}`);
    if (node) {
      trRef.current.nodes([node]);
      trRef.current.getLayer().batchDraw();
    }
  }, [selectedId, elements]);

  return (
    <Stage
      width={1200}
      height={600}
      ref={stageRef}
      style={{ background: "#000" }}
      onMouseDown={e => {
        if (e.target === e.target.getStage()) {
          dispatch(selectElement(null));
        }
      }}
    >
      <Layer>
        {elements.map(el => (
          <Text
            key={el.id}
            id={el.id}
            {...el}
            draggable
            shadowColor={el.fill}
            shadowBlur={el.glow}
            shadowOpacity={0.9}
            stroke={el.fill}
            onClick={() => dispatch(selectElement(el.id))}
            onDblClick={() => dispatch(deleteElement(el.id))}
            onDragEnd={e =>
              dispatch(updateElement({
                id: el.id,
                updates: { x: e.target.x(), y: e.target.y() }
              }))
            }
            onTransformEnd={e => {
              const node = e.target;
              const scale = node.scaleX();
              node.scaleX(1);
              node.scaleY(1);
              dispatch(updateElement({
                id: el.id,
                updates: { fontSize: el.fontSize * scale }
              }));
            }}
          />
        ))}
        <Transformer ref={trRef} />
      </Layer>
    </Stage>
  );
}
