import { describe, expect, it } from "vitest";
import { zoomAround, worldPoint, fitElements, connectorPoints, strokeElement, mergeStrokePaths, resizeElement } from "./geometry";
import { emptyCanvas, parseCanvas, removeElements, validateElements, type CanvasElement } from "./model";
import { recordChange, redoCanvas, undoCanvas } from "./history";
import { SHAPES, connectorPath, shapePath } from "./shapes";
import { canvasAccess } from "./permissions";
import { tableCells, resizeTable, updateTableCell } from "./tables";
import { MEMBERS, TASKS } from "../demo/seed";
import type { Account } from "../session";
const element:CanvasElement={id:"one",kind:"rectangle",x:100,y:80,width:180,height:100,rotation:0,color:"#244b48",fill:"transparent",lineWidth:3};
const manager:Account={email:"m@test.id",name:"M",initials:"M",title:"Manager",role:"manager",home:"/dashboard"};
const project={id:"p",name:"Project",client:"",dueDate:"",division:"Teknis"};
const scopes=[{division:"Teknis",managerEmail:manager.email}];
describe("editable canvas tables",()=>{
 it("preserves existing cells when dimensions grow and restores removed data with undo",()=>{
  const original={...element,kind:"table" as const,cells:tableCells()};
  const edited=updateTableCell(original,1,1,"<script>plain text</script>");
  expect(original.cells[1][1]).toBe("");expect(edited.cells?.[1][1]).toBe("<script>plain text</script>");
  const expanded=resizeTable(edited,4,4);expect(expanded.cells?.[1][1]).toBe("<script>plain text</script>");expect(expanded.cells?.[0][3]).toBe("Kolom 4");
  const history=recordChange({past:[],present:[edited],future:[]},[resizeTable(edited,1,1)]);expect(undoCanvas(history).present[0].cells).toEqual(edited.cells);
  expect(validateElements([expanded])).toHaveLength(1);expect(resizeTable(edited,21,9)).toBe(edited);
 });
 it("rejects empty, ragged, excessive and non-text table payloads while old documents still load",()=>{
  for(const cells of [[],[[]],[["A"],["B","C"]],[[1]],[["x".repeat(501)]],Array.from({length:21},()=>[""]),[Array(9).fill("")]])expect(()=>validateElements([{...element,kind:"table",cells}])).toThrow();
  expect(()=>validateElements([{...element,kind:"table"}])).toThrow();expect(()=>validateElements([{...element,cells:[[""]]}])).toThrow();
  expect(parseCanvas({...emptyCanvas("p"),elements:[element]},"p").elements).toEqual([element]);
 });
});
describe("canvas geometry and object integrity",()=>{
 it("keeps the pointer anchored while zooming after pan",()=>{const camera={x:-120,y:80,scale:.5},pointer={x:400,y:240};expect(worldPoint(pointer,zoomAround(camera,2,pointer))).toEqual(worldPoint(pointer,camera));expect(zoomAround(camera,100,pointer).scale).toBe(4);});
 it("fits rotated objects without clipping their bounds",()=>{const camera=fitElements([{...element,rotation:90}],800,600);const center={x:(element.x+90)*camera.scale+camera.x,y:(element.y+50)*camera.scale+camera.y};expect(center).toEqual({x:400,y:300});expect(camera.scale).toBeLessThanOrEqual(1);});
 it("updates connector anchors when the linked shape moves and detaches deleted endpoints",()=>{const arrow={...element,id:"arrow",kind:"arrow" as const,fromId:"one",points:[{x:0,y:0},{x:180,y:100}]};expect(connectorPoints(arrow,[{...element,x:240},arrow])[0]).toEqual({x:330,y:130});const next=removeElements([element,arrow],new Set(["one"]));expect(next).toHaveLength(1);expect(next[0].fromId).toBeUndefined();expect(validateElements(next)).toEqual(next);});
 it("normalizes reverse freehand points into a valid local stroke",()=>{const stroke=strokeElement([{x:200,y:300},{x:100,y:40}],{...element,kind:"stroke"});expect(stroke).toMatchObject({x:100,y:40,width:100,height:260,points:[{x:100,y:260},{x:0,y:0}]});expect(validateElements([stroke])).toHaveLength(1);});
 it("rejects unsafe images, nonfinite positions, duplicate IDs, bad task references and dangling arrows",()=>{
  for(const rows of [[{...element,x:Infinity}],[element,element],[{...element,kind:"image",src:"data:image/svg+xml;base64,AAAA"}],[{...element,kind:"task",taskId:""}],[{...element,kind:"arrow",fromId:"missing",points:[{x:0,y:0}]}]])expect(()=>validateElements(rows)).toThrow();
  expect(()=>parseCanvas({...emptyCanvas("other"),elements:[element]},"p")).toThrow();
 });
 it("undoes and redoes complete gestures without modifying task data",()=>{const task=structuredClone(TASKS[0]),before=structuredClone(task);const h=recordChange({past:[],present:[],future:[]},[{...element,kind:"task",taskId:task.id}]);expect(undoCanvas(h).present).toEqual([]);expect(redoCanvas(undoCanvas(h)).present).toEqual(h.present);expect(task).toEqual(before);});
});
describe("canvas project permissions",()=>{
 it("only grants the Manager their HR-appointed division",()=>{expect(canvasAccess(manager,project,[],MEMBERS,scopes)).toBe("edit");expect(canvasAccess(manager,{...project,division:"Operasional"},[],MEMBERS,scopes)).toBe("none");expect(canvasAccess(manager,project,[],MEMBERS,[])).toBe("none");});
 it("allows project participants including helpers, blocks pending freelance offers, and keeps HR read-only",()=>{const worker={...manager,role:"karyawan" as const,memberId:"bima"},task={...TASKS[0],projectId:"p",proposal:false,assignments:[{memberId:"bima",hours:3}]};expect(canvasAccess(worker,project,[task],MEMBERS)).toBe("edit");expect(canvasAccess({...worker,memberId:"other"},project,[task],MEMBERS)).toBe("none");expect(canvasAccess(worker,project,[{...task,proposal:true}],MEMBERS)).toBe("none");expect(canvasAccess({...worker,memberId:"helper"},project,[{...task,supportAssignments:[{memberId:"helper",hours:2,note:"Help",confirmedAt:"2026-09-29"}]}],MEMBERS)).toBe("edit");expect(canvasAccess({...manager,role:"hr"},project,[],MEMBERS)).toBe("read");});
});

