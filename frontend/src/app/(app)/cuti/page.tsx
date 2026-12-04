import type { Metadata } from "next";
import { LeaveManagement } from "@/components/cuti/leave-management";
export const metadata: Metadata = { title: "Kelola cuti" };
export default function LeavePage() { return <LeaveManagement />; }
