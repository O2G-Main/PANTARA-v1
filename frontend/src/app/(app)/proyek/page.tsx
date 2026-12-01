import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/app/parts";
import { Projects } from "@/components/proyek/projects";
import { PAGES } from "@/lib/nav";

export const metadata: Metadata = { title: PAGES["/proyek"].label };

async function ProjectList({ searchParams }: { searchParams: Promise<{ buat?: string | string[] }> }) {
  const { buat } = await searchParams;
  return <Projects key={buat === "1" ? "create" : "list"} initialCreate={buat === "1"} />;
}

export default function ProyekPage({ searchParams }: { searchParams: Promise<{ buat?: string | string[] }> }) {
  return <Suspense fallback={<PageSkeleton />}><ProjectList searchParams={searchParams} /></Suspense>;
}
