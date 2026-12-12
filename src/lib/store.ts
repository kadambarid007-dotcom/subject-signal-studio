import { useSyncExternalStore } from "react";
import { addDays, isISODate, toISO } from "@/lib/study";

export const SUBJECTS = ["Maths", "Physics", "Chemistry", "Biology", "English", "Computer Science", "Other"] as const;
export const STORAGE_KEY = "studysprint-v1";

export interface Session {
  id: string;
  date: string;
  subject: string;
  minutes: number;
  confidence: number;
}

export type SessionDraft = Omit<Session, "id">;

export interface Exam {
  id: string;
  name: string;
  date: string;
}

export interface StudyState {
  sessions: Session[];
  goalHours: number;
  exams: Exam[];
  revised: Record<string, string>;
}

export interface Backup extends StudyState {
  app: "StudySprint";
  version: 2;
  exportedAt: string;
}

const EMPTY: StudyState = { sessions: [], goalHours: 15, exams: [], revised: {} };
let state: StudyState | null = null;
const listeners = new Set<() => void>();

function validSession(value: unknown): value is Session {
  if (!value || typeof value !== "object") return false;
  if (!("id" in value) || !("date" in value) || !("subject" in value) || !("minutes" in value) || !("confidence" in value)) return false;
  return typeof value.id === "string" && value.id.trim().length > 0 &&
    typeof value.date === "string" && isISODate(value.date) &&
    typeof value.subject === "string" && value.subject.trim().length > 0 && value.subject.length <= 60 &&
    typeof value.minutes === "number" && Number.isInteger(value.minutes) && value.minutes > 0 && value.minutes <= 1440 &&
    typeof value.confidence === "number" && Number.isInteger(value.confidence) && value.confidence >= 1 && value.confidence <= 5;
}

function validExam(value: unknown): value is Exam {
  if (!value || typeof value !== "object" || !("id" in value) || !("name" in value) || !("date" in value)) return false;
  return typeof value.id === "string" && value.id.length > 0 && typeof value.name === "string" && value.name.trim().length > 0 && value.name.length <= 100 && typeof value.date === "string" && isISODate(value.date);
}

function normaliseSession(session: Session): Session {
  return { ...session, subject: session.subject === "Mathematics" ? "Maths" : session.subject.trim() };
}

function parseState(value: unknown): StudyState {
  if (!value || typeof value !== "object" || !("sessions" in value)) return EMPTY;
  const rawSessions = Array.isArray(value.sessions) ? value.sessions.filter(validSession).map(normaliseSession) : [];
  const seen = new Set<string>();
  const sessions = rawSessions.filter((session) => {
    if (seen.has(session.id)) return false;
    seen.add(session.id);
    return true;
  });
  const goalHours = "goalHours" in value && typeof value.goalHours === "number" && Number.isFinite(value.goalHours) && value.goalHours > 0 && value.goalHours <= 168 ? value.goalHours : 15;
  const rawExams = "exams" in value && Array.isArray(value.exams) ? value.exams.filter(validExam) : [];
  const revised: Record<string, string> = {};
  if ("revised" in value && value.revised && typeof value.revised === "object") {
    for (const [subject, date] of Object.entries(value.revised)) {
      if (subject.trim() && typeof date === "string" && isISODate(date)) revised[subject] = date;
    }
  }
  return { sessions, goalHours, exams: rawExams, revised };
}

function load(): StudyState {
  if (state) return state;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state = parseState(raw ? JSON.parse(raw) : null);
  } catch {
    state = EMPTY;
  }
  return state;
}

