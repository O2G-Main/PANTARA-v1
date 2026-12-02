import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";
import { TASKS } from "./demo/seed";

afterEach(() => vi.unstubAllGlobals());

describe("merged workspace API contracts", () => {
  it("persists workflow via the server and returns its authoritative task", async () => {
    const task = { ...TASKS[0], status: "berjalan", workStage: "blocked" };
    const fetch = vi.fn().mockResolvedValue(Response.json({ task }));
    vi.stubGlobal("fetch", fetch);
    const payload = { stage: "blocked" as const, reason: "Menunggu dokumen administrasi" };
    const result = await api.tasks.workflow("TGS/QA", payload);
    expect(result.task).toEqual(task);
    expect(fetch.mock.calls[0][0]).toBe("/api/v1/tasks/TGS%2FQA/workflow");
    const init = fetch.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe("PATCH");
    expect(init.credentials).toBe("include");
    expect(JSON.parse(init.body as string)).toEqual(payload);
  });

  it("propagates rejected writes instead of presenting local success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ error: { code: "conflict", message: "Tugas sudah diperbarui anggota lain." } }, { status: 409 })));
    const action = api.tasks.workflow("TGS-0143", { stage: "done", actualHours: 3 });
    await expect(action).rejects.toMatchObject({ status: 409, code: "conflict", message: "Tugas sudah diperbarui anggota lain." });
    await expect(action).rejects.toBeInstanceOf(ApiError);
  });

  it("keeps comment mentions in the persisted request", async () => {
    const task = { ...TASKS[0], comments: [{ id: "comment-server", author: "Manager", text: "Mohon periksa dokumen", mentions: ["bima"], at: "2026-09-30" }] };
    const fetch = vi.fn().mockResolvedValue(Response.json({ task }));
    vi.stubGlobal("fetch", fetch);
    const result = await api.tasks.addComment(task.id, { text: task.comments[0].text, mentions: ["bima"] });
    expect(result.task.comments).toEqual(task.comments);
    expect(fetch.mock.calls[0][0]).toBe(`/api/v1/tasks/${task.id}/comments`);
    expect(JSON.parse((fetch.mock.calls[0][1] as RequestInit).body as string)).toEqual({ text: "Mohon periksa dokumen", mentions: ["bima"] });
  });
});
