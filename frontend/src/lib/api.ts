import { parseCandidatesPayload, parseCandidateExplanations, RecommendationContractError, type CandidatesPayload } from "./recommendation-contract";
export type { CandidatesPayload } from "./recommendation-contract";
import type {
  Assignment,
  Competency,
  Decision,
  Employment,
  HrRequest,
  LeaveRequest,
  LeaveType,
  Member,
  MemberCompetency,
  PerformanceConfig,
  PerformanceReview,
  PresetId,
  Priority,
  Project,
  Task,
  TaskStatus,
} from "@/lib/demo/types";
import type { BatchPair } from "@/lib/engine/batch";
import type { ReplanRisk, WeekBucket } from "@/lib/engine/capacity";
import type { Graph } from "@/lib/engine/graph";
import type { AtRiskSkill } from "@/lib/engine/skills";
import type { EngineSettings } from "@/lib/engine/score";
import type { Tone } from "@/lib/engine/whatif";
import type { Department } from "@/lib/demo/departments";
import type { Announcement } from "@/lib/demo/hub";
import type { WorkStage } from "@/lib/demo/workflow";
import type { ContractDraft, ContractProfile, DevelopmentDraft, HrFollowUps } from "@/lib/hr/follow-up";
import { parseTaskDna, type ConfirmTaskDnaPayload } from "./task-dna-contract";
export type { ApiTaskDna } from "./task-dna-contract";

export const DATA_MODE: "api" | "mock" = process.env.NEXT_PUBLIC_DATA_MODE === "mock" ? "mock" : "api";


export interface NotifyPrefs {
  assigned: boolean;
  rejected: boolean;
  reminder: boolean;
}

export type ServerRole = "admin" | "manajer" | "anggota" | "hr";

export interface AuthUser {
  id: string;
  organizationId: string;
  memberId?: string;
  email: string;
  name: string;
  role: ServerRole;
  home: "/dashboard" | "/saya" | "/hr";
  isActive: boolean;
  notifyPrefs: NotifyPrefs;
}

export interface WorkPeriod {
  id: string;
  organizationId?: string;
  code: string;
  label: string;
  start: string;
  end: string;
  isActive: boolean;
}

export interface Organization {
  id: string;
  slug: string;
  name: string;
  timezone: string;
  periodType: "mingguan" | "dua-mingguan";
  hoursPerWeek: number;
  workDays: string[];
  holidays: string[];
  baselineMinutes: number;
  subscriptionPlan: string;
  onboardingDone: boolean;
}

export interface HubDirectoryEntry {
  email: string;
  name: string;
  role: string;
  memberId?: string;
}

export interface BootstrapPayload {
  managementScopes?: import("./management-scope").TeamManagement[];
  teams?: import("./management-scope").OrganizationTeam[];
  resolutionPlans?: import("./resolution/types").ResolutionPlan[];
  organization: Organization;
  period: WorkPeriod;
  periods: WorkPeriod[];
  settings: EngineSettings;
  hrSettings?: { weeklyHours: number; reserveHours: number };
  competencies: Competency[];
  members: Member[];
  divisions?: string[];
  departments?: Department[];
  announcements?: Announcement[];
  hubDirectory?: HubDirectoryEntry[];
  projects: Project[];
  tasks: Task[];
  decisions: Decision[];
  hrRequests?: HrRequest[];
  hrFollowUps?: HrFollowUps;
  performanceConfig?: PerformanceConfig;
  performanceReviews?: PerformanceReview[];
  today: string;
  now: string;
}

export interface InvitationPreview {
  organizationName: string;
  email: string;
  name: string;
  roleTitle: string;
  accessRole: ServerRole;
  invitedByName: string;
  expiresAt: string;
}

export interface PendingInvitation {
  id: string;
  memberId: string;
  email: string;
  name: string;
  roleTitle: string;
  accessRole: ServerRole;
  expiresAt: string;
}

