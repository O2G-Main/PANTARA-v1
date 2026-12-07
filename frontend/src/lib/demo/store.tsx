"use client";

import { advanceDevelopment, createDevelopmentCycle, cycleMatches, developmentEvidence, developmentKey, developmentRelation, divisionEmployees, emptyDevelopmentCycles, targetBelongsToMember, validDevelopmentLevel, type DevelopmentAction, type DevelopmentCycles } from "@/lib/hr/development-cycle";
import { recordIdentity } from "@/lib/hr/development-records";
import { onboardingDates, type OnboardingPlan } from "@/lib/hr/onboarding";
import { appendHrMessage, ownHrRequest } from "@/lib/hr/request-flow";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  api,
  ApiError,
  DATA_MODE,
  type HubDirectoryEntry,
  type Organization,
  type ServerNotice,
  type WorkPeriod,
} from "@/lib/api";
import { canExecuteTask, canPatchTask, canReviewTask } from "@/lib/task-permissions";
import type { Account } from "@/lib/session";
import { managedDivision, migrateManagement, managesMember, managesTask, canAssignMembers, type TeamManagement, type OrganizationTeam } from "@/lib/management-scope";
import { emptyFollowUps, groupIdentity, type DevelopmentDraft, type HrFollowUps } from "@/lib/hr/follow-up";
import { withWorkPolicy } from "@/lib/engine/work-capacity";
import { completeHrDemoHistory } from "./hr-history";
import { completeGeneralWork } from "./general-work";
import { transitionTask, type WorkStage } from "./workflow";
import { acceptWorkRequest, commitHandover, nextTaskId, recurringTask, reviewWork } from "./work-management";
import { DEFAULT_SETTINGS, type EngineSettings } from "@/lib/engine/score";
import { syncSessionEmployment, useSession } from "@/lib/session";
import { COMPETENCIES, DECISIONS, MEMBERS, NOW, PROJECTS, TASKS } from "./seed";
import type { Assignment, Competency, Decision, Member, HrRequest, HrRequestMessage, PerformanceConfig, PerformanceReview, Project, Task, TaskDna, TaskStatus, WorkRequest } from "./types";

import { resolutionApi } from "../resolution/client";
import { changeResolution, type ResolutionOperation } from "../resolution/state";
import { aggregateContainers } from "../resolution/engine";
import type { ResolutionPlan } from "../resolution/types";

import type { Announcement } from "./hub";

import { hubEmail, inferDepartment, syncDepartments, type Department } from "./departments";

export interface DemoState {
  managementScopes?: TeamManagement[];
  divisionManagementVersion?: number;
  teams?: OrganizationTeam[];
  resolutionPlans?: ResolutionPlan[];
  sessionReady?: boolean;
  generalWorkReady?: boolean;
  workRequests?: WorkRequest[];
  hrDemoHistoryReady?: boolean;
  hrFollowUps?: HrFollowUps;
  hrDevelopment?: DevelopmentCycles;
  hrOnboarding?: Record<string, OnboardingPlan>;
  departments?: Department[];
  announcements?: Announcement[];
  hubDirectory?: HubDirectoryEntry[];
  tasks: Task[];
  members: Member[];
  divisions?: string[];
  hrRequests?: HrRequest[];
  performanceConfig?: PerformanceConfig;
  performanceReviews?: PerformanceReview[];
  hrSettings?: { weeklyHours: number; reserveHours: number };
  projects: Project[];
  competencies: Competency[];
  decisions: Decision[];
  settings: EngineSettings;
  readNotifications: string[];
  /** Waktu nyata (ms) manajer mulai memproses tugas, untuk Tp. */
  flowStart: Record<string, number>;
}

type Action =
  | { type: "setDivisionManager"; scope: TeamManagement }
  | { type: "saveTeam"; division: string; name: string; previous?: string }
  | { type: "resolution"; operation: ResolutionOperation }
  | { type: "resolutionRemote"; plan: ResolutionPlan }
  | { type: "authorized"; account: Account | null; action: Action }
  | { type: "workRequest"; request: WorkRequest }
  | { type: "decideWorkRequest"; id: string; accept: boolean; response?: string; at: string }
  | { type: "reviewWork"; id: string; approve: boolean; actor: string; at: string; note?: string }
  | { type: "replacementReply"; id: string; memberId: string; accept: boolean; actor: string; at: string; reason?: string }
  | { type: "completeHrDemoHistory" }
  | { type: "saveDevelopmentGoal"; key: string; draft: DevelopmentDraft; targetKey?: string; submit: boolean;
      month: string; cycleId: string; at: string }
  | { [K in keyof HrFollowUps]: { type: "hrFollowUp"; section: K; key: string; draft: HrFollowUps[K][string] } }[keyof HrFollowUps]
  | { type: "hubGuest"; id: string; email: string; add: boolean }
  | { type: "saveAnnouncement"; post: Announcement }
  | { type: "withdrawAnnouncement"; id: string }
  | { type: "workflow"; id: string; stage: WorkStage; actor: string; at: string; reason?: string; actualHours?: number }
  | { type: "comment"; id: string; comment: NonNullable<Task["comments"]>[number] }
  | { type: "load"; state: DemoState }
  | { type: "createTask"; task: Task }
  | { type: "updateTask"; id: string; patch: Partial<Task> }
  | { type: "upsertTask"; task: Task }
  | { type: "removeTask"; id: string }
  | { type: "updateDna"; id: string; dna: TaskDna }
  | { type: "assign"; id: string; assignments: Assignment[]; decision: Decision }
  | { type: "reject"; decision: Decision }
  | { type: "setStatus"; id: string; status: TaskStatus; reason?: string }
  | { type: "requestTaskChange"; id: string; memberId: string; reason: string; request: HrRequest }
  | { type: "advanceHrDevelopment"; memberId: string; month: string; goalKey?: string; step: DevelopmentAction }
  | { type: "linkHrDevelopment"; memberId: string; month: string; goalKey?: string; targetKey?: string; cycleId: string; at: string }
  | { type: "saveHrOnboarding"; memberId: string; plan: OnboardingPlan }
  | { type: "postHrMessage"; id: string; message: HrRequestMessage }
  | { type: "handleHrRequest"; id: string }
  | { type: "readHrRequest"; id: string }
  | { type: "performanceConfig"; config: PerformanceConfig }
  | { type: "savePerformanceReview"; review: PerformanceReview }
  | { type: "setHrSettings"; weeklyHours: number; reserveHours: number }
  | { type: "upsertMember"; member: Member }
  | { type: "placeMembers"; ids: string[]; division: string; team?: string }
  | { type: "saveDivision"; name: string; previous?: string }
  | { type: "addCompetency"; competency: Competency }
  | { type: "upsertCompetency"; competency: Competency }
  | { type: "removeCompetency"; id: string }
  | { type: "addProject"; project: Project }
  | { type: "upsertProject"; project: Project }
  | { type: "removeProject"; id: string }
  | { type: "settings"; settings: EngineSettings }
  | { type: "readAll"; ids: string[] }
  | { type: "startFlow"; id: string; at: number };

