"use client";
import { useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { boxBetween, worldPoint, zoomAround, mergeStrokePaths, resizeElement } from "@/lib/canvas/geometry";
import { isShape, isConnector, strokePaths, type ShapeKind } from "@/lib/canvas/shapes";
import { removeElements, type Camera, type CanvasElement, type CanvasKind, type Point } from "@/lib/canvas/model";
export type CanvasTool = "select"|"hand"|"pen"|"eraser"|"text"|ShapeKind;
export function newElement(kind:CanvasKind,point:Point,color:string,fill:string,lineWidth:number):CanvasElement {return {id:crypto.randomUUID(),kind,x:point.x,y:point.y,width:180,height:110,rotation:0,color,fill,lineWidth};}
type Gesture={kind:"pan"|"pinch"|"draw"|"move"|"resize"|"rotate"|"erase"|"marquee";start:Point;screen:Point;camera:Camera;elements:CanvasElement[];ids:string[];element?:CanvasElement;points?:Point[];paths?:Point[][];fromId?:string};
export function useCanvasGestures({viewport,elements,selected,setSelected,tool,setTool,cameraRef,setCamera,onChange,color,fill,lineWidth,editable,textStyle,onText,onMessage}: {
 viewport:RefObject<HTMLDivElement|null>;elements:CanvasElement[];selected:string[];setSelected:(ids:string[])=>void;tool:CanvasTool;setTool:(tool:CanvasTool)=>void;cameraRef:RefObject<Camera>;setCamera:(camera:Camera)=>void;onChange:(elements:CanvasElement[])=>void;color:string;fill:string;lineWidth:number;editable:boolean;textStyle:Pick<CanvasElement,"fontFamily"|"fontSize"|"fontWeight"|"italic"|"textAlign">;onText:(id:string)=>void;onMessage:(text:string)=>void;
}) {
 const [draft,setDraft]=useState<CanvasElement[]|null>(null),[marquee,setMarquee]=useState<ReturnType<typeof boxBetween>|null>(null);
 const penGroup=useRef<string|null>(null);
 const gesture=useRef<Gesture|null>(null),pointers=useRef(new Map<number,Point>()),space=useRef(false);
 const local=(e:{clientX:number;clientY:number}):Point=>{const box=viewport.current!.getBoundingClientRect();return{x:e.clientX-box.left,y:e.clientY-box.top};};
 function down(e:ReactPointerEvent<HTMLDivElement>) {
  if((e.target as Element).closest('[data-canvas-ui],button,input,textarea,select,a') || (e.button!==0 && e.button!==1))return;
  e.preventDefault();
  const screen=local(e),point=worldPoint(screen,cameraRef.current);pointers.current.set(e.pointerId,screen);e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus({preventScroll:true});
  if(pointers.current.size>1){setDraft(null);setMarquee(null);gesture.current={kind:"pinch",start:point,screen,camera:cameraRef.current,elements,ids:[]};return;}
  const hit=(e.target as Element).closest<HTMLElement>('[data-canvas-item]')?.dataset.canvasItem;
  const element=elements.find(item=>item.id===hit),handle=(e.target as HTMLElement).dataset.canvasHandle;
  const base={start:point,screen,camera:cameraRef.current,elements,ids:selected};
  if(tool==="hand" || e.button===1 || space.current || !editable && !element){gesture.current={...base,kind:"pan"};return;}
  if(!editable){if(element)setSelected([element.id]);return;}
  if(handle && element){gesture.current={...base,kind:handle==="rotate"?"rotate":"resize",element};return;}
  if(tool==="eraser"){gesture.current={...base,kind:"erase",ids:hit?[hit]:[]};setDraft(removeElements(elements,new Set(hit?[hit]:[])));return;}
  if(tool==="text") {const item={...newElement("text",point,color,"transparent",lineWidth),...textStyle,text:"",width:260,height:Math.max(40,(textStyle.fontSize ?? 22)*1.5+12)};onChange([...elements,item]);setSelected([item.id]);setTool("select");onText(item.id);return;}
  if(tool==="pen" || isShape(tool)) {
   const candidate=tool==="pen"?elements.find(item=>item.id===penGroup.current&&item.kind==="stroke"&&item.rotation===0&&item.color===color&&item.lineWidth===lineWidth):undefined;
   const margin=36/cameraRef.current.scale;
   const previous=candidate&&point.x>=candidate.x-margin&&point.x<=candidate.x+candidate.width+margin&&point.y>=candidate.y-margin&&point.y<=candidate.y+candidate.height+margin?candidate:undefined;
   const item=previous ?? {...newElement(tool==="pen"?"stroke":tool as CanvasKind,point,color,tool==="note"?"#fff1b8":tool==="pen"||isConnector(tool)?"transparent":fill,lineWidth),...textStyle};
   const paths=previous?strokePaths(previous).map(path=>path.map(p=>({x:p.x+previous.x,y:p.y+previous.y}))):[];
   const source=previous?elements.filter(e=>e.id!==previous.id):elements;
   gesture.current={...base,elements:source,kind:"draw",element:item,points:[point],paths,fromId:isConnector(tool)?hit:undefined};
   setDraft([...source,tool==="pen"?mergeStrokePaths([...paths,[point]],item):{...item,x:point.x,y:point.y,width:1,height:1,points:[{x:0,y:0}]}]);return;
  }
  penGroup.current=null;
  if(element){
   const ids=e.shiftKey ? selected.includes(element.id)?selected.filter(id=>id!==element.id):[...selected,element.id] : selected.includes(element.id)?selected:[element.id];
   setSelected(ids);gesture.current={...base,kind:"move",ids};
  } else {if(!e.shiftKey)setSelected([]);gesture.current={...base,kind:"marquee",ids:e.shiftKey?selected:[]};}
 }
 function move(e:ReactPointerEvent<HTMLDivElement>) {
  if(!pointers.current.has(e.pointerId))return;
  const next=local(e),previous=pointers.current.get(e.pointerId)!;
  if(pointers.current.size>1){
   const other=[...pointers.current].find(([id])=>id!==e.pointerId)![1];
   const before=Math.hypot(previous.x-other.x,previous.y-other.y),after=Math.hypot(next.x-other.x,next.y-other.y);
   const oldMid={x:(previous.x+other.x)/2,y:(previous.y+other.y)/2},newMid={x:(next.x+other.x)/2,y:(next.y+other.y)/2};
   const zoomed=zoomAround(cameraRef.current,cameraRef.current.scale*(before?after/before:1),oldMid);
   setCamera({...zoomed,x:zoomed.x+newMid.x-oldMid.x,y:zoomed.y+newMid.y-oldMid.y});pointers.current.set(e.pointerId,next);return;
  }
  pointers.current.set(e.pointerId,next);const g=gesture.current;if(!g)return;
  if(g.kind==="pan"){setCamera({...g.camera,x:g.camera.x+next.x-g.screen.x,y:g.camera.y+next.y-g.screen.y});return;}
  const point=worldPoint(next,cameraRef.current),dx=point.x-g.start.x,dy=point.y-g.start.y;
  if(g.kind==="marquee"){setMarquee(boxBetween(g.start,point));return;}
  if(g.kind==="erase"){
   const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-canvas-item]')?.dataset.canvasItem;
   if(hit && !g.ids.includes(hit))g.ids.push(hit);setDraft(removeElements(g.elements,new Set(g.ids)));return;
  }
  if(g.kind==="move"){setDraft(g.elements.map(item=>g.ids.includes(item.id) ? {...item,x:item.x+dx,y:item.y+dy}:item));return;}
  if(g.kind==="draw" && g.element){
   if(g.element.kind==="stroke"){
    const last=g.points![g.points!.length-1];if(Math.hypot(last.x-point.x,last.y-point.y)>.8/cameraRef.current.scale && g.points!.length<8000)g.points!.push(point);
    setDraft([...g.elements,mergeStrokePaths([...(g.paths ?? []),g.points!],g.element)]);
   } else {
    const box=boxBetween(g.start,point);setDraft([...g.elements,{...g.element,...box,points:[{x:g.start.x-box.x,y:g.start.y-box.y},{x:point.x-box.x,y:point.y-box.y}],fromId:g.fromId}]);
   }return;
  }
  if(!g.element)return;
  let changed=g.element;
  if(g.kind==="resize"){
   const angle=g.element.rotation*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
   const width=Math.max(32,Math.min(6000,g.element.width+dx*c+dy*s)),height=Math.max(32,Math.min(6000,g.element.height-dx*s+dy*c));
   const oldCenter={x:g.element.x+g.element.width/2,y:g.element.y+g.element.height/2};
   const anchor={x:oldCenter.x-c*g.element.width/2+s*g.element.height/2,y:oldCenter.y-s*g.element.width/2-c*g.element.height/2};
   changed={...resizeElement(g.element,width,height),x:anchor.x+c*width/2-s*height/2-width/2,y:anchor.y+s*width/2+c*height/2-height/2};
  } else if(g.kind==="rotate"){
   const center={x:g.element.x+g.element.width/2,y:g.element.y+g.element.height/2};const angle=(Math.atan2(point.y-center.y,point.x-center.x)-Math.atan2(g.start.y-center.y,g.start.x-center.x))*180/Math.PI;
   changed={...g.element,rotation:((g.element.rotation+angle+540)%360)-180};
  }
  setDraft(g.elements.map(item=>item.id===changed.id?changed:item));
 }
 function end(e:ReactPointerEvent<HTMLDivElement>) {
  pointers.current.delete(e.pointerId);
  if(pointers.current.size){const screen=[...pointers.current.values()][0];gesture.current={kind:"pan",screen,start:worldPoint(screen,cameraRef.current),camera:cameraRef.current,elements,ids:[]};return;}
  const g=gesture.current;gesture.current=null;
  if(e.type==="pointercancel"){setDraft(null);setMarquee(null);return;}
  if(g?.kind==="marquee" && marquee){const ids=g.elements.filter(item=>item.x>=marquee.x && item.y>=marquee.y && item.x+item.width<=marquee.x+marquee.width && item.y+item.height<=marquee.y+marquee.height).map(item=>item.id);setSelected([...new Set([...g.ids,...ids])]);}
  if(draft && g && !["pan","pinch","marquee"].includes(g.kind)){
   let next=draft;
   if(g.kind==="draw"){
    next=draft.map(item=>{
     if(item.id!==g.element?.id)return item;
     if(isConnector(item.kind)){const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-canvas-item]')?.dataset.canvasItem;return item.width<3 && item.height<3 ? {...item,width:160,height:1,points:[{x:0,y:0},{x:160,y:0}],toId:undefined} : {...item,toId:hit!==g.fromId && hit!==item.id?hit:undefined};}
     return item.width<3 && item.height<3 && item.kind!=="stroke" ? {...item,width:180,height:110}:item;
    });setSelected([g.element!.id]);if(g.element?.kind==="stroke")penGroup.current=g.element.id;else setTool("select");
   }
   onChange(next);onMessage(g.kind==="erase"?"Objek dihapus.":g.kind==="draw"?"Objek ditambahkan.":"Objek diperbarui.");
  }
  setDraft(null);setMarquee(null);
 }
 return {draft,marquee,space,handlers:{onPointerDown:down,onPointerMove:move,onPointerUp:end,onPointerCancel:end},cancel:()=>{gesture.current=null;pointers.current.clear();setDraft(null);setMarquee(null);}};
}