export interface BillingSummary {
  plan: string;
  activeSeats: number;
  includedSeats: number;
  pendingInvites: number;
  statusLabel: string;
}

interface OverrunSummary {
  ratio: number;
  n: number;
  estimated: boolean;
}

export interface SimulationPayload {
  rows: { member: Member; before: number; after: number; available: number; added: number }[];
  conflicts: { tone: Tone; text: string }[];
  peakBefore: number;
  peakAfter: number;
  teamBefore: number;
  teamAfter: number;
}

export interface SelfOverviewPayload {
  member: Member;
  tasks: Task[];
}

export interface ReportPayload {
  baselineMinutes: number;
  efficiency: number;
  stats: { n: number; assigned: number; avgMs: number; rank1: number; top3: number; override: number };
  stability: { assigned: number; stable: number; rate: number };
  accuracy: { n: number; absError: number; exactRate: number };
  overrun: OverrunSummary;
  completeMembers: number;
  totalMembers: number;
}

export interface CapacityPayload {
  period: WorkPeriod;
  overrun: OverrunSummary;
  replanRisks: ReplanRisk[];
  weekly: Record<string, WeekBucket[]>;
}

export interface ServerNotice {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  kind: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
  }
}

interface RawErrorPayload {
  error?: { code?: string; message?: string | string[]; fields?: Record<string, string> } | string | string[];
  detail?: string | string[];
}

function safeErrorMessage(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && value.every((item) => typeof item === "string")) return value.join(" ");
  return undefined;
}

let inflightRefresh: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (inflightRefresh) return inflightRefresh;
  inflightRefresh = (async () => {
    try {
      const res = await fetch("/api/v1/auth/refresh", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      return res.ok;
    } catch {
      return false;
    } finally {
      inflightRefresh = null;
    }
  })();
  return inflightRefresh;
}

export async function request<T>(path: string, init: RequestInit = {}, allowRefresh = true): Promise<T> {
  const headers = new Headers(init.headers);
  if (typeof document !== "undefined" && init.method && !["GET", "HEAD"].includes(init.method.toUpperCase())) {
    const csrf = document.cookie.split("; ").find(cookie => cookie.startsWith("csrftoken="))?.slice(10);
    if (csrf) headers.set("X-CSRFToken", decodeURIComponent(csrf));
  }
  if (init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      ...init,
      credentials: "include",
      headers,
    });
  } catch {
    throw new ApiError(0, "network_error", "Koneksi ke server Pantara terputus. Periksa koneksi lalu coba lagi.");
  }

  if (res.status === 401 && allowRefresh && !path.startsWith("/auth/")) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return request<T>(path, init, false);
    }
  }

  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!res.ok) {
    const payload = parsed as RawErrorPayload | null;
    const errBody = payload?.error;
    const structured = typeof errBody === "object" && errBody !== null && !Array.isArray(errBody) ? errBody : undefined;
    throw new ApiError(
      res.status,
      structured?.code || `http_${res.status}`,
      safeErrorMessage(structured?.message) || safeErrorMessage(errBody) || safeErrorMessage(payload?.detail) || `Permintaan gagal (${res.status}).`,
      structured?.fields,
    );
  }
  return parsed as T;
}

