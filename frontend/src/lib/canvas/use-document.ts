"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadCanvas, saveCanvas } from "./repository";
import { emptyCanvas, validateElements, type CanvasDocument, type CanvasElement } from "./model";
export function useCanvasDocument(workspace:string,projectId:string,actor:string,editable:boolean,enabled=true) {
 const [document,setDocument]=useState<CanvasDocument>(()=>emptyCanvas(projectId));
 const [status,setStatus]=useState<"loading"|"saved"|"saving"|"error">("loading"),[error,setError]=useState("");
 const [loaded,setLoaded]=useState(false);
 const [canEdit,setCanEdit]=useState(false),[loadToken,setLoadToken]=useState(0);
 const revision=useRef(0),queue=useRef(Promise.resolve()),pending=useRef(0),blocked=useRef(false),alive=useRef(true);
 useEffect(()=>{
  if(!enabled)return;
  let cancelled=false;alive.current=true;
  loadCanvas(workspace,projectId).then(result=>{if(cancelled)return;revision.current=result.document.revision;blocked.current=false;setLoaded(true);setDocument(result.document);setCanEdit(editable && result.canEdit!==false);setStatus("saved");setError("");}).catch(e=>{if(!cancelled){setStatus("error");setError(e instanceof Error?e.message:"Kanvas gagal dimuat.");}});
  return()=>{cancelled=true;alive.current=false;};
 },[workspace,projectId,editable,enabled,loadToken]);
 useEffect(()=>{const before=(e:BeforeUnloadEvent)=>{e.preventDefault();};if(status!=="saving" && status!=="error")return;window.addEventListener("beforeunload",before);return()=>window.removeEventListener("beforeunload",before);},[status]);
 const commit=useCallback((elements:CanvasElement[])=>{
  if(!canEdit)return;
  validateElements(elements);setDocument(previous=>({...previous,elements}));
  blocked.current=false;
  pending.current++;setStatus("saving");
  queue.current=queue.current.then(async()=>{
   try {
    const saved=await saveCanvas(workspace,projectId,elements,revision.current,actor);revision.current=saved.revision;blocked.current=false;if(alive.current)setError("");
    if(alive.current)setDocument(current=>({...current,revision:saved.revision,updatedAt:saved.updatedAt,updatedBy:saved.updatedBy}));
   }catch(e){blocked.current=true;if(alive.current){setStatus("error");setError(e instanceof Error?e.message:"Kanvas belum tersimpan.");}}
   finally{pending.current--;if(alive.current && !pending.current && !blocked.current)setStatus("saved");}
  });
 },[canEdit,workspace,projectId,actor]);
 const reload=()=>{if(pending.current)return;setLoaded(false);setStatus("loading");setLoadToken(t=>t+1);};
 return {document,loaded,status,error,canEdit,commit,reload};
}
