"use client";
import Link from "next/link";
import { useDemo } from "@/lib/demo/store";
import { useSession } from "@/lib/session";
import { canvasAccess } from "@/lib/canvas/permissions";
export function CanvasProjectLink({projectId}:{projectId:string}) {
 const account=useSession(),{projectById,tasks,members,managementScopes}=useDemo();
 if(canvasAccess(account,projectById(projectId),tasks,members,managementScopes)==="none")return null;
 return <Link className="button secondary" href={`/kanvas/${projectId}`}>Buka kanvas pekerjaan</Link>;
}
