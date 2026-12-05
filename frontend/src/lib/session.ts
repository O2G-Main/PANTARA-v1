"use client";

import { useSyncExternalStore } from "react";
import { api, DATA_MODE, type AuthUser, type NotifyPrefs } from "@/lib/api";
import type { Employment, Member } from "./demo/types";
import { ROLE_LABELS, roleFromAccess, type AccessRole } from "./roles";

export interface Account {
  id?: string;
  organizationId?: string;
  email: string;
  name: string;
  title: string;
  initials: string;
  role: AccessRole;
  home: "/dashboard" | "/saya" | "/hr";
  memberId?: string;
  notifyPrefs?: NotifyPrefs;
}

const KEY = "pantara.session.email";

const MOCK_ACCOUNTS: Record<string, Account> = {
  "manager.ops@pantara.id": {
    email: "manager.ops@pantara.id", name: "Dina Operasional", title: "Manager Operasional", initials: "DO", role: "manager", home: "/dashboard",
  },
  "manager@pantara.id": {
    email: "manager@pantara.id",
    name: "Krisna Panca",
    title: "Manager",
    initials: "KP",
    role: "manager",
    home: "/dashboard",
  },
  "hr@pantara.id": {
    email: "hr@pantara.id",
    name: "Nadia Putri",
    title: "HR",
    initials: "NP",
    role: "hr",
    home: "/hr",
  },
  "karyawan@pantara.id": {
    email: "karyawan@pantara.id",
    name: "Bima Pradana",
    title: "Karyawan",
    initials: "BP",
    role: "karyawan",
    home: "/saya",
    memberId: "bima",
  },
  "freelance@pantara.id": {
    email: "freelance@pantara.id",
    name: "Hana Kurniawati",
    title: "Freelance",
    initials: "HK",
    role: "freelance",
    home: "/saya",
    memberId: "hana",
  },
};

export function mockManagers(): Account[] {
  return DATA_MODE === "mock" ? Object.values(MOCK_ACCOUNTS).filter(account => account.role === "manager") : [];
}

const MOCK_ALIASES: Record<string, string> = {
  "krisna@pantara.id": "manager@pantara.id",
  "manajer@pantara.id": "manager@pantara.id",
  "bima@pantara.id": "karyawan@pantara.id",
};

const listeners = new Set<() => void>();
let apiAccount: Account | null = null;
let apiReady = DATA_MODE === "mock";
let inflightHydrate: Promise<Account | null> | null = null;

function emit(): void {
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  if (typeof window === "undefined") {
    return () => listeners.delete(fn);
  }
  if (DATA_MODE === "api" && !apiReady && !inflightHydrate) {
    void hydrateSession();
  }
  const onStorage = () => fn();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function authUserToAccount(user: AuthUser, employment?: Employment): Account {
  const role = roleFromAccess(user.role, employment);
  return {
    id: user.id,
    organizationId: user.organizationId,
    email: user.email,
    name: user.name,
    title: ROLE_LABELS[role],
    initials: initialsOf(user.name),
    role,
    home: user.home,
    memberId: user.memberId,
    notifyPrefs: user.notifyPrefs,
  };
}


// Bootstrap supplies employment type, which is absent from the authentication response.
export function syncSessionEmployment(member: Member | undefined): void {
  if (!member || !apiAccount || apiAccount.memberId !== member.id ||
      (apiAccount.role !== "karyawan" && apiAccount.role !== "freelance")) return;
  const role = member.employmentType === "freelancer" ? "freelance" : "karyawan";
  if (apiAccount.role === role) return;
  apiAccount = { ...apiAccount, role, title: ROLE_LABELS[role] };
  emit();
}

export function setSessionUser(user: AuthUser | null): void {
  apiAccount = user ? authUserToAccount(user) : null;
  apiReady = true;
  emit();
}

async function hydrateSession(force = false): Promise<Account | null> {
  if (DATA_MODE !== "api") {
    apiReady = true;
    return readMockAccount();
  }
  if (inflightHydrate && !force) return inflightHydrate;
  inflightHydrate = (async () => {
    try {
      const res = await api.auth.me();
      apiAccount = authUserToAccount(res.user);
      return apiAccount;
    } catch {
      try {
        const refreshed = await api.auth.refresh();
        apiAccount = authUserToAccount(refreshed.user);
        return apiAccount;
      } catch {
        apiAccount = null;
        return null;
      }
    } finally {
      apiReady = true;
      inflightHydrate = null;
      emit();
    }
  })();
  return inflightHydrate;
}

export async function loginWithApi(email: string, password: string, rememberMe: boolean): Promise<Account> {
  const res = await api.auth.login({ email: email.trim().toLowerCase(), password, rememberMe });
  const acc = authUserToAccount(res.user);
  apiAccount = acc;
  apiReady = true;
  emit();
  return acc;
}

export async function registerWithApi(input: {
  orgName: string;
  name: string;
  email: string;
  password: string;
}): Promise<Account> {
  const res = await api.auth.register({
    orgName: input.orgName.trim(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    password: input.password,
  });
  const acc = authUserToAccount(res.user);
  apiAccount = acc;
  apiReady = true;
  emit();
  return acc;
}

export async function acceptInviteWithApi(input: {
  token: string;
  name: string;
  password: string;
}): Promise<Account> {
  const res = await api.auth.acceptInvite({
    token: input.token,
    name: input.name.trim(),
    password: input.password,
  });
  const acc = authUserToAccount(res.user);
  apiAccount = acc;
  apiReady = true;
  emit();
  return acc;
}

export async function logoutSession(): Promise<void> {
  if (DATA_MODE === "api") {
    try {
      await api.auth.logout();
    } catch {
      // Clear local session state even if network call fails
    }
    apiAccount = null;
    apiReady = true;
    emit();
    return;
  }
  clearSession();
}

export function authenticate(email: string, password: string): Account | null {
  const key = email.trim().toLowerCase();
  if (password !== "pantara2026") return null;
  return MOCK_ACCOUNTS[MOCK_ALIASES[key] ?? key] ?? null;
}

function readMockAccount(): Account | null {
  if (typeof window === "undefined") return null;
  const email = localStorage.getItem(KEY) ?? sessionStorage.getItem(KEY);
  return email ? MOCK_ACCOUNTS[MOCK_ALIASES[email] ?? email] ?? null : null;
}

export function saveSession(email: string, remember: boolean): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  (remember ? localStorage : sessionStorage).setItem(KEY, email);
  emit();
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  if (DATA_MODE === "api") {
    apiAccount = null;
    emit();
    return;
  }
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
  emit();
}

export function useSession(): Account | null {
  return useSyncExternalStore(
    subscribe,
    () => (DATA_MODE === "api" ? apiAccount : readMockAccount()),
    () => null,
  );
}

export function useSessionReady(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => (DATA_MODE === "api" ? apiReady : true),
    () => false,
  );
}