const MOCK_INITIAL: DemoState = {
  tasks: TASKS,
  members: MEMBERS,
  projects: PROJECTS,
  competencies: COMPETENCIES,
  decisions: DECISIONS,
  settings: DEFAULT_SETTINGS,
  readNotifications: [],
  flowStart: {},
};

const API_EMPTY: DemoState = {
  tasks: [],
  members: [],
  projects: [],
  competencies: [],
  decisions: [],
  settings: DEFAULT_SETTINGS,
  readNotifications: [],
  flowStart: {},
};

function migrateHubs(state: DemoState): DemoState {
  if (DATA_MODE === "mock" && state.managementScopes === undefined) state = { ...state, managementScopes: [
    ...Array.from(new Map(MEMBERS.filter(m=>m.division && m.team).map(m=>[`${m.division}/${m.team}`, {division:m.division!,team:m.team!,managerEmail:"manager@pantara.id"}])).values()),
    ...[{division:"Operasional",team:"Kegiatan"},{division:"Operasional",team:"Administrasi"},{division:"Pemasaran",team:"Konten"}].map(scope=>({...scope,managerEmail:"manager.ops@pantara.id"})),
  ] };
  if (state.divisionManagementVersion !== 1) state = { ...state,
    managementScopes: migrateManagement(state.managementScopes ?? []), divisionManagementVersion: 1,
    teams: [...new Map([...(state.teams ?? []), ...state.members.filter(m => m.division && m.team).map(m => ({ division: m.division!, name: m.team! }))].map(t => [JSON.stringify([t.division,t.name]),t])).values()],
  };
  if (DATA_MODE === "mock") state = completeGeneralWork(state);
  const departments = syncDepartments(state.departments ?? [], state.divisions ?? [], state.members)
    .map(hub => ({ ...hub, guests: [...new Set(hub.guests.map(hubEmail))] }));
  state = { ...state, tasks: state.tasks.map(task => ({...task, division: task.division ?? departments.find(h=>h.id===task.departmentId)?.name ?? (task.assignments.length ? state.members.find(m=>m.id===task.assignments[0].memberId)?.division : undefined) })), announcements: state.announcements?.map(post => ({ ...post, email: hubEmail(post.email) })) };
  if (state.departments) return { ...state, departments };
  return { ...state, departments, tasks: state.tasks.map(task => ({ ...task, departmentId: task.departmentId ?? inferDepartment(task, state.members, departments) })) };
}

const INITIAL: DemoState = DATA_MODE === "api" ? API_EMPTY : completeHrDemoHistory(migrateHubs(MOCK_INITIAL));
if (DATA_MODE === "mock") {
  for (const hub of INITIAL.departments ?? []) hub.guests = ["hr@pantara.id", "manager@pantara.id"];
}

const mapTask = (s: DemoState, id: string, fn: (t: Task) => Task) => ({
  ...s,
  tasks: s.tasks.map((t) => (t.id === id ? fn(t) : t)),
});

