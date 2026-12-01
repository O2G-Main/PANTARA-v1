/** The six reporting months in chart order, including months without a review. */
export function monthsEnding(month: string) {
  const end = new Date(month + "-01T12:00:00Z");
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(end);
    date.setUTCMonth(end.getUTCMonth() - 5 + index);
    return date.toISOString().slice(0, 7);
  });
}
