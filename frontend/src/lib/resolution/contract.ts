import type { ResolutionInput, ResolutionPlan, ResolutionNarrative } from "./types";
import { STRATEGIES } from "./types";
const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
const text = (value: unknown, max = 4000): value is string => typeof value === "string" && value.length <= max;
const positive = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 10000;
export function parseResolutionInput(value: unknown): ResolutionInput {
  if (!object(value) || Object.keys(value).some(key=>!["taskId","strategy","reason","changes","parts","support","hrRequest"].includes(key)) || !text(value.taskId, 160) || !value.taskId || !text(value.strategy, 32) || !Object.hasOwn(STRATEGIES, value.strategy) || !text(value.reason) || !Array.isArray(value.changes) || value.changes.length > 30) throw new Error("Format rencana tidak valid.");
  for (const change of value.changes) {
    if (!object(change) || !text(change.taskId, 160) || !change.taskId || Object.keys(change).some(key => !["taskId", "memberId", "startDate", "dueDate", "dueTime", "remainingHours", "description", "requirementsConfirmed", "requirements"].includes(key))) throw new Error("Perubahan tugas tidak valid.");
    for (const key of ["memberId", "startDate", "dueDate", "dueTime", "description"]) if (change[key] !== undefined && !text(change[key])) throw new Error("Isi perubahan tugas tidak valid.");
    if (change.requirements !== undefined && (!Array.isArray(change.requirements) || change.requirements.length>30 || change.requirements.some(req=>!object(req) || !text(req.competencyId,160) || !Number.isInteger(req.level) || Number(req.level)<0 || Number(req.level)>3 || typeof req.p!=="number" || !Number.isFinite(req.p) || req.p<0 || req.p>1 || !text(req.quote)))) throw new Error("Kebutuhan tugas tidak valid.");
    if (change.requirementsConfirmed !== undefined && typeof change.requirementsConfirmed !== "boolean") throw new Error("Konfirmasi kebutuhan tidak valid.");
    if (change.remainingHours !== undefined && !positive(change.remainingHours)) throw new Error("Estimasi harus positif.");
  }
  if (value.parts !== undefined) {
    if (!Array.isArray(value.parts) || value.parts.length > 20) throw new Error("Daftar bagian tugas tidak valid.");
    for (const part of value.parts) {
      if (!object(part) || !text(part.id, 160) || !part.id || !text(part.title, 255) || !text(part.description) || !positive(part.hours) || !text(part.dueDate, 10) || typeof part.confirmed !== "boolean" || !Array.isArray(part.checklist) || part.checklist.some(item => !text(item, 1000)) || !Array.isArray(part.requirements)) throw new Error("Bagian tugas tidak valid.");
      for (const requirement of part.requirements) if (!object(requirement) || !text(requirement.competencyId, 160) || ![0, 1, 2, 3].includes(Number(requirement.level)) || typeof requirement.level !== "number" || typeof requirement.p !== "number" || !Number.isFinite(requirement.p) || requirement.p < 0 || requirement.p > 1 || !text(requirement.quote)) throw new Error("Kebutuhan bagian tugas tidak valid.");
      if (part.dependencies !== undefined && (!Array.isArray(part.dependencies) || part.dependencies.some(id => !text(id,160)))) throw new Error("Prasyarat bagian tidak valid.");
      for (const key of ["memberId", "startDate", "dueTime"]) if (part[key] !== undefined && !text(part[key], 160)) throw new Error("Jadwal bagian tidak valid.");
    }
  }
  if (value.support !== undefined && (!object(value.support) || Object.keys(value.support).some(key=>!["memberId","hours","note"].includes(key)) || !text(value.support.memberId, 160) || !positive(value.support.hours) || !text(value.support.note))) throw new Error("Pendamping tidak valid.");
  if (value.hrRequest !== undefined && !text(value.hrRequest)) throw new Error("Permintaan HR tidak valid.");
  return structuredClone(value) as unknown as ResolutionInput;
}
export function parseResolutionPlan(value: unknown): ResolutionPlan {
  if (!object(value) || value.schemaVersion !== 1 || !text(value.id, 160) || !value.id || !text(value.revision, 200) || !value.revision || !["draft", "waiting", "ready", "applied", "cancelled", "stale"].includes(String(value.status)) || !Array.isArray(value.approvals) || !text(value.createdBy, 255) || !text(value.createdAt, 40) || !text(value.updatedAt, 40)) throw new Error("Respons rencana dari server tidak valid.");
  parseResolutionInput(value.input);
  for (const approval of value.approvals) if (!object(approval) || !["hr", "participant"].includes(String(approval.kind)) || !["pending", "accepted", "rejected"].includes(String(approval.status)) || (approval.kind === "participant" && (!text(approval.memberId, 160) || !approval.memberId))) throw new Error("Respons persetujuan tidak valid.");
  return value as unknown as ResolutionPlan;
}
export function parseResolutionNarrative(value: unknown, plan: ResolutionPlan, evidence: string[]): ResolutionNarrative {
  if (!object(value) || !["ready", "unavailable", "error"].includes(String(value.status)) || !["ai", "rules"].includes(String(value.source)) || value.planId !== plan.id || value.revision !== plan.revision || !text(value.summary) || !Array.isArray(value.reasons) || value.reasons.length > 30) throw new Error("Penjelasan tidak cocok dengan rencana ini.");
  for (const reason of value.reasons) if (!object(reason) || !text(reason.text) || !Array.isArray(reason.evidenceIds) || reason.evidenceIds.some(id => typeof id !== "string" || !evidence.includes(id))) throw new Error("Bukti penjelasan tidak valid.");
  return value as unknown as ResolutionNarrative;
}
