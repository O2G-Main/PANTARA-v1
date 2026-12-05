import type { HrRequest, HrRequestCategory, HrRequestMessage } from "@/lib/demo/types";

export const requestCategories: Record<HrRequestCategory, string> = {
  profile: "Profil & penempatan",
  contract: "Kontrak",
  development: "Pengembangan",
  other: "Lainnya",
};

export const requestStatusLabels = {
  hr: "Menunggu HR",
  sender: "Menunggu pengirim",
  complete: "Selesai",
} as const;

export function requestStatus(request: HrRequest): keyof typeof requestStatusLabels {
  if (request.handled) return "complete";
  return request.messages?.at(-1)?.kind === "question" ? "sender" : "hr";
}

export function ownHrRequest(request: HrRequest, email: string | undefined) {
  return Boolean(email && request.senderEmail && request.senderEmail.toLowerCase() === email.toLowerCase());
}

export function appendHrMessage(request: HrRequest, message: HrRequestMessage): HrRequest {
  const text = message.text.trim();
  const expected = message.kind === "question" ? "hr" : "sender";
  if (!request.senderEmail || requestStatus(request) !== expected || !text || text.length > 500) return request;
  return { ...request, read: message.kind === "question", messages: [...request.messages ?? [], { ...message, text }] };
}
