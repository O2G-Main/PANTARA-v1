import type { CanvasElement } from "./model";
export interface CanvasHistory { past: CanvasElement[][]; present: CanvasElement[]; future: CanvasElement[][] }
export function recordChange(history: CanvasHistory,elements: CanvasElement[]): CanvasHistory {return {past:[...history.past,history.present].slice(-40),present:elements,future:[]};}
export function undoCanvas(history: CanvasHistory): CanvasHistory { if(!history.past.length)return history;return {past:history.past.slice(0,-1),present:history.past[history.past.length-1],future:[history.present,...history.future]}; }
export function redoCanvas(history: CanvasHistory): CanvasHistory { if(!history.future.length)return history;return {past:[...history.past,history.present],present:history.future[0],future:history.future.slice(1)}; }
