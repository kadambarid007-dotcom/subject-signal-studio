import { BrainCircuit, CheckCircle2, CircleAlert, TrendingUp } from "lucide-react";
import { SectionHeading } from "@/components/Feedback";
import { coachRecommendations, formatDuration, goalProgress, leastStudiedSubject, lowConfidenceSubjects, weekMinutes } from "@/lib/study";
import type { StudyState } from "@/lib/store";

export function StudyCoach({ state, today }: { state: StudyState; today: string }) {
  const recommendations = coachRecommendations(state.sessions, state.goalHours, today);
  const least = leastStudiedSubject(state.sessions, today);
  const low = lowConfidenceSubjects(state.sessions, today);
  const progress = goalProgress(weekMinutes(state.sessions, today), state.goalHours);
  return (
    <section className="card">
      <SectionHeading icon={BrainCircuit} title="Smart Study Coach" description="Transparent, rule-based suggestions from your own data—no external AI or API key." />
      <div className="mb-5 grid gap-3 sm:grid-cols-3"><div className="mini-stat"><TrendingUp className="h-5 w-5 text-primary" /><p className="text-xs text-muted-foreground">Weekly progress</p><p className="font-display text-xl font-bold">{progress}%</p></div><div className="mini-stat"><CircleAlert className="h-5 w-5 text-accent" /><p className="text-xs text-muted-foreground">Least studied</p><p className="truncate font-display text-xl font-bold">{least?.subject ?? "—"}</p></div><div className="mini-stat"><CheckCircle2 className="h-5 w-5 text-primary" /><p className="text-xs text-muted-foreground">Low confidence</p><p className="font-display text-xl font-bold">{low.length}</p></div></div>
      <ol className="space-y-3">{recommendations.map((recommendation, index) => <li key={recommendation} className="flex gap-3 rounded-xl bg-muted p-4"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary font-display text-sm font-bold text-primary-foreground">{index + 1}</span><p className="text-sm leading-6">{recommendation}</p></li>)}</ol>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">Current rolling 7-day study time: {formatDuration(weekMinutes(state.sessions, today))}. Confidence suggestions use each subject's average rating below 3.</p>
    </section>
  );
}
