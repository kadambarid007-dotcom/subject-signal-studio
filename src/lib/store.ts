import { useSyncExternalStore } from "react";

export const SUBJECTS = ["Physics", "Chemistry", "Mathematics", "English", "Other"] as const;
export type Subject = (typeof SUBJECTS)[number];
export interface Session { id: string; date: string; subject: Subject; minutes: number; confidence: number }
interface State { sessions: Session[]; goalHours: number }

const KEY = "studysprint-v1";
const EMPTY: State = { sessions: [], goalHours: 15 };
let state: State | null = null;
const listeners = new Set<() => void>();

function load(): State {
  if (state) return state;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object" && "sessions" in parsed && "goalHours" in parsed) {
      const p = parsed as State; // eslint-disable-line
      state = { sessions: Array.isArray(p.sessions) ? p.sessions : [], goalHours: Number(p.goalHours) || 15 };
    } else state = EMPTY;
  } catch { state = EMPTY; }
  return state;
}
function save(next: State) {
  state = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) { listeners.add(l); return () => listeners.delete(l); }

export function useStore(): State {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}
export function addSession(s: Omit<Session, "id">) {
  const cur = load();
  save({ ...cur, sessions: [...cur.sessions, { ...s, id: `${Date.now()}-${Math.floor(performance.now())}` }] });
}
export function updateSession(s: Session) {
  const cur = load();
  save({ ...cur, sessions: cur.sessions.map((x) => (x.id === s.id ? s : x)) });
}
export function deleteSession(id: string) {
  const cur = load();
  save({ ...cur, sessions: cur.sessions.filter((x) => x.id !== id) });
}
export function setGoal(h: number) { save({ ...load(), goalHours: h }); }

export function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** Monday-to-Sunday dates of the week containing `ref`. */
export function weekDays(ref: Date): string[] {
  const d = new Date(ref);
  const offset = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - offset);
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return toISO(x); });
}
export function weekMinutes(sessions: Session[], ref: Date) {
  const days = new Set(weekDays(ref));
  return sessions.filter((s) => days.has(s.date)).reduce((a, s) => a + s.minutes, 0);
}
export function fmt(min: number) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
}
