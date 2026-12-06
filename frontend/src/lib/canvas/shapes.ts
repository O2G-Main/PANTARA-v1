import type { CanvasKind, CanvasElement, Point } from "./model";
export const SHAPES = [
 {kind:"rectangle",label:"Kotak",group:"Bentuk"},{kind:"rounded",label:"Kotak membulat",group:"Bentuk"},{kind:"ellipse",label:"Lingkaran",group:"Bentuk"},{kind:"diamond",label:"Belah ketupat",group:"Bentuk"},{kind:"triangle",label:"Segitiga",group:"Bentuk"},{kind:"pentagon",label:"Segi lima",group:"Bentuk"},{kind:"hexagon",label:"Segi enam",group:"Bentuk"},{kind:"star",label:"Bintang",group:"Bentuk"},{kind:"parallelogram",label:"Jajar genjang",group:"Bentuk"},{kind:"cylinder",label:"Silinder",group:"Bentuk"},{kind:"note",label:"Catatan",group:"Bentuk"},
 {kind:"line",label:"Garis",group:"Garis & panah"},{kind:"arrow",label:"Panah",group:"Garis & panah"},{kind:"double-arrow",label:"Panah dua arah",group:"Garis & panah"},{kind:"elbow-arrow",label:"Panah siku",group:"Garis & panah"},{kind:"curve-arrow",label:"Panah melengkung",group:"Garis & panah"},
] as const;
export type ShapeKind=typeof SHAPES[number]["kind"];
export const isShape=(kind:string):kind is ShapeKind=>SHAPES.some(s=>s.kind===kind);
export const isConnector=(kind:string)=>["line","arrow","double-arrow","elbow-arrow","curve-arrow"].includes(kind);
export const textShape=(kind:string)=>kind==="text" || isShape(kind)&&!isConnector(kind);
export const CANVAS_FONTS={sans:{label:"Onest",family:"var(--font-onest), sans-serif"},serif:{label:"Georgia",family:"Georgia, serif"},mono:{label:"JetBrains Mono",family:"var(--font-jetbrains), monospace"},handwritten:{label:"Tulisan tangan",family:"'Segoe Print', 'Comic Sans MS', cursive"}} as const;
export type CanvasFont=keyof typeof CANVAS_FONTS;
export function shapePath(kind:CanvasKind,width:number,height:number):string {
 const w=width,h=height;
 if(kind==="diamond")return `M${w/2},2 L${w-2},${h/2} L${w/2},${h-2} L2,${h/2} Z`;
 if(kind==="triangle")return `M${w/2},2 L${w-2},${h-2} L2,${h-2} Z`;
 if(kind==="parallelogram")return `M${w*.2},2 H${w-2} L${w*.8},${h-2} H2 Z`;
 if(kind==="cylinder")return `M2,${h*.17} C2,2 ${w-2},2 ${w-2},${h*.17} V${h*.83} C${w-2},${h-2} 2,${h-2} 2,${h*.83} Z M2,${h*.17} C2,${h*.34} ${w-2},${h*.34} ${w-2},${h*.17}`;
 if(kind==="star")return Array.from({length:10},(_,i)=>{const angle=-Math.PI/2+i*Math.PI/5,r=i%2?.22:.48;return `${i?"L":"M"}${w/2+Math.cos(angle)*w*r},${h/2+Math.sin(angle)*h*r}`;}).join(" ")+" Z";
 const sides=kind==="pentagon"?5:6;
 return Array.from({length:sides},(_,i)=>{const angle=-Math.PI/2+i*2*Math.PI/sides;return `${i?"L":"M"}${w/2+Math.cos(angle)*(w/2-2)},${h/2+Math.sin(angle)*(h/2-2)}`;}).join(" ")+" Z";
}
export function connectorPath(kind:string,a:Point,b:Point):string {
 if(kind==="elbow-arrow")return `M${a.x},${a.y} H${(a.x+b.x)/2} V${b.y} H${b.x}`;
 if(kind==="curve-arrow")return `M${a.x},${a.y} C${(a.x+b.x)/2},${a.y} ${(a.x+b.x)/2},${b.y} ${b.x},${b.y}`;
 return `M${a.x},${a.y} L${b.x},${b.y}`;
}
export function strokePaths(item:CanvasElement):Point[][] {return item.paths ?? (item.points?[item.points]:[]);}