function reducer(s: DemoState, a: Action): DemoState {
  if (a.type === "setDivisionManager") return { ...s, managementScopes: [...(s.managementScopes ?? []).filter(scope => scope.division !== a.scope.division), { division:a.scope.division, managerEmail:a.scope.managerEmail }] };
  if (a.type === "saveTeam") return { ...s,
    teams: [...(s.teams ?? []).filter(t => t.division !== a.division || t.name !== a.previous), { division:a.division, name:a.name }],
    members: s.members.map(m => m.division === a.division && m.team === a.previous ? { ...m, team:a.name } : m),
  };
  switch (a.type) {
    case "authorized": return s;
    case "resolution": return s;
    case "resolutionRemote": return DATA_MODE === "api" ? { ...s, resolutionPlans: [a.plan,...(s.resolutionPlans ?? []).filter(plan=>plan.id!==a.plan.id)] } : s;
    case "workRequest":
      return { ...s, workRequests: [a.request, ...(s.workRequests ?? []).filter(request => request.id !== a.request.id)] };
    case "decideWorkRequest": {
      const request = s.workRequests?.find(request => request.id === a.id);
      if (!request || request.status !== "pending" || (!a.accept && (a.response?.trim().length ?? 0) < 10)) return s;
      const result = a.accept ? acceptWorkRequest(request, nextTaskId(s.tasks), a.at) : { request: { ...request, status: "rejected" as const, response: a.response?.trim() } };
      return { ...s, workRequests: s.workRequests?.map(item => item.id === a.id ? result.request : item), tasks: "task" in result && result.task ? [result.task, ...s.tasks] : s.tasks };
    }
    case "reviewWork":
      return updateWorkCycle(s, a.id, task => reviewWork(task, a.approve, a.actor, a.at, a.note), a.at);
    case "replacementReply": {
      const task = s.tasks.find(task => task.id === a.id);
      const offer = task?.replacementOffer;
      if (!task || !offer || task.status !== "berjalan" || task.workStage === "review" || offer.assignments[0]?.memberId !== a.memberId || (!a.accept && (a.reason?.trim().length ?? 0) < 10)) return s;
      const updated = a.accept ? commitHandover(task, offer.assignments, a.actor, a.at) : { ...task, replacementOffer: undefined, pendingHandover: undefined, activity: [...(task.activity ?? []), { id: a.at + "decline", actor: a.actor, at: a.at, text: "Tawaran serah terima ditolak · " + a.reason?.trim() }] };
      return { ...mapTask(s, a.id, () => updated), decisions: a.accept ? [{ ...offer.decision, offer: false, decidedAt: a.at }, ...s.decisions] : s.decisions };
    }
    case "completeHrDemoHistory":
      return DATA_MODE === "mock" ? completeHrDemoHistory(s) : s;
    case "hrFollowUp": {
      const followUps = s.hrFollowUps ?? emptyFollowUps;
      return { ...s, hrFollowUps: { ...followUps, [a.section]: { ...followUps[a.section], [a.key]: a.draft } } };
    }
    case "hubGuest":
      return { ...s, departments: s.departments?.map(hub => hub.id !== a.id ? hub : { ...hub, guests: a.add ? [...new Set([...hub.guests, a.email])] : hub.guests.filter(email => email !== a.email) }) };
    case "saveAnnouncement":
      return { ...s, announcements: [a.post, ...(s.announcements ?? []).filter(post => post.id !== a.post.id)].sort((x, y) => y.at.localeCompare(x.at)) };
    case "withdrawAnnouncement":
      return { ...s, announcements: (s.announcements ?? []).filter(post => post.id !== a.id) };
    case "workflow":
      return updateWorkCycle(s, a.id, task => transitionTask(task, a.stage, a.actor, a.at, a.reason, a.actualHours), a.at);
    case "comment":
      return mapTask(s, a.id, task => ({ ...task, comments: [...(task.comments ?? []).filter(comment => comment.id !== a.comment.id), a.comment] }));
    case "load":
      return { ...migrateHubs(a.state), sessionReady: true };
    case "createTask":
      return { ...s, tasks: [a.task, ...s.tasks.filter((t) => t.id !== a.task.id)] };
    case "upsertTask":
      return {
        ...s,
        tasks: s.tasks.some((t) => t.id === a.task.id)
          ? s.tasks.map((t) => (t.id === a.task.id ? a.task : t))
          : [a.task, ...s.tasks],
      };
    case "removeTask":
      return { ...s, tasks: s.tasks.filter((t) => t.id !== a.id) };
    case "updateTask":
      return mapTask(s, a.id, (t) => ({ ...t, ...a.patch }));
    case "updateDna":
      return mapTask(s, a.id, (t) => ({ ...t, dna: a.dna, remainingHours: a.dna.effortHours }));
    case "reject":
      return { ...s, decisions: [a.decision, ...s.decisions.filter((d) => d.id !== a.decision.id)] };
    case "assign": {
      if (a.assignments.length !== 1) return s;
      const freelancer = s.members.find(member => member.id === a.assignments[0].memberId)?.employmentType === "freelancer";
      const current = s.tasks.find(task => task.id === a.id);
      if (current?.pendingHandover) {
        if (current.replacementOffer || current.assignments.some(assignment => assignment.memberId === a.assignments[0].memberId)) return s;
        if (freelancer) return mapTask(s, a.id, task => ({ ...task, replacementOffer: { assignments: a.assignments, decision: a.decision } }));
        return { ...mapTask(s, a.id, task => commitHandover(task, a.assignments, "Manager", a.decision.decidedAt)), decisions: [a.decision, ...s.decisions.filter(decision => decision.id !== a.decision.id)] };
      }
      return {
        ...mapTask(s, a.id, (t) => ({ ...t, status: freelancer ? "menunggu" : "berjalan", workStage: "todo", proposal: freelancer, responseReason: undefined, assignments: a.assignments })),
        decisions: [{ ...a.decision, offer: freelancer }, ...s.decisions.filter((d) => d.id !== a.decision.id)],
      };
    }
    case "setStatus":
      return mapTask(s, a.id, (t) => ({
        ...t,
        status: a.status,
        proposal: false,
        workStage: a.status === "selesai" ? "done" : a.status === "berjalan" ? "doing" : "todo",
        responseReason: a.reason ?? t.responseReason,
        assignments: a.status === "belum" ? [] : t.assignments,
        remainingHours: a.status === "selesai" ? 0 : t.remainingHours,
      }));
    case "saveDivision": {
      const divisions = (s.divisions ?? []).filter((name) => name !== a.previous);
      return {
        ...s,
        divisions: [...divisions, a.name],
        managementScopes: s.managementScopes?.map(scope=>scope.division===a.previous ? {...scope,division:a.name} : scope),
        teams: s.teams?.map(team => team.division===a.previous ? {...team,division:a.name} : team),
        departments: s.departments?.map(hub => hub.name === a.previous ? { ...hub, name: a.name } : hub),
        members: a.previous ? s.members.map((member) => member.division?.trim() === a.previous ? { ...member, division: a.name } : member) : s.members,
      };
    }
    case "requestTaskChange":
      return { ...mapTask(s, a.id, (task) => ({ ...task, changeRequest: { memberId: a.memberId, reason: a.reason, status: "pending" } })), hrRequests: [a.request, ...(s.hrRequests ?? [])] };
    case "saveDevelopmentGoal": {
      const identity = recordIdentity(a.key);
      if (DATA_MODE !== "mock" || !identity || identity.start > a.month) return s;
      const member = s.members.find(item => item.id === identity.owner);
      if (identity.scope === "individual" && (!member || member.employmentType === "freelancer")) return s;
      const old = s.hrFollowUps?.development[a.key];
      const people = identity.scope === "division"
        ? s.members.filter(person => groupIdentity(person, "division").key === identity.owner)
        : [];
      const related = a.targetKey ? s.hrFollowUps?.development[a.targetKey] : undefined;
      if (identity.scope === "division") {
        const limit = divisionEmployees(people).length;
        if (!Number.isInteger(a.draft.target) || a.draft.target < 1 || !validDevelopmentLevel(a.draft.level) ||
            (a.draft.target !== old?.target && a.draft.target > limit)) return s;
        const requiresCriteria = a.submit || (a.draft.divisionPopulation === "employees" && a.draft.published === true);
        if (requiresCriteria && !a.draft.evidence.trim()) return s;
      } else if (a.targetKey && (!member || a.draft.kind === "career" ||
          !targetBelongsToMember(member, a.targetKey, related, a.month))) {
        return s;
      }
      const draft = related ? { ...a.draft, competencyId: related.competencyId, level: related.level } : a.draft;
      if (draft.kind === "competency" && (!validDevelopmentLevel(draft.level) ||
          !s.competencies.some(skill => skill.id === draft.competencyId))) return s;
      let next = reducer(s, { type: "hrFollowUp", section: "development", key: a.key, draft });
      const previous = next.hrDevelopment ?? emptyDevelopmentCycles;
      const decisions = previous.decisions?.[a.key] ?? [];
      const cycles: DevelopmentCycles = { ...previous, decisions: { ...previous.decisions, [a.key]: [
        ...decisions, { at: a.at, draft, targetKey: a.targetKey, submitted: a.submit },
      ] } };
      next = { ...next, hrDevelopment: cycles };
      if (identity.scope === "division") {
        const snapshot = cycles.targets[a.key];
        if (draft.published === false || (snapshot && cycleMatches(snapshot, draft))) return next;
        const priorTargets = snapshot ? {
          ...cycles.priorTargets, [a.key]: [...(cycles.priorTargets?.[a.key] ?? []), snapshot],
        } : cycles.priorTargets;
        return { ...next, hrDevelopment: { ...cycles, priorTargets, targets: { ...cycles.targets,
          [a.key]: createDevelopmentCycle(a.cycleId, draft, people) } } };
      }
      if (!member) return next;
      const prior = cycles.plans[a.key] ?? { events: [] };
      const changed = !old || (["kind", "goal", "action", "support", "approach", "evidence", "competencyId", "level"] as const)
        .some(field => old[field] !== draft[field]);
      if (changed) {
        const event = { status: "draft" as const, at: a.at, actor: "HR",
          note: [draft.goal, draft.action, draft.approach, draft.support, draft.evidence, draft.reviewDate].filter(Boolean).join(" · ") };
        next = { ...next, hrDevelopment: { ...cycles, plans: { ...cycles.plans,
          [a.key]: { ...prior, events: [...prior.events, event] } } } };
      }
      const link = prior.target;
      if (a.targetKey !== link?.key || (a.targetKey && developmentRelation(member, a.month, prior, cycles, next.hrFollowUps!.development) === "stale")) {
        next = reducer(next, { type: "linkHrDevelopment", memberId: member.id, month: a.month, goalKey: a.key,
          targetKey: a.targetKey, cycleId: a.cycleId, at: a.at });
      }
      return a.submit ? reducer(next, { type: "advanceHrDevelopment", memberId: member.id, month: a.month, goalKey: a.key,
        step: { kind: "requestAgreement", at: a.at } }) : next;
    }
    case "advanceHrDevelopment": {
      if (DATA_MODE !== "mock") return s;
      const member = s.members.find(item => item.id === a.memberId);
      const key = a.goalKey ?? developmentKey("individual", a.memberId, a.month);
      const identity = recordIdentity(key);
      if (identity?.scope !== "individual" || identity.owner !== a.memberId || identity.start > a.month) return s;
      const drafts = s.hrFollowUps?.development ?? {};
      if (!member || member.employmentType === "freelancer" || !drafts[key]) return s;
      const cycles = s.hrDevelopment ?? emptyDevelopmentCycles;
      const progress = cycles.plans[key] ?? { events: [] };
      if (a.step.kind === "requestAgreement" && !drafts[key].evidence.trim()) return s;
      if (developmentRelation(member, a.month, progress, cycles, drafts) === "stale") return s;
      const minimum = progress.target ? cycles.targets[progress.target.key]?.level :
        drafts[key].kind === "competency" ? drafts[key].level : undefined;
      const allowObservation = drafts[key].kind === "career" && !progress.target;
      const updated = advanceDevelopment(progress, a.step, developmentEvidence(s.tasks, a.memberId), minimum, allowObservation);
      return updated === progress ? s :
        { ...s, hrDevelopment: { ...cycles, plans: { ...cycles.plans, [key]: updated } } };
    }
    case "linkHrDevelopment": {
      if (DATA_MODE !== "mock") return s;
      const member = s.members.find(item => item.id === a.memberId);
      const drafts = s.hrFollowUps?.development ?? {};
      const key = a.goalKey ?? developmentKey("individual", a.memberId, a.month);
      const identity = recordIdentity(key);
      if (identity?.scope !== "individual" || identity.owner !== a.memberId || identity.start > a.month) return s;
      if (!member || member.employmentType === "freelancer" || !drafts[key]) return s;
      const cycles = s.hrDevelopment ?? emptyDevelopmentCycles;
      const progress = cycles.plans[key];
      if (!a.targetKey) {
        if (!progress?.target) return s;
        return { ...s, hrDevelopment: { ...cycles, plans: { ...cycles.plans,
          [key]: { events: [...progress.events, { status: "draft", at: a.at, note: "Tautan target dilepas." }] },
        } } };
      }
      const division = groupIdentity(member, "division").key;
      const draft = drafts[a.targetKey];
      if (drafts[key].kind === "career" || !draft || !targetBelongsToMember(member, a.targetKey, draft, a.month)) return s;
      if (drafts[key].kind === "competency" && !s.competencies.some(skill => skill.id === draft.competencyId)) return s;
      const prior = cycles.targets[a.targetKey];
      const cycle = prior && cycleMatches(prior, draft) ? prior : createDevelopmentCycle(a.cycleId, draft,
        s.members.filter(item => groupIdentity(item, "division").key === division));
      if (progress?.target?.cycleId === cycle.id && progress.target.key === a.targetKey) return s;
      const next = reducer(s, { type: "hrFollowUp", section: "development", key,
        draft: { ...drafts[key], competencyId: draft.competencyId, level: draft.level } });
      const priorTargets = prior && prior !== cycle ? {
        ...cycles.priorTargets, [a.targetKey]: [...(cycles.priorTargets?.[a.targetKey] ?? []), prior],
      } : cycles.priorTargets;
      return { ...next, hrDevelopment: {
        ...cycles, priorTargets, targets: { ...cycles.targets, [a.targetKey]: cycle },
        plans: { ...cycles.plans, [key]: {
          target: { key: a.targetKey, cycleId: cycle.id },
          events: [...progress?.events ?? [], { status: "draft", at: a.at, note: "Rencana ditautkan ke target divisi." }],
        } },
      } };
    }
    case "saveHrOnboarding":
      if (DATA_MODE !== "mock" || !onboardingDates(a.plan.startDate) ||
          !s.members.some(member => member.id === a.memberId && member.employmentType !== "freelancer")) return s;
      return { ...s, hrOnboarding: { ...s.hrOnboarding, [a.memberId]: a.plan } };
    case "postHrMessage":
      return { ...s, hrRequests: s.hrRequests?.map(request => request.id === a.id ? appendHrMessage(request, a.message) : request) };
    case "handleHrRequest":
      return { ...s, hrRequests: (s.hrRequests ?? []).map(request => request.id === a.id ? { ...request, read: true, handled: true } : request) };
    case "readHrRequest":
      return { ...s, hrRequests: (s.hrRequests ?? []).map((request) => request.id === a.id ? { ...request, read: true } : request) };
    case "performanceConfig":
      return { ...s, performanceConfig: a.config };
    case "savePerformanceReview":
      return { ...s, performanceReviews: [...(s.performanceReviews ?? []), a.review] };
    case "setHrSettings":
      return { ...s, hrSettings: { weeklyHours: a.weeklyHours, reserveHours: a.reserveHours } };
    case "placeMembers":
      return { ...s, members: s.members.map((member) => a.ids.includes(member.id) ? { ...member, division: a.division, team: a.team ?? (member.division === a.division ? member.team : "") } : member) };
    case "upsertMember":
      return {
        ...s,
        members: s.members.some((m) => m.id === a.member.id)
          ? s.members.map((m) => (m.id === a.member.id ? a.member : m))
          : [...s.members, a.member],
      };
    case "addCompetency":
    case "upsertCompetency":
      return {
        ...s,
        competencies: s.competencies.some((c) => c.id === a.competency.id)
          ? s.competencies.map((c) => (c.id === a.competency.id ? a.competency : c))
          : [...s.competencies, a.competency],
      };
    case "removeCompetency":
      return { ...s, competencies: s.competencies.filter((c) => c.id !== a.id) };
    case "addProject":
    case "upsertProject":
      return {
        ...s,
        projects: s.projects.some((p) => p.id === a.project.id)
          ? s.projects.map((p) => (p.id === a.project.id ? a.project : p))
          : [...s.projects, a.project],
      };
    case "removeProject":
      return { ...s, projects: s.projects.filter((p) => p.id !== a.id) };
    case "settings":
      return { ...s, settings: a.settings };
    case "readAll":
      return { ...s, readNotifications: [...new Set([...s.readNotifications, ...a.ids])] };
    case "startFlow":
      return s.flowStart[a.id] ? s : { ...s, flowStart: { ...s.flowStart, [a.id]: a.at } };
  }
}

