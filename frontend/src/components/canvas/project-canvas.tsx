"use client";
import { useCallback, useEffect, useId, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from "react";
import { Bold, Download, Eraser, Hand, HelpCircle, ImagePlus, Italic, Layers, Maximize, Minus, MousePointer2, PanelRight, Pencil, Plus, Redo2, Table2, Type, Undo2, X } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import type { Project, Task, Member } from "@/lib/demo/types";
import { DATA_MODE } from "@/lib/api";
import { Modal } from "@/components/ui";
import { canvasAccess } from "@/lib/canvas/permissions";
import { useCanvasDocument } from "@/lib/canvas/use-document";
import { removeElements, validateElements, type Camera, type CanvasElement, type Point } from "@/lib/canvas/model";
import { recordChange, redoCanvas, undoCanvas, type CanvasHistory } from "@/lib/canvas/history";
import { canvasImage } from "@/lib/canvas/images";
import { fitElements, worldPoint, zoomAround, resizeElement } from "@/lib/canvas/geometry";
import { CANVAS_FONTS, isShape, textShape, type CanvasFont, type ShapeKind } from "@/lib/canvas/shapes";
import { ShapeIcon, ShapePalette } from "./shape-palette";
import { ToolDock, type DockItem } from "./tool-dock";
import { CanvasInspector, CanvasTaskDetail, TaskTray } from "./canvas-inspector";
import { CanvasScene } from "./canvas-scene";
import { CanvasTableControls } from "./canvas-table";
import { tableCells, updateTableCell, resizeTable } from "@/lib/canvas/tables";
import { newElement, useCanvasGestures, type CanvasTool } from "./use-canvas-gestures";
import styles from "./project-canvas.module.css";

export function ProjectCanvas({project}:{project:Project}) {
 const {tasks,members,managementScopes}=useDemo();const account=useSession();
 const access=canvasAccess(account,project,tasks,members,managementScopes);
 const state=useCanvasDocument(account?.organizationId ?? "pantara-demo",project.id,account?.name ?? "",access==="edit",access!=="none");
 if(access==="none")return <p className="card" role="alert">Anda tidak memiliki akses ke kanvas pekerjaan ini.</p>;
 if(state.status==="loading")return <div className={styles.loading} role="status">Membuka kanvas…</div>;
 if(!state.loaded)return <div className="card" role="alert"><p>{state.error}</p><button className="button secondary" onClick={state.reload}>Coba kembali</button></div>;
 return <CanvasEditor key={project.id} project={project} state={state} tasks={tasks.filter(t=>t.projectId===project.id)} members={members} role={account?.role}/>;
}
function CanvasEditor({project,state,tasks,members,role}:{project:Project;state:ReturnType<typeof useCanvasDocument>;tasks:Task[];members:Member[];role:string|undefined}) {
 const viewport=useRef<HTMLDivElement>(null),fileInput=useRef<HTMLInputElement>(null),cameraRef=useRef<Camera>({x:48,y:64,scale:1});
 const initialElements=useRef(state.document.elements);
 const [camera,setCameraState]=useState<Camera>({x:48,y:64,scale:1}),[history,setHistory]=useState<CanvasHistory|null>(null),[selected,setSelected]=useState<string[]>([]);
 const elements=history?.present ?? state.document.elements;
 const liveElements=useRef(state.document.elements);
 const [tool,setTool]=useState<CanvasTool>("select"),[color,setColor]=useState("#244b48"),[fill,setFill]=useState("transparent"),[lineWidth,setLineWidth]=useState(3);
 const [panel,setPanel]=useState<"tasks"|"properties"|"detail"|null>(null),[taskId,setTaskId]=useState(""),[help,setHelp]=useState(false),[reloadConfirm,setReloadConfirm]=useState(false),[message,setMessage]=useState("");
 const [uploading,setUploading]=useState(false),[dropActive,setDropActive]=useState(false);
 const markerPrefix=useId().replace(/:/g,"");const helpId=useId();
 const editable=state.canEdit;
 const [editingId,setEditingId]=useState<string|null>(null),[shapeOpen,setShapeOpen]=useState(false);
 const palette=useRef<HTMLDivElement>(null),shapeAnchor=useRef<HTMLButtonElement|null>(null);const shapeId=useId();
 const [fontFamily,setFontFamily]=useState<CanvasFont>("sans"),[fontSize,setFontSize]=useState(22),[fontWeight,setFontWeight]=useState(400),[italic,setItalic]=useState(false),[textAlign,setTextAlign]=useState<"left"|"center"|"right">("left");
 const activeTable=elements.find(item=>selected.includes(item.id)&&item.kind==="table");
 const activeText=elements.find(item=>selected.includes(item.id)&&textShape(item.kind));

 const setCamera=useCallback((next:Camera)=>{cameraRef.current=next;setCameraState(next);},[]);
 const commit=useCallback((next:CanvasElement[])=>{
  if(!editable)return;
  try{validateElements(next);liveElements.current=next;setHistory(previous=>recordChange(previous ?? {past:[],present:state.document.elements,future:[]},next));state.commit(next);setMessage("");}
  catch(error){setMessage(error instanceof Error?error.message:"Objek belum dapat ditambahkan.");}
 },[editable,state]);
 const onSelect=useCallback((id:string)=>setSelected([id]),[]);
 const onEdit=useCallback((id:string)=>{if(!editable)return;const item=liveElements.current.find(e=>e.id===id);setSelected([id]);if(item&&(textShape(item.kind)||item.kind==="table")){setEditingId(id);setPanel(null);}else if(item?.kind==="task"){setTaskId(item.taskId!);setPanel("detail");}else setPanel("properties");},[editable]);
 const onTextChange=useCallback((id:string,text:string,height:number)=>{commit(liveElements.current.map(item=>item.id===id?{...item,text,...(item.kind==="text"?{height:Math.min(20000,height)}:{})}:item));},[commit]);
 const onTextEnd=()=>{const item=liveElements.current.find(e=>e.id===editingId);if(item?.kind==="text"&&!item.text?.trim()){commit(removeElements(liveElements.current,new Set([item.id])));setSelected([]);}setEditingId(null);};
 const onCellsChange=useCallback((id:string,row:number,column:number,text:string)=>{commit(liveElements.current.map(item=>item.id===id?updateTableCell(item,row,column,text):item));},[commit]);
 const onInspect=useCallback((id:string)=>{setTaskId(id);setPanel("detail");},[]);
 const gestures=useCanvasGestures({viewport,elements,selected,setSelected,tool,setTool,cameraRef,setCamera,onChange:commit,color,fill,lineWidth,editable,textStyle:{fontFamily,fontSize,fontWeight,italic,textAlign},onText:id=>{setEditingId(id);setPanel(null);},onMessage:setMessage});
 const visible=gestures.draft ?? elements;
 useEffect(()=>{
  const vp=viewport.current;if(!vp)return;
  const fit=()=>setCamera(fitElements(initialElements.current,vp.clientWidth,vp.clientHeight));fit();
  const onWheel=(e:WheelEvent)=>{
   if(!e.ctrlKey && !e.metaKey && document.activeElement!==vp)return;
   e.preventDefault();const box=vp.getBoundingClientRect(),anchor={x:e.clientX-box.left,y:e.clientY-box.top};
   if(e.ctrlKey||e.metaKey)setCamera(zoomAround(cameraRef.current,cameraRef.current.scale*Math.exp(-e.deltaY*.004),anchor));
   else setCamera({...cameraRef.current,x:cameraRef.current.x-(e.shiftKey?e.deltaY:e.deltaX),y:cameraRef.current.y-(e.shiftKey?0:e.deltaY)});
  };
  vp.addEventListener("wheel",onWheel,{passive:false});return()=>vp.removeEventListener("wheel",onWheel);
  // Initial framing belongs to this editor mount; subsequent saves retain the camera.
 },[setCamera]);
 function center():Point {const vp=viewport.current;return worldPoint({x:(vp?.clientWidth ?? 800)/2,y:(vp?.clientHeight ?? 600)/2},cameraRef.current);}
 function zoom(factor:number){const vp=viewport.current;if(vp)setCamera(zoomAround(cameraRef.current,cameraRef.current.scale*factor,{x:vp.clientWidth/2,y:vp.clientHeight/2}));}
 function fit(){const vp=viewport.current;if(vp)setCamera(fitElements(elements,vp.clientWidth,vp.clientHeight));}
 function undo(){if(!editable || !history)return;const next=undoCanvas(history);liveElements.current=next.present;setHistory(next);state.commit(next.present);setSelected([]);}
 function redo(){if(!editable || !history)return;const next=redoCanvas(history);liveElements.current=next.present;setHistory(next);state.commit(next.present);setSelected([]);}
 function patch(patch:Partial<CanvasElement>){commit(elements.map(item=>selected.includes(item.id)?{...resizeElement(item,patch.width ?? item.width,patch.height ?? item.height),...patch}:item));}
 function nudge(x:number,y:number){commit(elements.map(item=>selected.includes(item.id)?{...item,x:item.x+x,y:item.y+y}:item));setMessage("Objek digeser.");}
 function remove(){if(!selected.length)return;commit(removeElements(elements,new Set(selected)));setSelected([]);setMessage("Objek dihapus.");}
 function duplicate(){const originals=elements.filter(e=>selected.includes(e.id)),ids=new Map(originals.map(e=>[e.id,crypto.randomUUID()]));const copies=originals.map(e=>({...e,id:ids.get(e.id)!,x:e.x+24,y:e.y+24,fromId:e.fromId?ids.get(e.fromId) ?? e.fromId:undefined,toId:e.toId?ids.get(e.toId) ?? e.toId:undefined}));commit([...elements,...copies]);setSelected(copies.map(e=>e.id));}
 function addTask(id:string,point=center()) {if(!editable || !tasks.some(t=>t.id===id))return;const item={...newElement("task",point,color,"#ffffff",lineWidth),width:280,height:180,taskId:id};commit([...elements,item]);setSelected([item.id]);}
 async function upload(files:File[],point=center()) {
  if(!editable||uploading)return;if(files.length>8){setMessage("Tambahkan maksimal 8 gambar sekaligus.");return;}
  setUploading(true);setMessage("");
  try {const added:CanvasElement[]=[];for(const file of files){const image=await canvasImage(file);added.push({...newElement("image",{x:point.x+added.length*24,y:point.y+added.length*24},color,"transparent",lineWidth),...image,text:file.name.slice(0,5000)});}commit([...liveElements.current,...added]);setSelected(added.map(e=>e.id));}
  catch(error){setMessage(error instanceof Error?error.message:"Gambar gagal ditambahkan.");}finally{setUploading(false);}
 }
 function drop(event:DragEvent<HTMLDivElement>){event.preventDefault();setDropActive(false);const box=viewport.current!.getBoundingClientRect(),point=worldPoint({x:event.clientX-box.left,y:event.clientY-box.top},cameraRef.current);const id=event.dataTransfer.getData("application/pantara-task");if(id)addTask(id,point);else if(event.dataTransfer.files.length)void upload([...event.dataTransfer.files],point);}
 function paste(event:ClipboardEvent<HTMLDivElement>){if(!editable || (event.target as Element).closest("input,textarea"))return;const files=[...event.clipboardData.items].filter(i=>i.kind==="file").map(i=>i.getAsFile()).filter((f):f is File=>!!f);if(files.length){event.preventDefault();void upload(files);}else{const text=event.clipboardData.getData("text/plain");if(text){event.preventDefault();const item={...newElement("text",center(),color,"transparent",lineWidth),text:text.slice(0,5000),width:260,height:140};commit([...elements,{...item,fontFamily,fontSize,fontWeight,italic,textAlign}]);setSelected([item.id]);setEditingId(item.id);}}}
 function keys(event:KeyboardEvent<HTMLDivElement>){
  if((event.target as Element).closest("input,textarea,select,button,[role=toolbar]"))return;
  const key=event.key.toLowerCase(),modifier=event.ctrlKey||event.metaKey;
  if(key==="escape"){gestures.cancel();setSelected([]);setTool("select");return;}
  if(key===" " && event.target===viewport.current){event.preventDefault();gestures.space.current=true;return;}
  if(modifier && key==="z"){event.preventDefault();if(event.shiftKey)redo();else undo();return;}
  if(modifier && key==="y"){event.preventDefault();redo();return;}
  if(modifier && key==="d" && editable && selected.length){event.preventDefault();duplicate();return;}
  if(modifier)return;
  if(key==="enter"&&editable&&selected.length===1){event.preventDefault();onEdit(selected[0]);return;}
  if(["delete","backspace"].includes(key)&&editable&&selected.length){event.preventDefault();remove();return;}
  if(key==="+"||key==="="){event.preventDefault();zoom(1.2);return;}if(key==="-"){event.preventDefault();zoom(1/1.2);return;}if(key==="0"){event.preventDefault();fit();return;}
  if(event.target===viewport.current || (event.target as Element).closest('[data-canvas-item]')){
   const arrows:Record<string,[number,number]>={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
   if(arrows[event.key]){event.preventDefault();const [x,y]=arrows[event.key];if(editable&&selected.length)nudge(x*(event.shiftKey?10:1),y*(event.shiftKey?10:1));else setCamera({...cameraRef.current,x:cameraRef.current.x-x*50,y:cameraRef.current.y-y*50});return;}
   const shortcuts:Record<string,CanvasTool>={v:"select",h:"hand",p:"pen",e:"eraser",t:"text",r:"rectangle",o:"ellipse",a:"arrow"};if(shortcuts[key]&&(editable||["v","h"].includes(key))){event.preventDefault();setTool(shortcuts[key]);}
  }
 }
 function download(){const blob=new Blob([JSON.stringify({...state.document,elements},null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=`${project.id}-kanvas.json`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function openShapes(anchor:HTMLButtonElement){shapeAnchor.current=anchor;const menu=palette.current;if(!menu)return;if(menu.matches(":popover-open")){menu.hidePopover();return;}menu.showPopover();const box=anchor.getBoundingClientRect(),size=menu.getBoundingClientRect();menu.style.left=`${Math.max(12,Math.min(innerWidth-size.width-12,box.left+box.width/2-size.width/2))}px`;menu.style.top=`${Math.max(12,Math.min(innerHeight-size.height-12,box.top-size.height-12))}px`;menu.querySelector<HTMLButtonElement>("button")?.focus();}
 function addTable(){if(!editable)return;const at=center(),item={...newElement("table",{x:at.x-240,y:at.y-110},color,"#ffffff",1),width:480,height:220,cells:tableCells()};commit([...liveElements.current,item]);setSelected([item.id]);setTool("select");setEditingId(item.id);setPanel(null);}
 function chooseShape(kind:ShapeKind){setTool(kind);setEditingId(null);viewport.current?.focus({preventScroll:true});}
 function updateTextStyle(value:Partial<CanvasElement>){if(value.fontFamily)setFontFamily(value.fontFamily);if(value.fontSize)setFontSize(value.fontSize);if(value.fontWeight)setFontWeight(value.fontWeight);if(value.italic!==undefined)setItalic(value.italic);if(value.textAlign)setTextAlign(value.textAlign);if(activeText)commit(elements.map(e=>selected.includes(e.id)&&textShape(e.kind)?{...e,...value}:e));}
 const tools=[{id:"select",label:"Pilih",icon:MousePointer2,shortcut:"V"},{id:"hand",label:"Geser",icon:Hand,shortcut:"H"},{id:"pen",label:"Pena",icon:Pencil,shortcut:"P"},{id:"eraser",label:"Hapus",icon:Eraser,shortcut:"E"},{id:"text",label:"Teks",icon:Type,shortcut:"T"}] as const;
 const dockItems:DockItem[]=tools.filter(t=>editable||t.id==="select"||t.id==="hand").map(t=>({id:t.id,label:t.label,shortcut:t.shortcut,icon:<t.icon/>,active:tool===t.id,onClick:()=>{setEditingId(null);setTool(t.id);}}));
 if(editable)dockItems.push({id:"shapes",label:"Bentuk",icon:<ShapeIcon kind={isShape(tool)?tool:"rectangle"}/>,active:isShape(tool),controls:shapeId,expanded:shapeOpen,onClick:openShapes});
 if(editable)dockItems.push({id:"table",label:"Tabel",icon:<Table2/>,onClick:()=>{palette.current?.hidePopover();addTable();}});

 return <section className={styles.editor} aria-label={`Kanvas ${project.name}`} onKeyDown={keys} onKeyUp={e=>{if(e.key===" ")gestures.space.current=false;}} onPaste={paste}>
  <p className="sr-only" id={helpId}>Pilih alat di toolbar. Geser dengan Spasi dan drag atau mode Geser; Ctrl dan gulir untuk zoom. Objek dapat dipilih dengan Tab dan digeser dengan tombol panah. Enter mengedit teks atau membuka rincian objek.</p>
  <header className={styles.header}><div><strong>Kanvas pekerjaan</strong><span role="status" className={styles.saveState} data-error={state.status==="error"}>{state.status==="saving"?"Menyimpan…":state.status==="error"?"Belum tersimpan":DATA_MODE==="mock"?"Tersimpan di perangkat ini":"Tersimpan"}{!editable && " · Akses baca"}</span></div><div className={styles.headerActions}><button type="button" className="icon-button" aria-label="Panduan kanvas" onClick={()=>setHelp(true)}><HelpCircle size={18}/></button><button type="button" className="icon-button" aria-label="Unduh salinan kanvas" onClick={download}><Download size={18}/></button></div></header>
  {state.error && <div className={styles.error} role="alert"><span>{state.error}</span><button type="button" className="button secondary" onClick={()=>setReloadConfirm(true)}>Muat versi terbaru</button></div>}
  <div className={styles.controls}><div className={styles.utilityTools}>{editable && <><button type="button" className="icon-button" aria-label="Urungkan" disabled={!history?.past.length} onClick={undo}><Undo2 size={18}/></button><button type="button" className="icon-button" aria-label="Ulangi" disabled={!history?.future.length} onClick={redo}><Redo2 size={18}/></button><button type="button" className="button secondary" disabled={uploading} onClick={()=>fileInput.current?.click()}><ImagePlus size={17}/>{uploading?"Memproses…":"Gambar"}</button></>}<button type="button" className="button secondary" aria-pressed={panel==="tasks"} onClick={()=>setPanel(panel==="tasks"?null:"tasks")}><Layers size={17}/>Tugas</button><button type="button" className="icon-button" aria-label="Properti objek" aria-pressed={panel==="properties"} onClick={()=>setPanel(panel==="properties"?null:"properties")}><PanelRight size={18}/></button></div></div>
  {editable && <div className={styles.defaults}><label>Warna<input type="color" aria-label="Warna alat" value={color} onChange={e=>setColor(e.target.value)}/></label><label>Garis<select aria-label="Ketebalan alat" value={lineWidth} onChange={e=>setLineWidth(Number(e.target.value))}>{[1,2,3,5,8,12,16].map(w=><option key={w} value={w}>{w} px</option>)}</select></label><label className={styles.fillToggle}><input type="checkbox" checked={fill!=="transparent"} onChange={e=>setFill(e.target.checked?"#e8f3ef":"transparent")}/>Isi bentuk</label>{(tool==="text"||activeText) && <div className={styles.fontTools} role="group" aria-label="Tipografi teks"><select aria-label="Jenis font" value={activeText?.fontFamily ?? fontFamily} onChange={e=>updateTextStyle({fontFamily:e.target.value as CanvasFont})}>{Object.entries(CANVAS_FONTS).map(([id,font])=><option value={id} key={id}>{font.label}</option>)}</select><input type="number" className={styles.fontSize} aria-label="Ukuran font" min={8} max={160} value={activeText?.fontSize ?? fontSize} onChange={e=>{const size=Number(e.target.value);if(size>=8&&size<=160)updateTextStyle({fontSize:size});}}/><button type="button" aria-label="Tebal" aria-pressed={(activeText?.fontWeight ?? fontWeight)>=600} onClick={()=>updateTextStyle({fontWeight:(activeText?.fontWeight ?? fontWeight)>=600?400:700})}><Bold size={16}/></button><button type="button" aria-label="Miring" aria-pressed={activeText?.italic ?? italic} onClick={()=>updateTextStyle({italic:!(activeText?.italic ?? italic)})}><Italic size={16}/></button><select aria-label="Perataan teks" value={activeText?.textAlign ?? textAlign} onChange={e=>updateTextStyle({textAlign:e.target.value as "left"|"center"|"right"})}><option value="left">Kiri</option><option value="center">Tengah</option><option value="right">Kanan</option></select></div>}{activeTable&&<CanvasTableControls item={activeTable} onResize={(rows,columns)=>commit(liveElements.current.map(item=>item.id===activeTable.id?resizeTable(item,rows,columns):item))}/>}<span>{selected.length?`${selected.length} objek dipilih`:tool==="pen"?"Goresan berdekatan menyatu menjadi satu gambar":"Pilih alat, lalu mulai di area putih"}</span></div>}
  <div className={`${styles.workspace} ${panel?styles.withPanel:""}`}>
   <div className={styles.surface} ref={viewport} tabIndex={0} role="region" aria-label="Area kanvas putih" aria-describedby={helpId} data-tool={tool} data-drop={dropActive} {...gestures.handlers} onDoubleClick={e=>{if(tool!=="select" || (e.target as Element).closest("[data-canvas-ui],button,textarea,input"))return;const id=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>("[data-canvas-item]")?.dataset.canvasItem;if(id)onEdit(id);}} onDragOver={e=>{if(editable){e.preventDefault();setDropActive(true);}}} onDragLeave={()=>setDropActive(false)} onDrop={drop}>
    <CanvasScene elements={visible} onCellsChange={onCellsChange} camera={camera} selected={tool==="select"?selected:[]} onSelect={onSelect} onInspect={onInspect} onEdit={onEdit} onTextChange={onTextChange} onTextEnd={onTextEnd} editingId={editingId} tasks={tasks} members={members} editable={editable&&tool==="select"} markerPrefix={markerPrefix} helpId={helpId}/>
    {gestures.marquee && <div className={styles.marquee} style={{left:gestures.marquee.x*camera.scale+camera.x,top:gestures.marquee.y*camera.scale+camera.y,width:gestures.marquee.width*camera.scale,height:gestures.marquee.height*camera.scale}}/>}
    {!elements.length && !gestures.draft && <div className={styles.emptyCanvas}><Pencil size={28}/><strong>Mulai dari satu ide</strong><span>Gambar, tulis konsep, atau tambahkan tugas pekerjaan.</span></div>}
    <div className={styles.floatingDock} data-canvas-ui><ToolDock items={dockItems}/></div>
    <ShapePalette id={shapeId} palette={palette} selected={tool} onSelect={chooseShape} onOpenChange={open=>{setShapeOpen(open);if(!open&&document.activeElement===document.body)shapeAnchor.current?.focus();}}/>
    <div className={styles.zoom} data-canvas-ui><button type="button" aria-label="Perkecil kanvas" onClick={()=>zoom(1/1.2)}><Minus size={17}/></button><span>{Math.round(camera.scale*100)}%</span><button type="button" aria-label="Perbesar kanvas" onClick={()=>zoom(1.2)}><Plus size={17}/></button><button type="button" aria-label="Lihat seluruh isi kanvas" onClick={fit}><Maximize size={17}/></button></div>
    <span className={styles.gestureHint}>Spasi + drag untuk geser · Ctrl + gulir untuk zoom</span>
   </div>
   {panel && <aside className={styles.panel} aria-label={panel==="tasks"?"Panel tugas kanvas":panel==="detail"?"Rincian tugas kanvas":"Properti objek kanvas"}><button type="button" className={`icon-button ${styles.closePanel}`} aria-label="Tutup panel kanvas" onClick={()=>setPanel(null)}><X size={17}/></button>{panel==="tasks"?<TaskTray tasks={tasks} onAdd={addTask} editable={editable}/>:panel==="detail"?<CanvasTaskDetail task={tasks.find(t=>t.id===taskId)} members={members} role={role}/>:<CanvasInspector selected={elements.filter(e=>selected.includes(e.id))} editable={editable} onPatch={patch} onEdit={onEdit} onMove={nudge} onDelete={remove} onDuplicate={duplicate}/>}</aside>}
  </div>
  <p className={styles.feedback} role="status">{message || (uploading?"Memproses gambar…":"Kartu tugas tetap terhubung ke data pekerjaan.")}</p>
  <input type="file" ref={fileInput} hidden multiple accept="image/png,image/jpeg,image/webp" aria-label="Unggah gambar ke kanvas" onChange={e=>{void upload([...(e.target.files ?? [])]);e.target.value="";}}/>
  {help && <Modal title="Cara memakai kanvas" onClose={()=>setHelp(false)}><div className={styles.help}><p>Toolbar alat berada di bawah tengah. Pilih Teks lalu klik area putih untuk langsung mengetik; klik dua kali teks atau bentuk untuk mengedit tulisan. Pilihan Bentuk memuat bentuk dasar, catatan dan berbagai panah. Tombol Tabel terpisah di toolbar bawah. Pilih Tabel untuk langsung mengisi sel; baris pertama menjadi judul kolom. Pilih tabel untuk menambah/menghapus baris atau kolom, dan geser lewat pegangan Tabel di atasnya. Panah yang ditarik dari satu objek ke objek lain tetap terhubung saat keduanya dipindah.</p><p>Pena mempertahankan goresan bebas; goresan yang dimulai dekat gambar sebelumnya disatukan agar garis dan ujung panah tidak terpecah. Gunakan Shift + klik untuk memilih beberapa objek, lalu geser bersama. Tarik sudut kanan bawah untuk mengubah ukuran, dan titik di atas objek untuk memutar. Properti objek menyediakan alternatif tanpa drag.</p><dl><dt>V / H / P / E</dt><dd>Pilih / Geser / Pena / Hapus objek</dd><dt>T / R / O / A</dt><dd>Teks / Kotak / Lingkaran / Panah</dd><dt>Ctrl atau Cmd + Z</dt><dd>Urungkan; tambah Shift untuk mengulangi</dd><dt>Ctrl atau Cmd + D</dt><dd>Duplikat objek terpilih</dd><dt>Tombol panah</dt><dd>Geser objek; Shift untuk langkah lebih besar</dd><dt>+ / − / 0</dt><dd>Perbesar / perkecil / lihat seluruh isi</dd></dl><p>Gambar dapat diunggah, ditarik, atau ditempel dari clipboard. Menggeser kartu tugas di kanvas tidak mengubah status atau penerimanya.</p></div></Modal>}
  {reloadConfirm && <Modal title="Muat kanvas terbaru?" onClose={()=>setReloadConfirm(false)}><p>Perubahan yang belum tersimpan akan diganti. Unduh salinan kanvas terlebih dahulu jika ingin menyimpannya.</p><div className="dialog-actions"><button type="button" className="button secondary" onClick={download}>Unduh salinan</button><button type="button" className="button primary" onClick={()=>{setReloadConfirm(false);state.reload();}}>Muat terbaru</button></div></Modal>}
 </section>;
}
