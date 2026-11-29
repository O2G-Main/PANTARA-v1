"use client";
import { Suspense } from "react";
import { useSession } from "@/lib/session";
import { DepartmentHub } from "@/components/hub/department-hub";

export default function Hub() {
  const account = useSession();
  return account && <Suspense><DepartmentHub account={account} /></Suspense>;
}
