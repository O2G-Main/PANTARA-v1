const dayFormat = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" });

export function activityDay(at: string) {
  return dayFormat.format(new Date(at));
}
