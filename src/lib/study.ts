import type { Session } from "@/lib/store";

export const DAY_MS = 86_400_000;

export function toISO(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function fromISO(iso: string): Date {
  return new Date(`${iso}T00:00:00`);
}

export function isISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** Study sessions may be dated today or earlier; returns the message to show, or "" when the date is allowed. */
export function sessionDateError(date: string, today: string): string {
  if (!date) return "Choose the date you studied.";
  if (!isISODate(date)) return "Enter a valid calendar date.";
  if (today && date > today) return "Study sessions cannot be dated in the future. Choose today or an earlier date.";
  return "";
}

/** Exams may be dated today or later; returns the message to show, or "" when the date is allowed. */
export function examDateError(date: string, today: string): string {
  if (!isISODate(date)) return "Choose a valid exam date.";
  if (today && date < today) return "Exam date cannot be in the past. Choose today or a later date.";
  return "";
}

/** Keeps a From/To range in order: the end that was just picked wins and the other end follows it. */
export function orderedRange(from: string, to: string, changed: "from" | "to"): { from: string; to: string } {
  if (!from || !to || from <= to) return { from, to };
  return changed === "from" ? { from, to: from } : { from: to, to };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Shows a saved date as day, month name, year (17 Dec 2026) so day and month cannot be confused. */
export function formatDisplayDate(iso: string): string {
  if (!isISODate(iso)) return iso;
  const [year, month, day] = iso.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1] ?? month} ${year}`;
}

export function addDays(iso: string, amount: number): string {
  const date = fromISO(iso);
  date.setDate(date.getDate() + amount);
  return toISO(date);
}

export function daysBetween(start: string, end: string): number {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS);
}

/** The rolling seven-day window: today and the six preceding calendar days. */
export function rollingDays(today: string, count = 7): string[] {
  return Array.from({ length: count }, (_, index) => addDays(today, index - count + 1));
}

export function minutesOn(sessions: Session[], date: string): number {
  return sessions.reduce((total, session) => total + (session.date === date ? session.minutes : 0), 0);
}

export function weekMinutes(sessions: Session[], today: string): number {
  const days = new Set(rollingDays(today));
  return sessions.reduce((total, session) => total + (days.has(session.date) ? session.minutes : 0), 0);
}

export function formatDuration(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const mins = safe % 60;
  if (!hours) return `${mins}m`;
  return mins ? `${hours}h ${mins}m` : `${hours}h`;
}

export function goalProgress(minutes: number, goalHours: number): number {
  if (goalHours <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((minutes / (goalHours * 60)) * 100)));
}

export function remainingMinutes(minutes: number, goalHours: number): number {
  return Math.max(0, Math.ceil(goalHours * 60 - minutes));
}

export interface DayProgress {
  date: string;
  label: string;
  shortDate: string;
  minutes: number;
}

export function weeklyProgress(sessions: Session[], today: string): DayProgress[] {
  const names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return rollingDays(today).map((date) => ({
    date,
    label: names[fromISO(date).getDay()] ?? date,
    shortDate: date.slice(5).split("-").toReversed().join("/"),
    minutes: minutesOn(sessions, date),
  }));
}

export interface SubjectStat {
  subject: string;
  totalMinutes: number;
  weekMinutes: number;
  count: number;
  averageConfidence: number;
  lastStudied: string;
}

export function subjectStats(sessions: Session[], today: string): SubjectStat[] {
  const days = new Set(rollingDays(today));
  const subjects = [...new Set(sessions.map((session) => session.subject))].toSorted((a, b) => a.localeCompare(b));
  return subjects.map((subject) => {
    const matching = sessions.filter((session) => session.subject === subject);
    const totalMinutes = matching.reduce((sum, session) => sum + session.minutes, 0);
    return {
      subject,
      totalMinutes,
      weekMinutes: matching.reduce((sum, session) => sum + (days.has(session.date) ? session.minutes : 0), 0),
      count: matching.length,
      averageConfidence: matching.reduce((sum, session) => sum + session.confidence, 0) / matching.length,
      lastStudied: matching.map((session) => session.date).toSorted().at(-1) ?? "",
    };
  });
}

export interface NeglectedSubject {
  subject: string;
  days: number;
  lastStudied: string;
}

export function neglectedSubjects(sessions: Session[], today: string): NeglectedSubject[] {
  return subjectStats(sessions, today)
    .map((stat) => ({ subject: stat.subject, lastStudied: stat.lastStudied, days: daysBetween(stat.lastStudied, today) }))
    .filter((item) => item.days >= 3)
    .toSorted((a, b) => b.days - a.days || a.subject.localeCompare(b.subject));
}

export function leastStudiedSubject(sessions: Session[], today: string): SubjectStat | null {
  const stats = subjectStats(sessions, today);
  if (stats.length < 2) return null;
  return stats.toSorted((a, b) => a.weekMinutes - b.weekMinutes || a.subject.localeCompare(b.subject))[0] ?? null;
}

export function lowConfidenceSubjects(sessions: Session[], today: string): SubjectStat[] {
  return subjectStats(sessions, today).filter((stat) => stat.averageConfidence < 3);
}

export interface Streaks {
  current: number;
  best: number;
}

export function calculateStreaks(sessions: Session[], today: string): Streaks {
  const dates = [...new Set(sessions.map((session) => session.date).filter((date) => date <= today))].toSorted();
  if (!dates.length) return { current: 0, best: 0 };
  let best = 1;
  let run = 1;
  for (let index = 1; index < dates.length; index += 1) {
    const previous = dates[index - 1];
    const current = dates[index];
    if (previous && current && daysBetween(previous, current) === 1) {
      run += 1;
      best = Math.max(best, run);
    } else run = 1;
  }
  const latest = dates.at(-1) ?? "";
  let current = latest === today || latest === addDays(today, -1) ? 1 : 0;
  for (let index = dates.length - 1; index > 0 && current > 0; index -= 1) {
    const newer = dates[index];
    const older = dates[index - 1];
    if (newer && older && daysBetween(older, newer) === 1) current += 1;
    else break;
  }
  return { current, best };
}

export function coachRecommendations(sessions: Session[], goalHours: number, today: string): string[] {
  if (!sessions.length) return ["Add your first study session to unlock personal study guidance."];
  const recommendations: string[] = [];
  const least = leastStudiedSubject(sessions, today);
  const low = lowConfidenceSubjects(sessions, today);
  const neglected = neglectedSubjects(sessions, today);
  const week = weekMinutes(sessions, today);
  const remaining = remainingMinutes(week, goalHours);
  if (least) recommendations.push(`Prioritise ${least.subject}: it has the least study time in your rolling 7-day window (${formatDuration(least.weekMinutes)}).`);
  if (low[0]) recommendations.push(`Review ${low[0].subject} in a short, active-recall session; its average confidence is ${low[0].averageConfidence.toFixed(1)}/5.`);
  if (neglected[0]) recommendations.push(`Revisit ${neglected[0].subject} next—you last studied it ${neglected[0].days} days ago.`);
  if (remaining > 0) recommendations.push(`You need ${formatDuration(remaining)} more to reach your weekly goal. Split it into manageable focus sessions.`);
  else recommendations.push("Your rolling 7-day goal is complete. Keep momentum with light revision rather than overloading yourself.");
  return recommendations.slice(0, 4);
}

export function sortSessions(sessions: Session[]): Session[] {
  return sessions.toSorted((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}
