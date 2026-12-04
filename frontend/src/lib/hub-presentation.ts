import type { hubActivity } from "./demo/hub";

type Events = ReturnType<typeof hubActivity>;
const dayFormat = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" });

/** Keep one task row per WIB date, while retaining every underlying change. */
export function groupHubActivity(events: Events) {
  const groups = new Map<string, { key: string; day: string; title: string; href: string; events: Events }>();
  for (const event of events.toSorted((a, b) => Date.parse(b.at) - Date.parse(a.at) || a.id.localeCompare(b.id))) {
    const day = dayFormat.format(new Date(event.at));
    const key = day + "/" + event.href;
    const group = groups.get(key);
    if (group) group.events.push(event);
    else groups.set(key, { key, day, title: event.title, href: event.href, events: [event] });
  }
  return [...groups.values()];
}
