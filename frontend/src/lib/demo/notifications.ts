import { leaveStatus } from "@/lib/engine/leave";
import { replanRisks, type ReplanRisk } from "@/lib/engine/capacity";
import { clashingDeadline } from "@/lib/engine/score";
import { shortDate } from "@/lib/format";
import { hrQueue } from "@/lib/hr/queue";
import { deadlineAt } from "@/lib/engine/capacity";
import { NOW } from "./seed";
import type { Account } from "@/lib/session";
import type { DemoState } from "./store";

export interface Notice { id: string; title: string; subtitle: string; href: string }

/** Kalimat risiko jadwal ulang (dipakai notifikasi dan Dashboard). */
export function replanMessage(r: ReplanRisk): string {
  const name = r.member.name;
  return r.kind === "cuti"
    ? `${name} cuti di semua hari kerja sampai tenggat ${shortDate(r.task.dueDate)}. Perlu dijadwal ulang.`
    : `${name} kekurangan ${Math.ceil(r.shortfall)} jam sampai tenggat ${shortDate(r.task.dueDate)}. Bagi atau pindahkan sebagian.`;
}

/** Notifikasi sesuai peran akun yang masuk. */
export function noticesFor(s: DemoState, account: Account): Notice[] {
  const own = account.role === "hr"
    ? hrQueue(s.members, s.hrRequests ?? []).map(item => ({ id: item.id, title: item.title, subtitle: item.sender, href: item.href }))
    : account.memberId ? memberNotices(s, account.memberId) : managerNotices(s);
  const memberId = account.memberId ?? s.members.find(member => member.email === account.email)?.id;
  const extra: Notice[] = [];
  for (const plan of s.resolutionPlans ?? []) {
    const pending = plan.status === "waiting" && plan.approvals.some(a => a.status === "pending" && (a.kind === "hr" ? account.role === "hr" : a.memberId === account.memberId));
    const managerResult = account.role === "manager" && ["ready","cancelled","stale"].includes(plan.status);
    const primaryAffected = plan.status === "applied" && s.tasks.some(t => t.id === plan.input.taskId && t.assignments.some(a => a.memberId === account.memberId));
    if (pending || managerResult || primaryAffected) extra.push({id: "resolution-"+plan.id+"-"+plan.status, title: pending ? "Permintaan penyesuaian pekerjaan" : managerResult ? "Rencana penyesuaian: " + (plan.status === "ready" ? "siap ditetapkan" : "perlu diperiksa") : "Pekerjaan Anda telah disesuaikan",subtitle:s.tasks.find(t=>t.id===plan.input.taskId)?.title ?? "Rencana pekerjaan",href:account.role === "hr" ? "/hr/inbox" : account.role === "manager" ? "/tugas/"+plan.input.taskId : "/saya"});
  }
  for (const person of s.members) {
    for (const request of person.leaveRequests ?? []) {
      const status = leaveStatus(request);
      if (account.role === "manager" && status === "menunggu" && request.manager === "menunggu") extra.push({ id: "leave-manager-" + request.id, title: "Pengajuan cuti " + person.name, subtitle: shortDate(request.start) + " – " + shortDate(request.end), href: "/cuti?request=" + encodeURIComponent(request.id) });
      if (account.role === "karyawan" && account.memberId === person.id && status !== "menunggu") extra.push({ id: "leave-result-" + request.id + "-" + status, title: "Pengajuan cuti " + status, subtitle: shortDate(request.start) + " – " + shortDate(request.end), href: "/saya/cuti" });
    }
  }
  for (const task of s.tasks) {
    const href = account.memberId ? "/saya/tugas/" + task.id : "/tugas/" + task.id;
    for (const request of task.deadlineRequests ?? []) {
      if (account.role === "manager" && request.status === "menunggu") extra.push({ id: "deadline-" + request.id, title: "Pengajuan perpanjangan tenggat", subtitle: (s.members.find(m => m.id === request.memberId)?.name ?? "Karyawan") + " · " + task.title, href: href + "#perpanjangan-tenggat" });
      if (account.memberId === request.memberId && request.status !== "menunggu") extra.push({ id: "deadline-result-" + request.id, title: "Perpanjangan tenggat " + request.status, subtitle: task.title + (request.response ? " · " + request.response : ""), href: href + "#perpanjangan-tenggat" });
    }
    for (const comment of task.comments ?? []) {
      if (memberId && comment.mentions.includes(memberId) && comment.author !== account.name) extra.push({
        id: "mention-" + comment.id + "-" + memberId, title: comment.author + " menandaimu", subtitle: task.title + " · " + comment.text, href,
      });
    }
    const assigned = memberId && task.assignments.some(a => a.memberId === memberId);
    if (assigned && !task.proposal && task.status === "berjalan") {
      const decision = s.decisions.find(item => item.taskId === task.id && item.memberIds.includes(memberId));
      extra.push({ id: "assigned-" + task.id + "-" + memberId + "-" + (decision?.id ?? task.createdAt), title: "Tugas untukmu: " + task.title, subtitle: "Buka untuk melihat pekerjaan", href });
      const remaining = deadlineAt(task) - Date.parse(NOW);
      if (remaining <= 86400000) extra.push({ id: "due-" + task.id + "-" + memberId + "-" + task.dueDate, title: remaining < 0 ? "Tenggat terlewat" : "Tenggat mendekat", subtitle: task.title, href });
    }
    if (!account.memberId && (account.role === "manager") && task.workStage === "blocked" && task.status !== "selesai") extra.push({ id: "blocked-" + task.id, title: "Pekerjaan terhambat", subtitle: task.title, href });
  }
  return [...new Map([...extra, ...own].map(item => [item.id, item])).values()];
}

