import type { Camera, CanvasElement, Point } from "./model";
// Adapted from Infinite Canvas, Yash Bavadiya / xevrion (MIT).
// https://lab.xevrion.dev/r/infinite-canvas.json — see THIRD-PARTY-NOTICES.md.
export function zoomAround(view: Camera, scale: number, anchor: Point): Camera {
  const s=Math.max(.15,Math.min(4,scale));const k=s/view.scale;
  return {scale:s,x:anchor.x-(anchor.x-view.x)*k,y:anchor.y-(anchor.y-view.y)*k};
}
export function worldPoint(point: Point, camera: Camera): Point { return {x:(point.x-camera.x)/camera.scale,y:(point.y-camera.y)/camera.scale}; }
export function boxBetween(a: Point,b: Point) { return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width:Math.max(1,Math.abs(a.x-b.x)),height:Math.max(1,Math.abs(a.y-b.y))}; }
function elementBounds(e: CanvasElement) {
  const angle=e.rotation*Math.PI/180,c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle));
  const width=e.width*c+e.height*s,height=e.width*s+e.height*c;
  return {x:e.x+(e.width-width)/2,y:e.y+(e.height-height)/2,width,height};
}
export function fitElements(elements: CanvasElement[],width: number,height: number): Camera {
  if(!elements.length)return {x:48,y:64,scale:1};
  const boxes=elements.map(elementBounds),x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
  const right=Math.max(...boxes.map(b=>b.x+b.width)),bottom=Math.max(...boxes.map(b=>b.y+b.height));
  const scale=Math.max(.15,Math.min(1,(width-120)/Math.max(1,right-x),(height-120)/Math.max(1,bottom-y)));
  return {scale,x:width/2-(x+right)/2*scale,y:height/2-(y+bottom)/2*scale};
}
export function connectorPoints(e: CanvasElement,elements: CanvasElement[]): [Point,Point] {
  const center=(id: string|undefined,fallback: Point)=>{const target=elements.find(t=>t.id===id);return target ? {x:target.x+target.width/2,y:target.y+target.height/2}:fallback;};
  const points=e.points ?? [{x:0,y:0},{x:e.width,y:e.height}];
  return [center(e.fromId,{x:e.x+points[0].x,y:e.y+points[0].y}),center(e.toId,{x:e.x+points[points.length-1].x,y:e.y+points[points.length-1].y})];
}
export function strokeElement(points: Point[],base: CanvasElement): CanvasElement {
  const min={x:Math.min(...points.map(p=>p.x)),y:Math.min(...points.map(p=>p.y))},max={x:Math.max(...points.map(p=>p.x)),y:Math.max(...points.map(p=>p.y))};
  return {...base,...boxBetween(min,max),points:points.map(p=>({x:p.x-min.x,y:p.y-min.y}))};
}

/** Keep connected freehand marks as one drawing, retaining each pen lift. */
export function mergeStrokePaths(paths: Point[][],base: CanvasElement):CanvasElement {
 const points=paths.flat(),minX=Math.min(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y)),maxX=Math.max(...points.map(p=>p.x)),maxY=Math.max(...points.map(p=>p.y));
 return {...base,x:minX,y:minY,width:Math.max(1,maxX-minX),height:Math.max(1,maxY-minY),points:undefined,paths:paths.map(path=>path.map(p=>({x:p.x-minX,y:p.y-minY})))};
}

export function resizeElement(item:CanvasElement,width:number,height:number):CanvasElement {
 const scale=(point:Point)=>({x:point.x*width/item.width,y:point.y*height/item.height});
 return {...item,width,height,points:item.points?.map(scale),paths:item.paths?.map(path=>path.map(scale))};
}
