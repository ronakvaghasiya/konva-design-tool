import { useDispatch } from "react-redux";
import { addText, addEmoji, undo, redo } from "../store/canvasSlice";

export default function Toolbar() {
  const dispatch = useDispatch();

  return (
    <div style={{ padding: 10, background: "#111", color: "#fff" }}>
      <button onClick={() => dispatch(addText())}>Add Text</button>
      <button onClick={() => dispatch(addEmoji())}>Add Emoji</button>
      <button onClick={() => dispatch(undo())}>Undo</button>
      <button onClick={() => dispatch(redo())}>Redo</button>
      <a href="/neon-sample.html" target="_blank" rel="noopener noreferrer" style={{ color: "#7df", marginLeft: 12 }}>Open Neon Sample (Fabric)</a>
    </div>
  );
}
