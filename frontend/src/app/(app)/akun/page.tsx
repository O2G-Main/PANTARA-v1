import type { Metadata } from "next";
import { Account } from "@/components/akun/account";
import { PAGES } from "@/lib/nav";

export const metadata: Metadata = { title: PAGES["/akun"].label };

export default async function AkunPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const params = await searchParams;
  return <Account initialEdit={params.edit === "1"} />;
}
