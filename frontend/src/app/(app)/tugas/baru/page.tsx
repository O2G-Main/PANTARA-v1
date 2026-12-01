import type { Metadata } from "next";
import { Suspense } from "react";
import { TaskForm } from "@/components/tugas/task-form";
import { PageSkeleton } from "@/components/app/parts";
import { PAGES } from "@/lib/nav";

export const metadata: Metadata = { title: PAGES["/tugas/baru"].label };

async function NewTask({ searchParams }: { searchParams: Promise<{ proyek?: string | string[] }> }) {
  const { proyek } = await searchParams;
  const projectId = typeof proyek === "string" ? proyek : undefined;
  return <TaskForm key={projectId ?? ""} initialProjectId={projectId} />;
}

export default function TugasBaruPage({ searchParams }: { searchParams: Promise<{ proyek?: string | string[] }> }) {
  return <Suspense fallback={<PageSkeleton />}><NewTask searchParams={searchParams} /></Suspense>;
}