function updateWorkCycle(state: DemoState, id: string, update: (task: Task) => Task, at: string): DemoState {
  const before = state.tasks.find(task => task.id === id);
  if (!before) return state;
  const updated = update(before);
  if (updated === before) return state;
  const next = before.status !== "selesai" ? recurringTask(updated, nextTaskId(state.tasks), at) : undefined;
  const result = mapTask(state, id, () => next ? { ...updated, nextOccurrenceId: next.id } : updated);
  return next ? { ...result, tasks: [next, ...result.tasks] } : result;
}

export function reduceWorkspace(state: DemoState, action: Action): DemoState {
  if (action.type === "authorized") {
    const { account, action: next } = action;
    if (next.type === "authorized") return state;
    if (["setDivisionManager", "saveDivision"].includes(next.type) && account?.role !== "hr") throw new Error("Susunan tim dan Manager hanya diatur HR.");
    if (next.type === "setDivisionManager") {
      if (next.scope.managerEmail && state.managementScopes?.some(s => s.division !== next.scope.division && s.managerEmail.toLowerCase() === next.scope.managerEmail.toLowerCase())) throw new Error("Manager sudah memegang divisi lain. Lepaskan penugasan divisi sebelumnya terlebih dahulu.");
    }
    if (next.type === "saveTeam") {
      if (account?.role !== "hr" && managedDivision(account,state.managementScopes) !== next.division) throw new Error("Tim harus berada dalam divisi Anda.");
      const name=next.name.trim();
      if (!name || name.length>100 || state.teams?.some(t=>t.division===next.division && t.name!==next.previous && t.name.toLowerCase()===name.toLowerCase())) throw new Error("Nama tim kosong atau sudah digunakan.");
      if (next.previous && !state.teams?.some(t=>t.division===next.division && t.name===next.previous)) throw new Error("Tim tidak ditemukan.");
      return reduceWorkspace(state,{...next,name});
    }
    if (next.type === "placeMembers" && account?.role !== "hr") {
      const division=managedDivision(account,state.managementScopes);
      if (!division || next.division!==division || !next.team || !state.teams?.some(t=>t.division===division && t.name===next.team) || !next.ids.length || next.ids.some(id=>!state.members.some(m=>m.id===id && m.access==="anggota" && managesMember(account,m,state.managementScopes)))) throw new Error("Anggota dan tim tujuan harus berada dalam divisi Anda.");
    }
    if (next.type === "upsertMember" && account?.role === "manager") {
      const previous=state.members.find(member=>member.id===next.member.id);
      if (!previous || ["team","division","email","name","employmentType"].some(key=>previous[key as keyof Member]!==next.member[key as keyof Member])) throw new Error("Data kepegawaian hanya diatur HR.");
    }
    if (account?.role === "manager" && "memberId" in next && typeof next.memberId === "string" && !state.members.some(m=>m.id===next.memberId && managesMember(account,m,state.managementScopes))) throw new Error("Anggota berada di luar divisi Anda.");
    if (next.type === "upsertMember" && account?.role === "manager" && !state.members.some(m=>m.id===next.member.id && managesMember(account,m,state.managementScopes))) throw new Error("Anggota berada di luar divisi Anda.");
    if (next.type === "decideWorkRequest" && account?.role === "manager") {
      const request=state.workRequests?.find(r=>r.id===next.id);
      if (!request || request.requesterEmail!==account.email && !state.members.some(m=>m.email===request.requesterEmail && managesMember(account,m,state.managementScopes))) throw new Error("Permintaan berada di luar divisi Anda.");
      const result=reduceWorkspace(state,next);
      return {...result,tasks:result.tasks.map(t=>state.tasks.some(old=>old.id===t.id) ? t : {...t,division:managedDivision(account,state.managementScopes),managerEmail:account.email})};
    }
    if ((next.type === "addProject" || next.type === "upsertProject") && account?.role === "manager") {
      const division=managedDivision(account,state.managementScopes);
      const previous=state.projects.find(p=>p.id===next.project.id);
      if (!division || next.project.division && next.project.division!==division || previous && previous.division!==division && !state.tasks.some(t=>t.projectId===previous.id && managesTask(account,t,state.members,state.managementScopes))) throw new Error("Pekerjaan harus berada dalam divisi Anda.");
      return reduceWorkspace(state,{...next,project:{...next.project,division}});
    }
    if (next.type === "resolution") return changeResolution(state,next.operation,account);
    if (next.type === "postHrMessage") {
      const request = state.hrRequests?.find(item => item.id === next.id);
      if (!request || !account) return state;
      if (next.message.kind === "question" ? account.role !== "hr" : !ownHrRequest(request, account.email)) return state;
    }
    if ((next.type === "saveDevelopmentGoal" || next.type === "saveHrOnboarding" || next.type === "linkHrDevelopment" || next.type === "advanceHrDevelopment") && account?.role !== "hr") return state;
    if ((next.type === "handleHrRequest" || next.type === "readHrRequest") && account?.role !== "hr") return state;
    const task = "id" in next ? state.tasks.find(task => task.id === next.id) : undefined;
    if (account?.role === "manager" && task && ["assign","updateDna","removeTask","updateTask","reviewWork","setStatus","comment"].includes(next.type) && !managesTask(account,task,state.members,state.managementScopes)) throw new Error("Tugas berada di luar divisi Anda.");
    if (next.type === "assign" && (!task || !canAssignMembers(account,task,next.assignments.map(a=>a.memberId),state.members,state.managementScopes))) throw new Error("Penerima harus berasal dari divisi Anda.");
    if (next.type === "assign") {
      const result=reduceWorkspace(state,next);
      return {...result,tasks:result.tasks.map(item=>item.id===next.id ? {...item,managerEmail:account!.email} : item)};
    }
    if (next.type === "updateTask" && (next.patch.managerEmail !== undefined || next.patch.assignments && (!task || !canAssignMembers(account,task,next.patch.assignments.map(a=>a.memberId),state.members,state.managementScopes)))) throw new Error("Perubahan penerima atau pemilik tugas tidak diizinkan.");
    if (next.type === "createTask") {
      const created={...next.task, division:managedDivision(account,state.managementScopes),managerEmail:account?.email};
      if (next.task.division && next.task.division!==created.division) throw new Error("Tugas berada di luar divisi Anda.");
      if (!canAssignMembers(account,created,created.assignments.map(a=>a.memberId),state.members,state.managementScopes)) throw new Error("HR belum menetapkan divisi Anda, atau penerima di luar divisi.");
      return reduceWorkspace(state,{...next,task:created});
    }
    if (next.type === "setStatus") {
      if (!task || !account || account.role === "hr" || next.status === "selesai") return state;
      if (account.role !== "manager" && !(task.status === "menunggu" && task.assignments.some(a => a.memberId === account.memberId) && (next.status === "berjalan" || next.status === "belum"))) return state;
    }
    if (["assign", "updateDna", "createTask", "removeTask", "decideWorkRequest"].includes(next.type) && account?.role !== "manager") return state;
    if (next.type === "workflow" && (!task || !canExecuteTask(task, account))) return state;
    if (next.type === "reviewWork" && (!task || !canReviewTask(task, account))) return state;
    if (next.type === "updateTask" && (!task || !canPatchTask(task, next.patch, account))) return state;
    return reduceWorkspace(state, next);
  }
  const reduced = reducer(state, action);
  const next = reduced.tasks !== state.tasks ? { ...reduced, tasks: aggregateContainers(reduced.tasks, NOW) } : reduced;
  if (next.members !== state.members || next.divisions !== state.divisions) {
    return { ...next, departments: syncDepartments(next.departments ?? [], next.divisions ?? [], next.members) };
  }
  return next;
}

