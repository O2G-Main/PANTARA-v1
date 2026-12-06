import { request, DATA_MODE } from "../api";
import { emptyCanvas, parseCanvas, validateElements, type CanvasDocument, type CanvasElement } from "./model";
class CanvasConflict extends Error { constructor(){super("Kanvas berubah di sesi lain. Unduh salinan Anda, lalu muat versi terbaru.");} }
let connection: Promise<IDBDatabase>|undefined;
function database(): Promise<IDBDatabase> {
 if(!connection)connection=new Promise((resolve,reject)=>{
  const open=indexedDB.open("pantara-canvases-v1",1);
  open.onupgradeneeded=()=>{open.result.createObjectStore("documents",{keyPath:"key"});};
  open.onsuccess=()=>{open.result.onversionchange=()=>{open.result.close();connection=undefined;};resolve(open.result);};
  open.onerror=()=>{connection=undefined;reject(new Error("Penyimpanan kanvas tidak tersedia di browser ini."));};
  open.onblocked=()=>{connection=undefined;reject(new Error("Tutup tab Pantara lama lalu coba kembali."));};
 });return connection;
}
const keyFor=(workspace:string,id:string)=>JSON.stringify([workspace,id]);
export async function loadCanvas(workspace:string,projectId:string): Promise<{document:CanvasDocument;canEdit?:boolean}> {
 if(DATA_MODE==="api") {const result=await request<{document:unknown;canEdit:boolean}>(`/projects/${encodeURIComponent(projectId)}/canvas`);return {...result,document:parseCanvas(result.document,projectId)};}
 const db=await database();return new Promise((resolve,reject)=>{const read=db.transaction("documents").objectStore("documents").get(keyFor(workspace,projectId));read.onsuccess=()=>{try{resolve({document:read.result ? parseCanvas(read.result.document,projectId):emptyCanvas(projectId)});}catch(e){reject(e);}};read.onerror=()=>reject(new Error("Kanvas belum dapat dibuka. Coba kembali."));});
}
export async function saveCanvas(workspace:string,projectId:string,elements:CanvasElement[],revision:number,actor:string):Promise<CanvasDocument> {
 validateElements(elements);
 if(DATA_MODE==="api") {const result=await request<{document:unknown}>(`/projects/${encodeURIComponent(projectId)}/canvas`,{method:"PUT",body:JSON.stringify({schemaVersion:1,revision,elements})});return parseCanvas(result.document,projectId);}
 const db=await database();return new Promise((resolve,reject)=>{
  const tx=db.transaction("documents","readwrite"),store=tx.objectStore("documents"),key=keyFor(workspace,projectId),read=store.get(key);
  let document:CanvasDocument|undefined,error:Error|undefined;
  read.onsuccess=()=>{
   if((read.result?.document.revision ?? 0)!==revision){error=new CanvasConflict();tx.abort();return;}
   document={schemaVersion:1,projectId,revision:revision+1,elements,updatedAt:new Date().toISOString(),updatedBy:actor};
   store.put({key,document});
  };
  tx.oncomplete=()=>resolve(document!);tx.onerror=tx.onabort=()=>reject(error ?? new Error("Kanvas belum tersimpan. Penyimpanan mungkin penuh; unduh salinan sebelum meninggalkan halaman."));
 });
}