export const api = {
  auth: {
    register: (body: { orgName: string; name: string; email: string; password: string }) =>
      request<{ user: AuthUser }>("/auth/register", { method: "POST", body: JSON.stringify(body) }, false),
    login: async (body: { email: string; password: string; rememberMe: boolean }) => {
      await request<{ csrfToken: string }>("/auth/csrf", {}, false);
      return request<{ user: AuthUser }>("/auth/login", { method: "POST", body: JSON.stringify(body) }, false);
    },
    refresh: () => request<{ user: AuthUser }>("/auth/refresh", { method: "POST" }, false),
    logout: () => request<{ ok: boolean }>("/auth/logout", { method: "POST" }, false),
    logoutAll: () => request<{ ok: boolean }>("/auth/logout-all", { method: "POST" }),
    forgotPassword: (email: string) =>
      request<{ ok: boolean }>("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }, false),
    resetPassword: (body: { token: string; password: string }) =>
      request<{ ok: boolean }>("/auth/reset-password", { method: "POST", body: JSON.stringify(body) }, false),
    inspectInvite: (token: string) =>
      request<InvitationPreview>(`/auth/invitations/${encodeURIComponent(token)}`, {}, false),
    acceptInvite: (body: { token: string; name: string; password: string }) =>
      request<{ user: AuthUser }>("/auth/accept-invite", { method: "POST", body: JSON.stringify(body) }, false),
    me: () => request<{ user: AuthUser }>("/auth/me", {}, false),
    updateProfile: (body: { name: string; email: string }) =>
      request<{ user: AuthUser }>("/account/profile", { method: "PATCH", body: JSON.stringify(body) }),
    changePassword: (body: { currentPassword: string; newPassword: string }) =>
      request<{ ok: boolean }>("/account/password", { method: "POST", body: JSON.stringify(body) }),
    updateNotifyPrefs: (prefs: NotifyPrefs) =>
      request<{ notifyPrefs: NotifyPrefs }>("/account/notifications", { method: "PATCH", body: JSON.stringify(prefs) }),
  },
  workspace: {
    bootstrap: (periodId?: string) =>
      request<BootstrapPayload>(`/workspace/bootstrap${periodId ? `?periodId=${encodeURIComponent(periodId)}` : ""}`),
    getOrg: () => request<{ organization: Organization }>("/workspace"),
    updateOrg: (body: {
      name: string;
      timezone: string;
      periodType: "mingguan" | "dua-mingguan";
      hoursPerWeek: number;
      workDays: string[];
      holidays: string[];
    }) => request<{ organization: Organization }>("/workspace", { method: "PATCH", body: JSON.stringify(body) }),
    listPeriods: () => request<{ periods: WorkPeriod[] }>("/workspace/periods"),
    createPeriod: (body: { label: string; start: string; end: string; activate?: boolean }) =>
      request<{ period: WorkPeriod }>("/workspace/periods", { method: "POST", body: JSON.stringify(body) }),
    activatePeriod: (id: string) =>
      request<{ period: WorkPeriod }>(`/workspace/periods/${encodeURIComponent(id)}/activate`, { method: "POST" }),
    getSettings: () => request<{ settings: EngineSettings }>("/workspace/settings"),
    updateSettings: (settings: EngineSettings) =>
      request<{ settings: EngineSettings }>("/workspace/settings", { method: "PATCH", body: JSON.stringify(settings) }),
    getBilling: () => request<{ billing: BillingSummary }>("/workspace/billing"),
  },
  competencies: {
    list: () => request<{ competencies: Competency[] }>("/competencies"),
    create: (body: { name: string; category: string }) =>
      request<{ competency: Competency }>("/competencies", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: { name: string; category: string }) =>
      request<{ competency: Competency }>(`/competencies/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }),
    delete: (id: string) =>
      request<{ ok: boolean }>(`/competencies/${encodeURIComponent(id)}`, { method: "DELETE" }),
  },
  projects: {
    list: () => request<{ projects: Project[] }>("/projects"),
    get: (id: string) => request<{ project: Project }>(`/projects/${encodeURIComponent(id)}`),
    create: (body: { name: string; client: string; dueDate: string }) =>
      request<{ project: Project }>("/projects", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: { name: string; client: string; dueDate: string }) =>
      request<{ project: Project }>(`/projects/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }),
    delete: (id: string) =>
      request<{ ok: boolean }>(`/projects/${encodeURIComponent(id)}`, { method: "DELETE" }),
  },
  members: {
    list: (withSettings = false) =>
      request<{ members: Member[]; invitations?: PendingInvitation[] }>(`/members${withSettings ? "?settings=1" : ""}`),
    get: (id: string) => request<{ member: Member }>(`/members/${encodeURIComponent(id)}`),
    create: (body: {
      name: string;
      email: string;
      role: string;
      access: ServerRole;
      employmentType?: Employment;
      team?: string;
      division?: string;
      weeklyLimit?: number;
      workHoursOverride?: number;
      reserveHoursOverride?: number;
      availableHours?: number | null;
      isActive?: boolean;
    }) =>
      request<{ member: Member; inviteToken?: string }>("/members", { method: "POST", body: JSON.stringify(body) }),
    resendInvite: (id: string) =>
      request<{ ok: boolean; inviteToken?: string }>(`/members/${encodeURIComponent(id)}/invite-resend`, { method: "POST" }),
    update: (
      id: string,
      body: Partial<{
        name: string;
        role: string;
        email: string;
        weeklyLimit: number;
        employmentType: Employment;
        team: string;
        division: string;
        workHoursOverride: number | null;
        reserveHoursOverride: number | null;
        availableHours: number | null;
        isActive: boolean;
      }>,
    ) => request<{ member: Member }>(`/members/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }),
    updateAvailability: (
      id: string,
      body: { periodId?: string; availableHours: number | null; weeklyLimit: number; leaveDates: string[] },
    ) =>
      request<{ member: Member }>(`/members/${encodeURIComponent(id)}/availability`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    importCsv: (body: { csv: string; dryRun: boolean }) =>
      request<{ rows: { line: number; member?: Member; error?: string }[] }>("/members/import", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    verifyCompetency: (id: string, compId: string) =>
      request<{ member: Member }>(`/members/${encodeURIComponent(id)}/competencies/${encodeURIComponent(compId)}/verify`, { method: "POST" }),
    setAccess: (id: string, body: { access?: ServerRole; isActive?: boolean }) =>
      request<{ member: Member }>(`/members/${encodeURIComponent(id)}/access`, { method: "PATCH", body: JSON.stringify(body) }),
    remind: (id: string) =>
      request<{ ok: boolean }>(`/members/${encodeURIComponent(id)}/remind`, { method: "POST" }),
    decideLeave: (id: string, reqId: string, approve: boolean) =>
      request<{ member: Member }>(`/members/${encodeURIComponent(id)}/leave-requests/${encodeURIComponent(reqId)}/decision`, {
        method: "POST",
        body: JSON.stringify({ approve }),
      }),
  },
  tasks: {
    list: (periodId?: string) =>
      request<{ tasks: Task[] }>(`/tasks${periodId ? `?periodId=${encodeURIComponent(periodId)}` : ""}`),
    get: (id: string) => request<{ task: Task; decisions: Decision[] }>(`/tasks/${encodeURIComponent(id)}`),
    create: (body: {
      projectId: string;
      departmentId?: string;
      title: string;
      description: string;
      startDate?: string;
      dueDate: string;
      dueTime?: string;
      priority: Priority;
      draft: boolean;
    }) => request<{ task: Task }>("/tasks", { method: "POST", body: JSON.stringify(body) }),
    update: (
      id: string,
      body: Partial<{
        projectId: string;
        departmentId: string;
        title: string;
        description: string;
        startDate: string;
        dueDate: string;
        dueTime: string;
        priority: Priority;
        status: TaskStatus;
      }>,
    ) => request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }),
    workflow: (id: string, body: { stage: WorkStage; reason?: string; actualHours?: number }) =>
      request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}/workflow`, { method: "PATCH", body: JSON.stringify(body) }),
    addComment: (id: string, body: { text: string; mentions: string[] }) =>
      request<{ task: Task; comment: NonNullable<Task["comments"]>[number] }>(`/tasks/${encodeURIComponent(id)}/comments`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    importCsv: (body: { csv: string; dryRun: boolean }) =>
      request<{ rows: { line: number; task?: Task; error?: string }[] }>("/tasks/import", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    delete: (id: string) => request<{ ok: boolean }>(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" }),
    flowStart: (id: string) => request<{ ok: boolean }>(`/tasks/${encodeURIComponent(id)}/flow-start`, { method: "POST" }),
    analyzeDna: async (id: string) => parseTaskDna(await request<unknown>(`/tasks/${encodeURIComponent(id)}/analyze-dna`, { method: "POST" })),
    confirmDna: async (id: string, body: ConfirmTaskDnaPayload) => parseTaskDna(await request<unknown>(`/tasks/${encodeURIComponent(id)}/confirm-dna`, { method: "PUT", body: JSON.stringify(body) })),
    candidates: async (id: string, preset?: PresetId, signal?: AbortSignal) => {
      const payload = await request<unknown>(`/tasks/${encodeURIComponent(id)}/candidates${preset ? `?preset=${encodeURIComponent(preset)}` : ""}`, { signal });
      try { return parseCandidatesPayload(payload, id, preset); }
      catch (error) {
        if (error instanceof RecommendationContractError) throw new ApiError(502, "invalid_recommendation", error.message);
        throw error;
      }
    },
    candidateExplanations: async (snapshot: CandidatesPayload, signal?: AbortSignal) => {
      const payload = await request<unknown>(`/tasks/${encodeURIComponent(snapshot.task.id)}/candidates/explanations?recommendationId=${encodeURIComponent(snapshot.recommendationId ?? "")}`, { signal });
      try { return parseCandidateExplanations(payload, snapshot); }
      catch (error) {
        if (error instanceof RecommendationContractError) throw new ApiError(502, "invalid_explanation", error.message);
        throw error;
      }
    },
    simulate: (id: string, assignments: Assignment[]) =>
      request<{ simulation: SimulationPayload }>(`/tasks/${encodeURIComponent(id)}/simulate`, { method: "POST", body: JSON.stringify({ assignments }) }),
    assign: (id: string, body: { assignments: Assignment[]; preset: PresetId; reasonCode?: string; note?: string }) =>
      request<{ task: Task; decision: Decision }>(`/tasks/${encodeURIComponent(id)}/assign`, { method: "POST", body: JSON.stringify(body) }),
    reject: (id: string, body: { preset: PresetId; reasonCode: string; note?: string }) =>
      request<{ task: Task; decision: Decision }>(`/tasks/${encodeURIComponent(id)}/reject`, { method: "POST", body: JSON.stringify(body) }),
    unassign: (id: string) => request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}/unassign`, { method: "POST" }),
    updateStatus: (id: string, body: { status: TaskStatus; actualHours?: number; qualityScore?: number }) =>
      request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify(body) }),
    decideExtraTime: (id: string, approve: boolean) =>
      request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}/extra-time/decision`, {
        method: "POST",
        body: JSON.stringify({ approve }),
      }),
    updateResultNote: (id: string, note: string) =>
      request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}/result-note`, {
        method: "PATCH",
        body: JSON.stringify({ note }),
      }),
    reviewChangeRequest: (id: string) =>
      request<{ task: Task }>(`/tasks/${encodeURIComponent(id)}/change-request/review`, { method: "POST" }),
    batchPreview: (preset?: PresetId) =>
      request<{ pairs: BatchPair[] }>(`/batch/preview${preset ? `?preset=${encodeURIComponent(preset)}` : ""}`),
    batchCommit: (body: { preset: PresetId; items: { taskId: string; memberId: string; hours: number }[] }) =>
      request<{ tasks: Task[] }>("/batch/commit", { method: "POST", body: JSON.stringify(body) }),
  },
  self: {
    overview: () => request<SelfOverviewPayload>("/saya/overview"),
    updateProfile: (body: { competencies: MemberCompetency[]; prefers: string[]; avoids: string[] }) =>
      request<{ member: Member }>("/saya/profile", { method: "PATCH", body: JSON.stringify(body) }),
    respond: (id: string, body: { accept: boolean; reason?: string }) =>
      request<{ task: Task }>(`/saya/tasks/${encodeURIComponent(id)}/respond`, { method: "POST", body: JSON.stringify(body) }),
    updateProgress: (id: string, body: { remainingHours?: number; complete?: boolean; actualHours?: number }) =>
      request<{ task: Task }>(`/saya/tasks/${encodeURIComponent(id)}/progress`, { method: "PATCH", body: JSON.stringify(body) }),
    requestExtraTime: (id: string, body: { hours: number; reason: string }) =>
      request<{ task: Task }>(`/saya/tasks/${encodeURIComponent(id)}/extra-time`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    requestChange: (id: string, body: { reason: string }) =>
      request<{ task: Task }>(`/saya/tasks/${encodeURIComponent(id)}/change-request`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    createLeaveRequest: (body: { start: string; end: string; type: LeaveType; reason: string }) =>
      request<{ member: Member }>("/saya/leave-requests", {
        method: "POST",
        body: JSON.stringify(body),
      }),
  },
  teams: {
    save: (body: {division:string; name:string; previous?:string}) => request<{team: import("./management-scope").OrganizationTeam}>("/teams",{method:"POST",body:JSON.stringify(body)}),
    placeMembers: (body: {ids:string[]; division:string; team:string}) => request<{members:Member[]}>("/teams/members",{method:"POST",body:JSON.stringify(body)}),
  },
  hr: {
    setDivisionManager: (scope: import("./management-scope").TeamManagement) => request<{ scope: import("./management-scope").TeamManagement }>("/hr/division-managers", { method: "PUT", body: JSON.stringify(scope) }),
    listDivisions: () => request<{ divisions: string[] }>("/hr/divisions"),
    createDivision: (name: string) =>
      request<{ division: string }>("/hr/divisions", { method: "POST", body: JSON.stringify({ name }) }),
    renameDivision: (oldName: string, newName: string) =>
      request<{ division: string }>(`/hr/divisions/${encodeURIComponent(oldName)}`, {
        method: "PATCH",
        body: JSON.stringify({ name: newName }),
      }),
    placeMembers: (body: { ids: string[]; division: string; team?: string }) =>
      request<{ members: Member[] }>("/hr/members/place", { method: "POST", body: JSON.stringify(body) }),
    getSettings: () => request<{ settings: { weeklyHours: number; reserveHours: number } }>("/hr/settings"),
    updateSettings: (body: { weeklyHours: number; reserveHours: number }) =>
      request<{ settings: { weeklyHours: number; reserveHours: number } }>("/hr/settings", {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    getPerformanceConfig: () => request<{ config: PerformanceConfig }>("/hr/performance-config"),
    updatePerformanceConfig: (config: PerformanceConfig) =>
      request<{ config: PerformanceConfig }>("/hr/performance-config", {
        method: "PUT",
        body: JSON.stringify(config),
      }),
    listRequests: (status?: "belum" | "selesai") =>
      request<{ requests: HrRequest[] }>(`/hr/requests${status ? `?status=${encodeURIComponent(status)}` : ""}`),
    markRequestRead: (id: string) =>
      request<{ request: HrRequest }>(`/hr/requests/${encodeURIComponent(id)}/read`, { method: "POST" }),
    handleRequest: (id: string) =>
      request<{ request: HrRequest }>(`/hr/requests/${encodeURIComponent(id)}/handle`, { method: "POST" }),
    listLeaveRequests: (status?: string) =>
      request<{ leaveRequests: LeaveRequest[] }>(`/hr/leave-requests${status ? `?status=${encodeURIComponent(status)}` : ""}`),
    decideLeave: (reqId: string, approve: boolean) =>
      request<{ member: Member }>(`/hr/leave-requests/${encodeURIComponent(reqId)}/decision`, {
        method: "POST",
        body: JSON.stringify({ approve }),
      }),
    listPerformanceReviews: (params?: { period?: string; memberId?: string }) => {
      const qs = new URLSearchParams();
      if (params?.period) qs.set("period", params.period);
      if (params?.memberId) qs.set("memberId", params.memberId);
      const q = qs.toString();
      return request<{ reviews: PerformanceReview[] }>(`/hr/performance-reviews${q ? `?${q}` : ""}`);
    },
    createPerformanceReview: (body: {
      memberId: string;
      period: string;
      note: string;
      criteria: { id: string; name?: string; score: number }[];
    }) =>
      request<{ review: PerformanceReview }>("/manager/performance-reviews", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    getFollowUps: () => request<{ followUps: HrFollowUps }>("/hr/follow-ups"),
    saveContractFollowUp: (memberId: string, body: ContractProfile) =>
      request<{ followUps: HrFollowUps }>(`/hr/follow-ups/contracts/${encodeURIComponent(memberId)}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    saveRenewalFollowUp: (key: string, body: ContractDraft) =>
      request<{ followUps: HrFollowUps }>("/hr/follow-ups/renewals", {
        method: "PUT",
        body: JSON.stringify({ key, ...body }),
      }),
    saveDevelopmentFollowUp: (key: string, body: DevelopmentDraft) =>
      request<{ followUps: HrFollowUps }>("/hr/follow-ups/development", {
        method: "PUT",
        body: JSON.stringify({ key, ...body }),
      }),
  },
  hub: {
    overview: () => request<{ departments: Department[]; announcements: Announcement[]; directory: HubDirectoryEntry[] }>("/hub"),
    createAnnouncement: (body: { id?: string; title: string; body: string }) =>
      request<{ announcement: Announcement }>("/hub/announcements", { method: "POST", body: JSON.stringify(body) }),
    updateAnnouncement: (id: string, body: { title: string; body: string }) =>
      request<{ announcement: Announcement }>(`/hub/announcements/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }),
    deleteAnnouncement: (id: string) =>
      request<{ ok: boolean }>(`/hub/announcements/${encodeURIComponent(id)}`, { method: "DELETE" }),
    setGuest: (id: string, email: string, add: boolean) =>
      request<{ department: Department }>(`/hub/departments/${encodeURIComponent(id)}/guests`, {
        method: "PUT",
        body: JSON.stringify({ email, add }),
      }),
  },
  analytics: {
    decisions: () => request<{ decisions: Decision[] }>("/decisions"),
    report: () => request<ReportPayload>("/report"),
    updateBaseline: (baselineMinutes: number) =>
      request<ReportPayload>("/report/baseline", { method: "PATCH", body: JSON.stringify({ baselineMinutes }) }),
    capacity: (periodId?: string) =>
      request<CapacityPayload>(`/capacity${periodId ? `?periodId=${encodeURIComponent(periodId)}` : ""}`),
    skillMap: () => request<{ competencies: Competency[]; members: Member[]; atRisk: AtRiskSkill[] }>("/skill-map"),
    relationGraph: () => request<Graph>("/relation-graph"),
    notifications: (periodId?: string) =>
      request<{ notifications: ServerNotice[] }>(`/notifications${periodId ? `?periodId=${encodeURIComponent(periodId)}` : ""}`),
    markNotificationRead: (id: string) => request<{ ok: boolean }>(`/notifications/${encodeURIComponent(id)}/read`, { method: "POST" }),
    markAllNotificationsRead: (periodId?: string) =>
      request<{ ok: boolean }>(`/notifications/read-all${periodId ? `?periodId=${encodeURIComponent(periodId)}` : ""}`, { method: "POST" }),
  },
};