const KEY = "pantara-workspace-v1";

interface WorkspaceMeta {
  organization: Organization | null;
  period: WorkPeriod | null;
  periods: WorkPeriod[];
  serverNotifications: ServerNotice[];
  today: string;
  now: string;
  loading: boolean;
  error: string | null;
  reload: (periodId?: string) => Promise<void>;
  setPeriod: (periodId: string) => Promise<void>;
  markNoticeRead: (id: string) => Promise<void>;
  markAllNoticesRead: (ids: string[]) => Promise<void>;
}

const DemoContext = createContext<{
  state: DemoState;
  dispatch: (a: Action) => void;
  meta: WorkspaceMeta;
} | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const session = useSession();
  const [state, dispatch] = useReducer(reduceWorkspace, INITIAL);
  const mockReady = DATA_MODE !== "mock" || Boolean(state.sessionReady);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [period, setPeriodState] = useState<WorkPeriod | null>(null);
  const [periods, setPeriods] = useState<WorkPeriod[]>([]);
  const [serverNotifications, setServerNotifications] = useState<ServerNotice[]>([]);
  // Mode mock memakai jam seed (NOW) supaya tenggat contoh tetap relevan; mode api memakai jam server (boot.today).
  const [today, setToday] = useState<string>(() => NOW.slice(0, 10));
  const [now, setNow] = useState<string>(() => NOW);
  const [loading, setLoading] = useState<boolean>(DATA_MODE === "api");
  const [error, setError] = useState<string | null>(null);
  const selectedPeriodRef = useRef<string | undefined>(undefined);
  const flowStartRef = useRef<Record<string, number>>(state.flowStart);

  useEffect(() => {
    flowStartRef.current = state.flowStart;
  }, [state.flowStart]);

  const reload = useCallback(
    async (periodId?: string) => {
      if (DATA_MODE !== "api") return;
      if (!session) {
        dispatch({ type: "load", state: API_EMPTY });
        setOrganization(null);
        setPeriodState(null);
        setPeriods([]);
        setServerNotifications([]);
        setLoading(false);
        setError(null);
        return;
      }
      const targetPeriod = periodId ?? selectedPeriodRef.current;
      selectedPeriodRef.current = targetPeriod;
      try {
        setError(null);
        const [boot, notifs] = await Promise.all([
          api.workspace.bootstrap(targetPeriod),
          api.analytics.notifications(targetPeriod).catch(() => ({ notifications: [] as ServerNotice[] })),
        ]);
        const resolutionPlans = boot.resolutionPlans ?? await resolutionApi.list().catch((error: unknown) => {
          // Backend Corporate-First yang belum mendukung penyesuaian tetap menyediakan data ruang kerja.
          if (error instanceof ApiError && error.status === 404) return [];
          throw error;
        });
        syncSessionEmployment(boot.members?.find(member => member.id === session.memberId));
        setOrganization(boot.organization);
        setPeriodState(boot.period);
        setPeriods(boot.periods ?? []);
        setToday(boot.today);
        setNow(boot.now);
        setServerNotifications(notifs.notifications ?? []);
        dispatch({
          type: "load",
          state: {
            tasks: boot.tasks ?? [],
            resolutionPlans,
            members: boot.members ?? [],
            managementScopes: boot.managementScopes ?? [],
            divisionManagementVersion: 1,
            teams: boot.teams ?? [],
            divisions: boot.divisions ?? [],
            departments: boot.departments,
            announcements: boot.announcements ?? [],
            hubDirectory: boot.hubDirectory ?? [],
            hrFollowUps: boot.hrFollowUps,
            hrSettings: boot.hrSettings,
            hrRequests: boot.hrRequests ?? [],
            performanceConfig: boot.performanceConfig,
            performanceReviews: boot.performanceReviews ?? [],
            projects: boot.projects ?? [],
            competencies: boot.competencies ?? [],
            decisions: boot.decisions ?? [],
            settings: boot.settings ?? DEFAULT_SETTINGS,
            readNotifications: (notifs.notifications ?? []).filter((n) => n.read).map((n) => n.id),
            flowStart: flowStartRef.current,
          },
        });
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Gagal memuat data ruang kerja.");
      } finally {
        setLoading(false);
      }
    },
    [session],
  );

  const setPeriod = useCallback(
    async (periodId: string) => {
      selectedPeriodRef.current = periodId;
      await reload(periodId);
    },
    [reload],
  );

  const markNoticeRead = useCallback(async (id: string) => {
    dispatch({ type: "readAll", ids: [id] });
    if (DATA_MODE !== "api") return;
    setServerNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      await api.analytics.markNotificationRead(id);
    } catch {
      // Biarkan UI responsif; SSE/reload menyinkronkan ulang nanti
    }
  }, []);

  const markAllNoticesRead = useCallback(async (ids: string[]) => {
    dispatch({ type: "readAll", ids });
    if (DATA_MODE !== "api") return;
    setServerNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      await api.analytics.markAllNotificationsRead(selectedPeriodRef.current);
    } catch {
      // Abaikan gangguan sementara
    }
  }, []);

  // Mode mock: simpan state ke sessionStorage seperti M0
  useEffect(() => {
    if (DATA_MODE !== "mock") return;
    try {
      const saved = sessionStorage.getItem(KEY);
      dispatch({ type: "load", state: saved ? JSON.parse(saved) as DemoState : INITIAL });
    } catch {
      /* sessionStorage tidak tersedia */
      dispatch({ type: "load", state: INITIAL });
    }
  }, []);

  useEffect(() => {
    if (DATA_MODE !== "mock" || !mockReady) return;
    if (state === INITIAL) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* abaikan */
    }
  }, [state, mockReady]);

  // Mode API: muat bootstrap saat sesi aktif & buka stream SSE notifikasi real-time
  useEffect(() => {
    if (DATA_MODE !== "api") return;
    if (!session) {
      selectedPeriodRef.current = undefined;
      queueMicrotask(() => {
        setLoading(false);
        setOrganization(null);
        setPeriodState(null);
        setPeriods([]);
        setServerNotifications([]);
        dispatch({ type: "load", state: API_EMPTY });
      });
      return;
    }
    queueMicrotask(() => {
      setLoading(true);
      void reload(selectedPeriodRef.current);
    });

    if (typeof EventSource === "undefined") return;
    let closed = false;
    let refreshTimer: number | null = null;
    let lastNoticeSig: string | null = null;
    const es = new EventSource("/api/v1/notifications/stream", { withCredentials: true });
    const scheduleSync = () => {
      if (closed || refreshTimer !== null) return;
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        if (!closed) void reload(selectedPeriodRef.current);
      }, 250);
    };
    const onNotifications = (evt: MessageEvent) => {
      try {
        const parsed = JSON.parse(String(evt.data || "{}")) as { notifications?: ServerNotice[] };
        const list = parsed.notifications ?? [];
        const sig = list.map((n) => `${n.id}:${n.read ? 1 : 0}`).join("|");
        setServerNotifications(list);
        if (lastNoticeSig !== null && lastNoticeSig !== sig) {
          scheduleSync();
        }
        lastNoticeSig = sig;
      } catch {
        scheduleSync();
      }
    };
    es.addEventListener("notifications", onNotifications as EventListener);
    es.addEventListener("notification", scheduleSync);
    es.addEventListener("task_updated", scheduleSync);
    es.addEventListener("hub_updated", scheduleSync);
    es.addEventListener("hr_updated", scheduleSync);
    es.addEventListener("period_updated", scheduleSync);
    es.addEventListener("workspace_updated", scheduleSync);
    es.addEventListener("member_updated", scheduleSync);
    es.addEventListener("resolution_updated", scheduleSync);
    es.addEventListener("canvas_updated", scheduleSync);
    es.addEventListener("message", scheduleSync);
    return () => {
      closed = true;
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      es.close();
    };
  }, [session, reload]);

  const meta = useMemo<WorkspaceMeta>(
    () => ({
      organization,
      period,
      periods,
      serverNotifications,
      today,
      now,
      loading,
      error,
      reload,
      setPeriod,
      markNoticeRead,
      markAllNoticesRead,
    }),
    [
      organization,
      period,
      periods,
      serverNotifications,
      today,
      now,
      loading,
      error,
      reload,
      setPeriod,
      markNoticeRead,
      markAllNoticesRead,
    ],
  );

  const authorizedDispatch = useCallback((action: Action) => {
    dispatch(DATA_MODE === "mock" ? { type: "authorized", account: session, action } : action);
  }, [session]);
  const value = useMemo(() => ({ state, dispatch: authorizedDispatch, meta }), [state, authorizedDispatch, meta]);
  return <DemoContext.Provider value={value}>{mockReady ? children : <div className="answer-skeleton" role="status" aria-label="Memuat ruang kerja"><div /><div /><div /></div>}</DemoContext.Provider>;
}

