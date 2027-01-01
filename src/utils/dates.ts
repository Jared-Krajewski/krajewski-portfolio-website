const DAY = 24 * 60 * 60 * 1000;

/** Reads "2026-05-14" as that day here. new Date() would read it as UTC, which is the day before in Portland. */
export const parseDay = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
};

/** "today", "3d", "2w", "7mo" or "1y" */
export const timeSince = (day: string) => {
  const days = Math.floor((Date.now() - parseDay(day).getTime()) / DAY);

  if (days < 1) return "today";
  if (days < 7) return `${days}d`;
  if (days < 30) return `${Math.floor(days / 7)}w`;
  if (days < 365) return `${Math.min(Math.floor(days / 30), 11)}mo`;
  return `${Math.floor(days / 365)}y`;
};
