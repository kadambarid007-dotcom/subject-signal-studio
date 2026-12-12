import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Flag, Target, Trophy } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, SectionHeading } from "@/components/Feedback";
import { WeeklyProgressChart } from "@/components/Charts";
import { formatDuration, goalProgress, remainingMinutes, weekMinutes } from "@/lib/study";
import { setGoal, useStore, useToday } from "@/lib/store";

export const Route = createFileRoute("/goal")({
  head: () => ({ meta: [
    { title: "Weekly Goal – StudySprint" },
    { name: "description", content: "Set a weekly study-hours target and track accurate rolling seven-day progress." },
    { property: "og:title", content: "Weekly Goal – StudySprint" },
    { property: "og:description", content: "Set your study target and see exactly how much time remains." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: GoalPage,
});

function GoalPage() {
  const { sessions, goalHours } = useStore();
  const today = useToday();
  const [value, setValue] = useState(String(goalHours));
  const [error, setError] = useState("");
  useEffect(() => setValue(String(goalHours)), [goalHours]);
  const minutes = weekMinutes(sessions, today);
  const percentage = goalProgress(minutes, goalHours);
  const remaining = remainingMinutes(minutes, goalHours);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="A clear, achievable target" title="Weekly study goal" description="Your goal uses a rolling seven-day window: today plus the previous six days." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(280px,.7fr)_minmax(0,1.3fr)]">
        <div className="space-y-6">
          <form className="card space-y-4" onSubmit={(event) => {
            event.preventDefault();
            const hours = Number(value);
            if (!value.trim() || !Number.isFinite(hours) || hours < 0.5 || hours > 168) {
              setError("Enter a weekly goal between 0.5 and 168 hours.");
              return;
            }
            try {
              setGoal(Math.round(hours * 2) / 2);
              setError("");
              toast.success("Weekly goal updated", { description: `Your new target is ${Math.round(hours * 2) / 2} hours.` });
            } catch {
              toast.error("Could not save your goal", { description: "Check browser storage permissions and try again." });
            }
          }} noValidate>
            <SectionHeading icon={Target} title="Set your target" description="Choose between 0.5 and 168 hours." />
            <label className="block"><span className="label">Hours per rolling 7 days</span>
              <input type="number" inputMode="decimal" step="0.5" min={0.5} max={168} className="field" aria-label="Hours per rolling 7 days" value={value} aria-invalid={Boolean(error)} onChange={(event) => { setValue(event.target.value); setError(""); }} />
              {error && <span className="field-error">{error}</span>}
            </label>
            <button className="btn-primary w-full" type="submit">Save weekly goal</button>
          </form>
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between gap-3"><div><p className="text-sm text-muted-foreground">Current progress</p><p className="mt-1 font-display text-3xl font-bold">{percentage}%</p></div><div className="goal-icon">{remaining ? <Flag className="h-7 w-7" /> : <Trophy className="h-7 w-7" />}</div></div>
            <div className="progress mt-5" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label="Weekly goal completion"><div style={{ width: `${percentage}%` }} /></div>
            <div className="mt-4 space-y-2 text-sm"><p><strong>{formatDuration(minutes)}</strong> studied of <strong>{goalHours} hours</strong></p><p className="text-muted-foreground">{remaining ? `${formatDuration(remaining)} (${(remaining / 60).toFixed(1)} hours) remaining` : "Goal reached. Fantastic consistency!"}</p></div>
          </section>
        </div>
        <WeeklyProgressChart sessions={sessions} today={today} />
      </div>
    </div>
  );
}
