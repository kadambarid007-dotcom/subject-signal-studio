import { Link } from "@tanstack/react-router";
import { BellRing, CheckCircle2, Lightbulb, Target } from "lucide-react";
import { SectionHeading } from "@/components/Feedback";
import { formatDuration, goalProgress, leastStudiedSubject, neglectedSubjects, remainingMinutes, weekMinutes } from "@/lib/study";
import type { StudyState } from "@/lib/store";

export function SmartAlerts({ state, today, showHeading = true }: { state: StudyState; today: string; showHeading?: boolean }) {
  const { sessions, goalHours } = state;
  const neglected = neglectedSubjects(sessions, today);
  const minutes = weekMinutes(sessions, today);
  const remaining = remainingMinutes(minutes, goalHours);
  const percentage = goalProgress(minutes, goalHours);
  const least = leastStudiedSubject(sessions, today);
  return (
    <section className="card">
      {showHeading && <SectionHeading icon={BellRing} title="Smart alerts" description="Suggestions calculated from your saved study dates and goal." />}
      {!sessions.length ? <p className="rounded-xl bg-muted p-4 text-sm text-muted-foreground">Add a study session to receive personal reminders and goal guidance.</p> : (
        <div className="space-y-3">
          {neglected.length ? neglected.slice(0, 3).map((alert) => (
            <div className="alert alert-warning" key={alert.subject}>
              <BellRing className="mt-0.5 h-5 w-5 shrink-0" />
              <div><p className="font-semibold">Time to revise {alert.subject}</p><p className="text-sm opacity-80">You haven't studied it for {alert.days} days. Last studied on {alert.lastStudied}.</p></div>
            </div>
          )) : (
            <div className="alert alert-success"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-semibold">Subjects are up to date</p><p className="text-sm opacity-80">No previously studied subject has been inactive for three days or more.</p></div></div>
          )}
          <div className={`alert ${remaining ? "alert-info" : "alert-success"}`}>
            <Target className="mt-0.5 h-5 w-5 shrink-0" />
            <div><p className="font-semibold">{remaining ? `${formatDuration(remaining)} left this week` : "Weekly goal achieved!"}</p><p className="text-sm opacity-80">{remaining ? `You're ${formatDuration(remaining)} short of your ${goalHours}-hour target (${percentage}% complete).` : "Excellent work—your rolling 7-day study goal is complete."}</p></div>
          </div>
          {least && <div className="alert alert-neutral"><Lightbulb className="mt-0.5 h-5 w-5 shrink-0" /><div><p className="font-semibold">Balance your week</p><p className="text-sm opacity-80">{least.subject} has the least study time in the last 7 days ({formatDuration(least.weekMinutes)}). Consider it for your next session.</p></div></div>}
          <Link to="/tools" className="inline-flex text-sm font-semibold text-primary hover:underline">Open your study coach</Link>
        </div>
      )}
    </section>
  );
}
