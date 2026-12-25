/**
 * Configurable academic semester progression (Asia/Makassar).
 * Assumes a standard Indonesian polytechnic D4/TRPL calendar:
 *   - Odd semesters (1, 3, 5, 7) start in August (month 8)
 *   - Even semesters (2, 4, 6, 8) start in February (month 2)
 * Caps at `maxSemester` and never automatically claims graduation.
 */
export const ACADEMIC_CONFIG = {
  timezone: "Asia/Makassar",
  startYear: 2025,
  oddStartMonth: 8,
  evenStartMonth: 2,
  maxSemester: 8,
} as const;

export function getSemesterNumber(
  now: Date = new Date(),
  cfg: typeof ACADEMIC_CONFIG = ACADEMIC_CONFIG
): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: cfg.timezone,
    year: "numeric",
    month: "numeric",
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === "year")?.value ?? cfg.startYear);
  const month = Number(parts.find((p) => p.type === "month")?.value ?? cfg.oddStartMonth);

  // Number of completed semester transitions since startYear-oddStartMonth
  const yearOffset = year - cfg.startYear;
  let semester: number;

  if (month >= cfg.oddStartMonth) {
    semester = yearOffset * 2 + 1;
  } else if (month >= cfg.evenStartMonth) {
    semester = yearOffset * 2;
  } else {
    // January belongs to the previous year's odd semester
    semester = (yearOffset - 1) * 2 + 1;
  }

  return Math.max(1, Math.min(cfg.maxSemester, semester));
}
