import { expect, it } from "vitest";
import type { HrRequest } from "@/lib/demo/types";
import { appendHrMessage, ownHrRequest, requestStatus } from "./request-flow";
import { hrQueue } from "./queue";

const request: HrRequest = {
  id: "req-1", sender: "Ayu", senderRole: "Karyawan", senderEmail: "ayu@example.test",
  title: "Perbarui profil", description: "Penempatan baru", createdAt: "2026-12-04", read: false,
};

it("memindahkan aksi dari HR ke pengirim dan kembali ke HR tanpa menyamakan dengan status baca", () => {
  const waiting = appendHrMessage(request, { kind: "question", at: "2026-12-04", text: " Divisi baru? " });
  expect(requestStatus(waiting)).toBe("sender");
  expect(waiting.read).toBe(true);
  expect(hrQueue([], [waiting])).toHaveLength(0);
  const answered = appendHrMessage(waiting, { kind: "answer", at: "2026-12-04", text: "Mutu" });
  expect(requestStatus(answered)).toBe("hr");
  expect(answered.read).toBe(false);
  expect(hrQueue([], [answered])).toHaveLength(1);
  expect(requestStatus({ ...answered, handled: true })).toBe("complete");
});

it("menolak giliran salah dan menyembunyikan data lama tanpa identitas dari daftar pengirim", () => {
  expect(appendHrMessage(request, { kind: "answer", at: "2026-12-04", text: "Mutu" })).toBe(request);
  expect(ownHrRequest(request, "AYU@example.test")).toBe(true);
  expect(ownHrRequest(request, "bima@example.test")).toBe(false);
  expect(ownHrRequest({ ...request, senderEmail: undefined }, "ayu@example.test")).toBe(false);
});
