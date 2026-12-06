"use client";
import { SHAPES, connectorPath, isConnector, shapePath, type ShapeKind } from "@/lib/canvas/shapes";
import type { RefObject } from "react";
import styles from "./project-canvas.module.css";
export function ShapeIcon({kind}:{kind:ShapeKind}) {
 const color="currentColor";return <svg viewBox="0 0 40 32" width="30" height="26" fill="none" aria-hidden="true">{isConnector(kind)?<><path d={connectorPath(kind,{x:5,y:25},{x:34,y:7})} stroke={color} strokeWidth="2"/>{kind!=="line"&&<path d="M26 7 H34 V15" stroke={color} strokeWidth="2"/>}{kind==="double-arrow"&&<path d="M5 17 V25 H13" stroke={color} strokeWidth="2"/>}</>:kind==="ellipse"?<ellipse cx="20" cy="16" rx="17" ry="13" stroke={color} strokeWidth="2"/>:["rectangle","rounded","note"].includes(kind)?<rect x="3" y="3" width="34" height="26" rx={kind==="rounded"?8:2} stroke={color} strokeWidth="2"/>:<g transform="translate(2 2)"><path d={shapePath(kind,36,28)} stroke={color} strokeWidth="2" strokeLinejoin="round"/></g>}</svg>;
}
export function ShapePalette({id,palette,selected,onSelect,onOpenChange}:{id:string;palette:RefObject<HTMLDivElement|null>;selected:string;onSelect:(kind:ShapeKind)=>void;onOpenChange:(open:boolean)=>void}) {
 return <div id={id} popover="auto" ref={palette} role="dialog" aria-label="Pilih bentuk" data-canvas-ui className={styles.shapePalette} onToggle={e=>onOpenChange((e.nativeEvent as ToggleEvent).newState==="open")}>
  {["Bentuk","Garis & panah"].map(group=><section key={group} aria-label={group}><h3>{group}</h3><div className={styles.shapeGrid}>{SHAPES.filter(shape=>shape.group===group).map(shape=><button type="button" key={shape.kind} aria-label={shape.label} aria-pressed={selected===shape.kind} onClick={()=>{onSelect(shape.kind);palette.current?.hidePopover();}}><ShapeIcon kind={shape.kind}/><span>{shape.label}</span></button>)}</div></section>)}
 </div>;
}
