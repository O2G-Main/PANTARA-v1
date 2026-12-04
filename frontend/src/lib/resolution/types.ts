import type { Member, Task, TaskDna } from "../demo/types";
import type { EngineSettings } from "../engine/score";

export const STRATEGIES = { reallocate: "Ganti penanggung jawab", split: "Pecah tugas", support: "Tambah pendamping", reschedule: "Sesuaikan jadwal / lingkup", staffing: "Cari bantuan" } as const;
type ResolutionStrategy = keyof typeof STRATEGIES;
interface TaskChange { taskId: string; memberId?: string; startDate?: string; dueDate?: string; dueTime?: string; remainingHours?: number; description?: string; requirements?: TaskDna["requirements"]; requirementsConfirmed?: boolean }
export interface TaskPart { id: string; title: string; description: string; hours: number; memberId?: string; startDate?: string; dueDate: string; dueTime?: string; requirements: TaskDna["requirements"]; dependencies?: string[]; confirmed: boolean; checklist: string[] }
export interface ResolutionInput { taskId: string; strategy: ResolutionStrategy; reason: string; changes: TaskChange[]; parts?: TaskPart[]; support?: { memberId: string; hours: number; note: string }; hrRequest?: string }
export interface ResolutionApproval { kind: "participant" | "hr"; memberId?: string; status: "pending" | "accepted" | "rejected"; note?: string; answeredAt?: string }
export interface ResolutionPlan { schemaVersion: 1; id: string; input: ResolutionInput; revision: string; status: "draft" | "waiting" | "ready" | "applied" | "cancelled" | "stale"; approvals: ResolutionApproval[]; createdBy: string; createdAt: string; updatedAt: string; commitKey?: string; audit?: { before: Task[]; after: Task[]; warnings: string[]; at: string } }
export interface ResolutionContext { tasks: Task[]; members: Member[]; settings: EngineSettings; today: string }
export interface ResolutionPreview { revision: string; blockers: string[]; warnings: string[]; impacts: { memberId: string; before: number; after: number; available: number | null }[]; changes: Task[]; approvals: ResolutionApproval[]; summary: string }
export interface ResolutionNarrative { status: "ready" | "unavailable" | "error"; source: "ai" | "rules"; planId: string; revision: string; summary: string; reasons: { text: string; evidenceIds: string[] }[] }