it("keeps pen lifts in one drawing, scales all paths, and preserves legacy strokes",()=>{
 const combined=mergeStrokePaths([[{x:20,y:30},{x:220,y:30}],[{x:200,y:10},{x:220,y:30},{x:200,y:50}]],{...element,kind:"stroke"});
 expect(combined.paths).toHaveLength(2);expect(combined.points).toBeUndefined();expect(combined).toMatchObject({x:20,y:10,width:200,height:40});
 const resized=resizeElement(combined,400,80);expect(resized.paths?.[0][1]).toEqual({x:400,y:40});expect(validateElements([resized])).toHaveLength(1);
 expect(validateElements([{...element,kind:"stroke",points:[{x:0,y:0},{x:100,y:20}]}])).toHaveLength(1);
});
it("accepts the shape palette and safe font variations while rejecting CSS injection",()=>{
 expect(SHAPES).toHaveLength(16);
 for(const shape of SHAPES)expect(validateElements([{...element,kind:shape.kind,points:[{x:0,y:0},{x:100,y:50}],fontFamily:"serif",fontSize:28,fontWeight:700,italic:true,textAlign:"center"}])).toHaveLength(1);
 expect(shapePath("star",100,100)).toContain("Z");expect(connectorPath("elbow-arrow",{x:0,y:0},{x:100,y:80})).toContain("H50 V80");
 expect(()=>validateElements([{...element,fontFamily:"url(https://bad.test)"}])).toThrow();
 expect(()=>validateElements([{...element,kind:"stroke",paths:[[{x:NaN,y:0}]]}])).toThrow();
});
