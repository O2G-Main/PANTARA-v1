import { request } from "../api";
import { parseResolutionPlan, parseResolutionNarrative } from "./contract";
import type { ResolutionInput, ResolutionPreview } from "./types";
import type { ResolutionOperation } from "./state";
import type { Task } from "../demo/types";
export const resolutionApi = {
 list: async () => (await request<{ plans: unknown[] }>("/resolutions")).plans.map(parseResolutionPlan),
 operate: async (operation: ResolutionOperation) => {
   const { id, kind, ...body } = operation;
   if (kind === "supportDone") { const result = await request<{task: Task}>(`/tasks/${encodeURIComponent(id)}/support-complete`, {method:"POST",body:"{}"}); return { supportTask: result.task }; }
   const result = await request<{ plan: unknown; tasks?: Task[] }>(kind === "save" ? "/resolutions" : `/resolutions/${encodeURIComponent(id)}/${kind}`, { method: "POST", body: JSON.stringify({ ...body, id }) });
   return { ...result, plan: parseResolutionPlan(result.plan) };
 },
 preview: (id: string, input: ResolutionInput) => request<ResolutionPreview>("/resolutions/preview",{ method: "POST",body: JSON.stringify({ id,input }) }),
 explain: async (id: string, revision: string, evidenceIds: string[]) => parseResolutionNarrative(await request<unknown>(`/resolutions/${encodeURIComponent(id)}/explanation`,{ method: "POST",body: JSON.stringify({ revision }) }),{id,revision} as import("./types").ResolutionPlan,evidenceIds),
};
