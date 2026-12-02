import { WorkRequests } from "@/components/pekerjaan/work-requests";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Permintaan pekerjaan" };
export default function RequestsPage() { return <WorkRequests />; }