function save(next: StudyState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  state = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    state = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useStore(): StudyState {
  return useSyncExternalStore(subscribe, load, () => EMPTY);
}

function duplicateExists(sessions: Session[], draft: SessionDraft, exceptId?: string): boolean {
  return sessions.some((session) => session.id !== exceptId && session.date === draft.date && session.subject.toLocaleLowerCase() === draft.subject.toLocaleLowerCase() && session.minutes === draft.minutes && session.confidence === draft.confidence);
}

export function addSession(draft: SessionDraft): Session {
  const current = load();
  if (duplicateExists(current.sessions, draft)) throw new Error("An identical study session is already saved.");
  const session: Session = { ...draft, subject: draft.subject.trim(), id: crypto.randomUUID() };
  save({ ...current, sessions: [...current.sessions, session] });
  return session;
}

export function updateSession(session: Session): void {
  const current = load();
  if (duplicateExists(current.sessions, session, session.id)) throw new Error("Another identical study session is already saved.");
  save({ ...current, sessions: current.sessions.map((item) => item.id === session.id ? { ...session, subject: session.subject.trim() } : item) });
}

export function deleteSession(id: string): void {
  const current = load();
  save({ ...current, sessions: current.sessions.filter((session) => session.id !== id) });
}

export function setGoal(goalHours: number): void {
  save({ ...load(), goalHours });
}

export function addExam(name: string, date: string): void {
  const current = load();
  save({ ...current, exams: [...current.exams, { id: crypto.randomUUID(), name: name.trim(), date }] });
}

export function deleteExam(id: string): void {
  const current = load();
  save({ ...current, exams: current.exams.filter((exam) => exam.id !== id) });
}

export function markRevised(subject: string, today: string): void {
  const current = load();
  save({ ...current, revised: { ...current.revised, [subject]: today } });
}

export function createBackup(): Backup {
  return { ...load(), app: "StudySprint", version: 2, exportedAt: new Date().toISOString() };
}

export function validateBackup(value: unknown, today: string): StudyState {
  if (!value || typeof value !== "object" || !("app" in value) || value.app !== "StudySprint" || !("version" in value) || value.version !== 2) {
    throw new Error("Choose a valid StudySprint JSON backup.");
  }
  if (!("sessions" in value) || !Array.isArray(value.sessions) || !value.sessions.every(validSession)) {
    throw new Error("The backup contains an invalid study session. Nothing was imported.");
  }
  const sessions = value.sessions.map(normaliseSession);
  if (sessions.some((session) => session.date > today)) throw new Error("Study sessions cannot have future dates. Nothing was imported.");
  const ids = new Set(sessions.map((session) => session.id));
  if (ids.size !== sessions.length) throw new Error("The backup contains duplicate record IDs. Nothing was imported.");
  for (let index = 0; index < sessions.length; index += 1) {
    const session = sessions[index];
    if (session && duplicateExists(sessions.slice(0, index), session)) throw new Error("The backup contains duplicate study sessions. Nothing was imported.");
  }
  if (!("goalHours" in value) || typeof value.goalHours !== "number" || !Number.isFinite(value.goalHours) || value.goalHours < 0.5 || value.goalHours > 168) {
    throw new Error("The backup has an invalid weekly goal. Nothing was imported.");
  }
  if (!("exams" in value) || !Array.isArray(value.exams) || !value.exams.every(validExam)) throw new Error("The backup contains an invalid exam. Nothing was imported.");
  const examIds = new Set(value.exams.map((exam) => exam.id));
  if (examIds.size !== value.exams.length) throw new Error("The backup contains duplicate exam IDs. Nothing was imported.");
  if (!("revised" in value) || !value.revised || typeof value.revised !== "object") throw new Error("The backup has invalid revision data. Nothing was imported.");
  const parsed = parseState(value);
  if (Object.keys(parsed.revised).length !== Object.keys(value.revised).length) throw new Error("The backup has invalid revision dates. Nothing was imported.");
  return { sessions, goalHours: value.goalHours, exams: value.exams, revised: parsed.revised };
}

export function importBackup(value: unknown, today: string): void {
  const imported = validateBackup(value, today);
  save(imported);
}

export function clearAllData(): void {
  save({ sessions: [], goalHours: 15, exams: [], revised: {} });
}

export function loadDemoData(today: string): number {
  const current = load();
  const fixtures: Session[] = [
    { id: "demo-maths-1", date: today, subject: "Maths", minutes: 45, confidence: 3 },
    { id: "demo-physics-1", date: addDays(today, -1), subject: "Physics", minutes: 60, confidence: 4 },
    { id: "demo-chemistry-1", date: addDays(today, -2), subject: "Chemistry", minutes: 35, confidence: 2 },
    { id: "demo-biology-1", date: addDays(today, -4), subject: "Biology", minutes: 50, confidence: 4 },
    { id: "demo-english-1", date: addDays(today, -6), subject: "English", minutes: 30, confidence: 3 },
    { id: "demo-cs-1", date: addDays(today, -9), subject: "Computer Science", minutes: 75, confidence: 5 },
  ];
  const additions = fixtures.filter((fixture) => !current.sessions.some((session) => session.id === fixture.id) && !duplicateExists(current.sessions, fixture));
  if (additions.length) save({ ...current, sessions: [...current.sessions, ...additions] });
  return additions.length;
}

const todayListeners = new Set<() => void>();
let currentToday = "";
let todayTimer: ReturnType<typeof setInterval> | undefined;
function subscribeToday(listener: () => void): () => void {
  if (!currentToday) currentToday = toISO(new Date());
  todayListeners.add(listener);
  todayTimer ??= setInterval(() => {
    const next = toISO(new Date());
    if (next === currentToday) return;
    currentToday = next;
    todayListeners.forEach((item) => item());
  }, 60_000);
  return () => {
    todayListeners.delete(listener);
    if (!todayListeners.size && todayTimer) {
      clearInterval(todayTimer);
      todayTimer = undefined;
    }
  };
}

export function useToday(): string {
  return useSyncExternalStore(subscribeToday, () => currentToday, () => "");
}

export function resetStoreCacheForTests(): void {
  state = null;
}