/** Notifikasi karyawan: penugasan yang menunggu jawabannya. */
function memberNotices(s: DemoState, memberId: string): Notice[] {
  return s.tasks
    .filter(t => t.status === "menunggu" && t.assignments.some(a => a.memberId === memberId))
    .map(t => ({ id: `masuk-${t.id}`, title: `Penugasan baru: "${t.title}"`, subtitle: `Tenggat ${shortDate(t.dueDate)} · buka untuk menjawab`, href: `/saya/tugas/${t.id}` }));
}

/** Notifikasi manajer diturunkan dari data (bukan daftar statis). */
function managerNotices(s: DemoState): Notice[] {
  const notices: Notice[] = [];
  const open = s.tasks.filter(t => t.status === "belum");
  if (open.length) notices.push({ id: `open-${open.length}`, title: `${open.length} tugas belum ditugaskan`, subtitle: open.map(t => t.title).slice(0, 2).join(" · "), href: "/tugas?status=belum" });
  for (const m of s.members.filter(m => m.availableHours === null)) {
    notices.push({ id: `avail-${m.id}`, title: `Ketersediaan ${m.name} belum diisi`, subtitle: "Profil belum lengkap · tidak ikut rekomendasi", href: `/tim/${m.id}` });
  }
  for (const t of s.tasks.filter(t => t.responseReason && t.status === "belum")) {
    notices.push({ id: `tolak-${t.id}`, title: `Penugasan "${t.title}" ditolak`, subtitle: t.responseReason as string, href: `/tugas/${t.id}` });
  }
  for (const t of s.tasks.filter(t => t.extraTime?.status === "menunggu")) {
    const name = s.members.find(m => m.id === t.extraTime?.memberId)?.name ?? "Anggota";
    notices.push({ id: `waktu-${t.id}`, title: `${name} minta tambahan ${t.extraTime?.hours} jam`, subtitle: `"${t.title}" · ${t.extraTime?.reason}`, href: `/tugas/${t.id}` });
  }
  for (const r of replanRisks(s.tasks, s.members, NOW.slice(0, 10))) {
    notices.push({ id: `ulang-${r.task.id}-${r.member.id}`, title: `Perlu jadwal ulang: "${r.task.title}"`, subtitle: replanMessage(r), href: `/tugas/${r.task.id}` });
  }
  for (const t of s.tasks.filter(t => t.status === "menunggu")) {
    notices.push({ id: `tunggu-${t.id}`, title: `Menunggu jawaban untuk "${t.title}"`, subtitle: "Penugasan sudah dikirim ke karyawan", href: `/tugas/${t.id}` });
  }
  for (const m of s.members) {
    const near = clashingDeadline(m.id, s.tasks);
    if (near) notices.push({ id: `tenggat-${m.id}`, title: `Tenggat berdekatan: ${m.name}`, subtitle: `Dua tugas aktif jatuh tempo sekitar ${shortDate(near)} · cek sebelum menugaskan`, href: `/tim/${m.id}` });
  }
  return notices;
}
