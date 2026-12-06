"use client";
import { useEffect, useRef } from "react";
import { GripHorizontal, Table2 } from "lucide-react";
import { TABLE_CELL_LIMIT, TABLE_MAX_COLUMNS, TABLE_MAX_ROWS, type CanvasElement } from "@/lib/canvas/model";
import styles from "./project-canvas.module.css";
export function CanvasTable({item,editable,editing,onSelect,onChange,onEnd}:{item:CanvasElement;editable:boolean;editing:boolean;onSelect:()=>void;onChange:(row:number,column:number,text:string)=>void;onEnd:()=>void}) {
 const first=useRef<HTMLTextAreaElement>(null),cells=item.cells ?? [];
 useEffect(()=>{if(editing){first.current?.focus({preventScroll:true});first.current?.select();}},[editing]);
 const cell=(value:string,row:number,column:number)=><textarea ref={row===0&&column===0?first:undefined} aria-label={`Sel baris ${row+1}, kolom ${column+1}`} rows={1} maxLength={TABLE_CELL_LIMIT} readOnly={!editable} value={value} onFocus={onSelect} onBlur={onEnd} onChange={e=>onChange(row,column,e.target.value)} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();e.stopPropagation();e.currentTarget.closest<HTMLElement>("[data-canvas-item]")?.focus();}}}/>;
 return <><div className={styles.tableHandle}><span><Table2 size={14}/>Tabel</span><GripHorizontal size={16} aria-hidden="true"/></div><div data-canvas-ui className={styles.tableBody} tabIndex={0} role="region" aria-label="Isi tabel kanvas"><table aria-label="Tabel di kanvas" style={{minWidth:(cells[0]?.length ?? 1)*100}}><thead><tr>{cells[0]?.map((value,column)=><th scope="col" key={column}>{cell(value,0,column)}</th>)}</tr></thead><tbody>{cells.slice(1).map((row,r)=><tr key={r}>{row.map((value,c)=><td key={c}>{cell(value,r+1,c)}</td>)}</tr>)}</tbody></table></div></>;
}
export function CanvasTableControls({item,onResize}:{item:CanvasElement;onResize:(rows:number,columns:number)=>void}) {
 const rows=item.cells?.length ?? 1,columns=item.cells?.[0]?.length ?? 1;
 return <div className={styles.tableControls} role="group" aria-label="Pengaturan tabel"><span>{rows} baris × {columns} kolom</span><button type="button" disabled={rows>=TABLE_MAX_ROWS} onClick={()=>onResize(rows+1,columns)}>+ Baris</button><button type="button" disabled={columns>=TABLE_MAX_COLUMNS} onClick={()=>onResize(rows,columns+1)}>+ Kolom</button><button type="button" disabled={rows<=1} onClick={()=>onResize(rows-1,columns)}>Hapus baris terakhir</button><button type="button" disabled={columns<=1} onClick={()=>onResize(rows,columns-1)}>Hapus kolom terakhir</button></div>;
}
