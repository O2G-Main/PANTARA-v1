"use client";
import { use } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft, FolderKanban } from "lucide-react";
import { EmptyState, PageHeading } from "@/components/app/parts";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { canvasAccess } from "@/lib/canvas/permissions";
const ProjectCanvas=dynamic(()=>import("./project-canvas").then(module=>module.ProjectCanvas),{loading:()=> <p className="card" role="status">Membuka kanvas…</p>});
export function CanvasPage({params}:{params:Promise<{id:string}>}) {
 const {id}=use(params),account=useSession();const {projectById,tasks,members,managementScopes,loading}=useDemo();
 const project=projectById(id),access=canvasAccess(account,project,tasks,members,managementScopes);
 if(loading)return <p className="card" role="status">Membuka pekerjaan…</p>;
 if(!project||access==="none")return <EmptyState icon={FolderKanban} title="Kanvas tidak tersedia" text="Pekerjaan ini tidak ditemukan pada akses Anda."/>;
 const back=account?.role==="manager"?`/proyek/${project.id}`:account?.role==="hr"?"/hr":"/saya";
 return <div className="page-enter"><PageHeading title={project.name} subtitle="Kanvas pekerjaan · konsep, gambar, dan tugas dalam satu ruang." actions={<Link className="button secondary" href={back}><ArrowLeft size={16}/>Kembali</Link>}/><ProjectCanvas key={`${project.id}-${account?.email}`} project={project}/></div>;
}