export function useDemo() {
  const account = useSession();
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo harus dipakai di dalam DemoProvider");
  const { state, dispatch, meta } = ctx;
  const names = useMemo(() => Object.fromEntries(state.competencies.map((c) => [c.id, c.name])), [state.competencies]);
  const division = managedDivision(account,state.managementScopes);
  const visibleMembers = account?.role === "manager" ? state.members.filter(m => division && m.division === division) : state.members;
  const visibleTasks = account?.role === "manager" ? state.tasks.filter(t => managesTask(account,t,state.members,state.managementScopes) && (!t.departmentId || state.departments?.some(h=>h.id===t.departmentId && h.name===division))) : state.tasks;
  const members = useMemo(() => visibleMembers.map(member => withWorkPolicy(member, state.hrSettings)), [visibleMembers, state.hrSettings]);
  const assignableMembers = useMemo(() => members.filter(member=>member.access==="anggota" && managesMember(account,member,state.managementScopes)), [members,account,state.managementScopes]);
  const canManageTask = useCallback((task: Task) => managesTask(account,task,members,state.managementScopes), [account,members,state.managementScopes]);
  const memberById = useCallback((id: string) => members.find((m) => m.id === id), [members]);
  const taskById = useCallback((id: string) => visibleTasks.find((t) => t.id === id), [visibleTasks]);
  const projectById = (id: string) => projects.find(p=>p.id===id);
  const projects = account?.role === "manager" ? state.projects.filter(p => p.division === division || visibleTasks.some(t => t.projectId === p.id)) : state.projects;
  return { ...state, division, projects, managementScopes: account?.role === "manager" ? state.managementScopes?.filter(s=>s.division===division) : state.managementScopes,
    decisions: account?.role === "manager" ? state.decisions.filter(d=>visibleTasks.some(t=>t.id===d.taskId)) : state.decisions,
    resolutionPlans: account?.role === "manager" ? state.resolutionPlans?.filter(p=>visibleTasks.some(t=>t.id===p.input.taskId)) : state.resolutionPlans,
    workRequests: account?.role === "manager" ? state.workRequests?.filter(r=>r.requesterEmail===account.email || members.some(m=>m.email===r.requesterEmail)) : state.workRequests,
    departments: account?.role === "manager" ? state.departments?.filter(h=>h.name===division) : state.departments,
    teams: account?.role === "manager" ? state.teams?.filter(t=>t.division===division) : state.teams,
    divisions: account?.role === "manager" ? (division ? [division] : []) : state.divisions,
    tasks: visibleTasks.filter(task => !task.isContainer), taskContainers: visibleTasks.filter(task => task.isContainer), members, assignableMembers, canManageTask, ...meta, dispatch, names, memberById, taskById, projectById };
}
