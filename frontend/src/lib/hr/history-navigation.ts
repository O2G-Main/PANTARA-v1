/** Open a saved team report inside its division and retain the original team draft key. */
export function historyParams(query: URLSearchParams) {
  const next = new URLSearchParams(query);
  if (next.get("group") !== "team") return next;

  next.set("group", "division");
  const teamKey = next.get("groupKey") ?? "";
  next.delete("groupKey");
  next.delete("teamKey");
  try {
    const pair: unknown = JSON.parse(teamKey);
    if (Array.isArray(pair) && pair.length === 2 && pair.every(value => value === null || typeof value === "string")) {
      next.set("groupKey", JSON.stringify(pair[0]));
      next.set("teamKey", teamKey);
    }
  } catch {
    // Older bookmarks without a valid selection open the division overview.
  }
  return next;
}

export function historyHref(params: URLSearchParams, changes: Record<string, string>) {
  const next = new URLSearchParams(params);
  for (const [key, value] of Object.entries(changes)) {
    if (value) next.set(key, value);
    else next.delete(key);
  }
  return "/hr/riwayat?" + next;
}
