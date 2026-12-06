export interface ApiTaskDna {
  version: number;
  status: "proposal" | "manual_required" | "confirmed";
  model: string | null;
  prompt: string;
  requirements: { competencyId: string; level: 1 | 2 | 3; p: number | null; reviewRequired: boolean }[];
  complexity: 1 | 2 | 3 | null;
  effortSize: "S" | "M" | "L" | "XL" | null;
  effortHours: number | null;
  dependencies: { taskId: string; p: number | null; status: "required" | "review" }[];
  reviewRequired: boolean;
  confirmed: boolean;
}

export interface ConfirmTaskDnaPayload {
  version: number;
  requirements: { competencyId: string; level: 1 | 2 | 3 }[];
  complexity: 1 | 2 | 3;
  effortSize: "S" | "M" | "L" | "XL";
  dependencies: { taskId: string }[];
}

const object = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const integer = (value: unknown, values?: readonly number[]) => Number.isInteger(value) && (!values || values.includes(value as number));
const probability = (value: unknown) => value === null || (typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1);

export function parseTaskDna(value: unknown): ApiTaskDna {
  if (!object(value)) throw new Error("Respons Task DNA tidak valid.");
  const statuses = ["proposal", "manual_required", "confirmed"];
  const sizes = ["S", "M", "L", "XL"];
  if (!integer(value.version) || (value.version as number) < 1 || !statuses.includes(value.status as string) || !(value.model === null || typeof value.model === "string") || typeof value.prompt !== "string" || !Array.isArray(value.requirements) || !Array.isArray(value.dependencies) || !(value.complexity === null || integer(value.complexity, [1, 2, 3])) || !(value.effortSize === null || sizes.includes(value.effortSize as string)) || !(value.effortHours === null || (typeof value.effortHours === "number" && Number.isFinite(value.effortHours))) || typeof value.reviewRequired !== "boolean" || typeof value.confirmed !== "boolean") throw new Error("Respons Task DNA tidak valid.");
  const requirements = value.requirements.map((item) => {
    if (!object(item) || typeof item.competencyId !== "string" || !integer(item.level, [1, 2, 3]) || !probability(item.p) || typeof item.reviewRequired !== "boolean") throw new Error("Respons kebutuhan Task DNA tidak valid.");
    return { competencyId: item.competencyId, level: item.level as 1 | 2 | 3, p: item.p as number | null, reviewRequired: item.reviewRequired };
  });
  const dependencies = value.dependencies.map((item) => {
    if (!object(item) || typeof item.taskId !== "string" || !probability(item.p) || !["required", "review"].includes(item.status as string)) throw new Error("Respons dependensi Task DNA tidak valid.");
    return { taskId: item.taskId, p: item.p as number | null, status: item.status as "required" | "review" };
  });
  return { ...value, requirements, dependencies } as ApiTaskDna;
}

export function buildConfirmTaskDnaPayload(dna: Pick<ApiTaskDna, "version">, requirements: ApiTaskDna["requirements"], complexity: 1 | 2 | 3, effortSize: "S" | "M" | "L" | "XL", dependencies: ApiTaskDna["dependencies"]): ConfirmTaskDnaPayload {
  return { version: dna.version, requirements: requirements.map(({ competencyId, level }) => ({ competencyId, level })), complexity, effortSize, dependencies: dependencies.map(({ taskId }) => ({ taskId })) };
}
