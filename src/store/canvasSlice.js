import { createSlice } from "@reduxjs/toolkit";
import { v4 as uuid } from "uuid";

const initialState = {
  elements: [],
  selectedId: null,
  history: [],
  future: [],
};

const pushHistory = (state) => {
  state.history.push(JSON.stringify(state.elements));
  if (state.history.length > 50) state.history.shift();
  state.future = [];
};

const canvasSlice = createSlice({
  name: "canvas",
  initialState,
  reducers: {
    addText: (state) => {
      pushHistory(state);
      state.elements.push({
        id: uuid(),
        x: 300,
        y: 250,
        text: "Neon Text",
        fontSize: 60,
        fill: "#ff00ff",
        glow: 30,
      });
    },
    addEmoji: (state) => {
      pushHistory(state);
      state.elements.push({
        id: uuid(),
        x: 350,
        y: 300,
        text: "🔥",
        fontSize: 80,
        fill: "#ff0000",
        glow: 30,
      });
    },
    updateElement: (state, action) => {
      pushHistory(state);
      const { id, updates } = action.payload;
      const el = state.elements.find(e => e.id === id);
      if (el) Object.assign(el, updates);
    },
    deleteElement: (state, action) => {
      pushHistory(state);
      state.elements = state.elements.filter(e => e.id !== action.payload);
      state.selectedId = null;
    },
    selectElement: (state, action) => {
      state.selectedId = action.payload;
    },
    undo: (state) => {
      if (state.history.length === 0) return;
      state.future.push(JSON.stringify(state.elements));
      state.elements = JSON.parse(state.history.pop());
    },
    redo: (state) => {
      if (state.future.length === 0) return;
      state.history.push(JSON.stringify(state.elements));
      state.elements = JSON.parse(state.future.pop());
    }
  },
});

export const {
  addText,
  addEmoji,
  updateElement,
  deleteElement,
  selectElement,
  undo,
  redo
} = canvasSlice.actions;

export default canvasSlice.reducer;
