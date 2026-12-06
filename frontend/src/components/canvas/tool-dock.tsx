"use client";
// Adapted from Dock by David Haz / React Bits, MIT + Commons Clause.
// Cosine proximity and damped spring integration; full license in THIRD-PARTY-NOTICES.md.
import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./tool-dock.module.css";
export interface DockItem { id:string; icon:ReactNode; label:string; shortcut?:string; active?:boolean; disabled?:boolean; expanded?:boolean; controls?:string; onClick:(anchor:HTMLButtonElement)=>void }
export function ToolDock({items}:{items:DockItem[]}) {
 const buttons=useRef<(HTMLButtonElement|null)[]>([]),targets=useRef<number[]>([]),motion=useRef<{size:number;velocity:number}[]>([]),frame=useRef(0),lastTime=useRef(0),reduced=useRef(false);
 const [focus,setFocus]=useState(0);
 useEffect(()=>{const media=matchMedia("(prefers-reduced-motion: reduce)");const change=()=>{reduced.current=media.matches;};change();media.addEventListener("change",change);return()=>{cancelAnimationFrame(frame.current);media.removeEventListener("change",change);};},[]);
 function animate(time:number){
  const dt=lastTime.current?Math.min(.032,(time-lastTime.current)/1000):.016;lastTime.current=time;let moving=false;
  buttons.current.forEach((button,index)=>{
   if(!button)return;const state=motion.current[index] ?? (motion.current[index]={size:1,velocity:0}),target=reduced.current?1:targets.current[index] ?? 1;
   if(reduced.current){state.size=target;state.velocity=0;}else{const h=dt/4;for(let i=0;i<4;i++){state.velocity=(state.velocity+h*220*(target-state.size))/(1+h*26+h*h*220);state.size+=state.velocity*h;}}
   if(Math.abs(target-state.size)<.0002&&Math.abs(state.velocity)<.0002){state.size=target;state.velocity=0;}else moving=true;
   const icon=button.firstElementChild as HTMLElement|null;if(icon)icon.style.transform=`scale(${state.size})`;
  });
  frame.current=moving?requestAnimationFrame(animate):0;if(!moving)lastTime.current=0;
 }
 function magnify(x:number|null){targets.current=buttons.current.map(button=>{if(!button||x===null)return 1;const box=button.getBoundingClientRect(),reach=Math.abs(x-(box.left+box.width/2))/100;return 1+.14*(reach<1?Math.cos(reach*Math.PI/2)**2:0);});if(!frame.current)frame.current=requestAnimationFrame(animate);}
 return <div className={styles.dock} role="toolbar" aria-label="Alat kanvas" onPointerMove={e=>{if(e.pointerType==="mouse")magnify(e.clientX);}} onPointerLeave={()=>magnify(null)} onKeyDown={e=>{
  const allowed=items.map((item,index)=>!item.disabled?index:-1).filter(i=>i>=0),current=allowed.indexOf(focus);
  const next=e.key==="Home"?allowed[0]:e.key==="End"?allowed[allowed.length-1]:e.key==="ArrowRight"?allowed[(current+1)%allowed.length]:e.key==="ArrowLeft"?allowed[(current-1+allowed.length)%allowed.length]:undefined;
  if(next!==undefined){e.preventDefault();setFocus(next);buttons.current[next]?.focus();buttons.current[next]?.scrollIntoView({block:"nearest",inline:"nearest"});}
 }}>{items.map((item,index)=><button data-canvas-tool={item.id} key={item.id} ref={node=>{buttons.current[index]=node;}} type="button" tabIndex={focus===index?0:-1} aria-pressed={item.active} aria-label={item.label} aria-keyshortcuts={item.shortcut} aria-disabled={item.disabled||undefined} aria-haspopup={item.controls?"dialog":undefined} aria-controls={item.controls} aria-expanded={item.controls?item.expanded:undefined} title={item.shortcut?`${item.label} (${item.shortcut})`:item.label} onFocus={e=>{setFocus(index);const box=e.currentTarget.getBoundingClientRect();magnify(box.left+box.width/2);}} onBlur={()=>magnify(null)} onClick={e=>{if(!item.disabled)item.onClick(e.currentTarget);}}><span className={styles.icon}>{item.icon}</span><span>{item.label}</span></button>)}</div>;
}
