import { BookCheck, Check, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { SectionHeading } from "@/components/Feedback";
import { leastStudiedSubject, lowConfidenceSubjects, neglectedSubjects } from "@/lib/study";
import { markRevised, type StudyState } from "@/lib/store";

export function RevisionReminders({ state, today }: { state: StudyState; today: string }) {
  const neglected = neglectedSubjects(state.sessions, today);
  const low = lowConfidenceSubjects(state.sessions, today);
  const least = leastStudiedSubject(state.sessions, today);
  const reasons = new Map<string, string>();
  neglected.forEach((item) => reasons.set(item.subject, `Inactive for ${item.days} days`));
  low.forEach((item) => reasons.set(item.subject, `Average confidence ${item.averageConfidence.toFixed(1)}/5`));
  if (least && !reasons.has(least.subject)) reasons.set(least.subject, "Least studied in the last 7 days");
  const pending = [...reasons.entries()].filter(([subject]) => state.revised[subject] !== today);
  const completed = Object.entries(state.revised).filter(([, date]) => date === today);
  return (
    <section className="card">
      <SectionHeading icon={BookCheck} title="Revision reminders" description="Mark a subject revised today; reminders recalculate from new study records." />
      {!state.sessions.length ? <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Add study sessions to receive revision suggestions.</p> : !pending.length ? <div className="alert alert-success"><Check className="h-5 w-5" /><p className="text-sm font-semibold">All current revision suggestions are complete for today.</p></div> : <div className="space-y-3">{pending.map(([subject, reason]) => <div key={subject} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center"><div className="min-w-0 flex-1"><p className="font-semibold">{subject}</p><p className="text-sm text-muted-foreground">{reason}</p></div><button type="button" className="btn-secondary shrink-0" onClick={() => { markRevised(subject, today); toast.success(`${subject} marked as revised today`); }}><Check className="h-4 w-4" />Mark revised</button></div>)}</div>}
      {completed.length > 0 && <div className="mt-5 border-t pt-4"><p className="mb-2 flex items-center gap-2 text-sm font-semibold"><RotateCcw className="h-4 w-4 text-primary" />Revised today</p><div className="flex flex-wrap gap-2">{completed.map(([subject]) => <span className="subject-badge" key={subject}>{subject}</span>)}</div></div>}
    </section>
  );
}
