"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Copy, Trash2 } from "lucide-react";
import { isConnector, textShape } from "@/lib/canvas/shapes";
import type { CanvasElement } from "@/lib/canvas/model";
import type { Task, Member } from "@/lib/demo/types";
import { StatusBadge, Person } from "@/components/app/parts";
import { shortDate } from "@/lib/format";
import styles from "./project-canvas.module.css";
export function TaskTray({tasks,onAdd,editable}:{tasks:Task[];onAdd:(id:string)=>void;editable:boolean}) {
 const [query,setQuery]=useState("");
 const shown=tasks.filter(t=>t.title.toLocaleLowerCase("id-ID").includes(query.toLocaleLowerCase("id-ID")));
 return <><h3>Tugas pekerjaan</h3><p className="small muted">Tarik tugas ke kanvas atau pilih Tambahkan.</p><label className="field"><span className="sr-only">Cari tugas untuk kanvas</span><input className="input" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari tugas"/></label><ul className={styles.taskList}>{shown.map(task=><li key={task.id} draggable={editable} onDragStart={e=>{e.dataTransfer.setData("application/pantara-task",task.id);e.dataTransfer.effectAllowed="copy";}}><strong>{task.title}</strong><StatusBadge status={task.status}/><button type="button" className="button secondary" disabled={!editable} onClick={()=>onAdd(task.id)} aria-label={`Tambahkan tugas ${task.title}`}>Tambahkan</button></li>)}</ul>{!shown.length && <p className="small muted">Tidak ada tugas yang cocok.</p>}</>;
}
export function CanvasInspector({selected,editable,onPatch,onEdit,onMove,onDelete,onDuplicate}:{selected:CanvasElement[];editable:boolean;onPatch:(patch:Partial<CanvasElement>)=>void;onEdit:(id:string)=>void;onMove:(x:number,y:number)=>void;onDelete:()=>void;onDuplicate:()=>void}) {
 const item=selected[0];
 if(!item)return <><h3>Properti objek</h3><p className="small muted">Pilih objek di kanvas untuk mengatur tampilannya.</p></>;
 return <><h3>{selected.length>1?`${selected.length} objek dipilih`:"Properti objek"}</h3>{editable && <>
  {selected.length===1 && textShape(item.kind) && <button type="button" className="button secondary" onClick={()=>onEdit(item.id)}>Edit teks di kanvas</button>}
  {selected.length===1 && item.kind==="image" && <label className="field"><span className="field-label">Keterangan gambar</span><textarea className="input" aria-label="Keterangan gambar" rows={3} maxLength={5000} value={item.text ?? ""} onChange={e=>onPatch({text:e.target.value})}/></label>}
  <div className={styles.propertyGrid}><label className="field"><span className="field-label">Warna garis / teks</span><input type="color" value={item.color} onChange={e=>onPatch({color:e.target.value})}/></label><label className="field"><span className="field-label">Ketebalan</span><select className="select" aria-label="Ketebalan objek" value={item.lineWidth} onChange={e=>onPatch({lineWidth:Number(e.target.value)})}>{[1,2,3,5,8,12,16].map(w=><option key={w} value={w}>{w} px</option>)}</select></label></div>
  {selected.length===1 && textShape(item.kind)&&item.kind!=="text" && <div className={styles.propertyGrid}><label className="field"><span className="field-label">Warna isi</span><input type="color" value={item.fill==="transparent"?"#ffffff":item.fill} onChange={e=>onPatch({fill:e.target.value})}/></label><button className="button secondary" type="button" onClick={()=>onPatch({fill:"transparent"})}>Tanpa isi</button></div>}
  {selected.length===1 && !isConnector(item.kind) && <div className={styles.propertyGrid}>{(["width","height","rotation"] as const).map((key,index)=><label className="field" key={key}><span className="field-label">{["Lebar","Tinggi","Rotasi (°)"][index]}</span><input className="input" type="number" min={key==="rotation"?-360:32} max={key==="rotation"?360:6000} value={Math.round(item[key])} onChange={e=>{const n=Number(e.target.value);if(Number.isFinite(n)&&n>=(key==="rotation"?-360:32)&&n<=(key==="rotation"?360:6000))onPatch({[key]:n});}}/></label>)}</div>}
  <div className={styles.nudge} role="group" aria-label="Geser objek tanpa drag">{[["Kiri",-16,0,ArrowLeft],["Atas",0,-16,ArrowUp],["Bawah",0,16,ArrowDown],["Kanan",16,0,ArrowRight]].map(([label,x,y,Icon])=>{const I=Icon as typeof ArrowLeft;return <button className="icon-button" type="button" key={String(label)} aria-label={`Geser ${label}`} onClick={()=>onMove(x as number,y as number)}><I size={17}/></button>;})}</div>
  <div className={styles.inlineActions}><button type="button" className="button secondary" onClick={onDuplicate}><Copy size={16}/>Duplikat</button><button type="button" className="button secondary destructive" onClick={onDelete}><Trash2 size={16}/>Hapus</button></div>
 </>}{!editable && <p className="small muted">Akses baca.</p>}</>;
}
export function CanvasTaskDetail({task,members,role}:{task:Task|undefined;members:Member[];role:string|undefined}) {
 if(!task)return <p>Tugas tidak tersedia pada akses Anda.</p>;
 return <><h3>{task.title}</h3><StatusBadge status={task.status}/><p>{task.description}</p><strong>Penanggung jawab</strong>{task.assignments.map(a=>{const person=members.find(m=>m.id===a.memberId);return person?<Person member={person} key={a.memberId}/>:null;})}{!task.assignments.length && <p className="small muted">Belum dibagikan</p>}<p className="small muted">Tenggat {shortDate(task.dueDate)} · {task.dueTime ?? "17:00"} WIB</p>{role!=="hr" && <Link className="button secondary" href={`${role==="manager"?"/tugas/":"/saya/tugas/"}${task.id}`}>Buka tugas lengkap</Link>}</>;
}
