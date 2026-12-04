import { addDays } from "@/lib/calendar";

export const onboardingDays = [30, 60, 90] as const;
export const onboardingOwners = { hr: "HR", manager: "Manajer", member: "Anggota" } as const;

export interface OnboardingStep {
  goal: string;
  action: string;
  owner: keyof typeof onboardingOwners;
  done: boolean;
}

export interface OnboardingPlan {
  startDate: string;
  steps: Record<(typeof onboardingDays)[number], OnboardingStep>;
}

export const onboardingTemplate: OnboardingPlan = {
  startDate: "",
  steps: {
    30: { goal: "Pahami peran dan alur kerja tim", action: "Kenalkan anggota pada tim dan sepakati tugas pertama.", owner: "hr", done: false },
    60: { goal: "Tuntaskan pekerjaan pertama", action: "Tinjau hasil kerja dan bahas hambatan bersama manajer.", owner: "manager", done: false },
    90: { goal: "Sepakati sasaran periode berikutnya", action: "Rangkum hasil onboarding dan usulkan sasaran lanjutan.", owner: "member", done: false },
  },
};

export function onboardingDates(startDate: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || startDate > "9999-10-02") return null;
  const parsed = new Date(startDate);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== startDate) return null;
  return { 30: addDays(startDate, 30), 60: addDays(startDate, 60), 90: addDays(startDate, 90) };
}
