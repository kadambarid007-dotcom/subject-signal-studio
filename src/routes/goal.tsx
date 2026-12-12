import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useStore, useToday, fromISO, setGoal, weekMinutes } from "@/lib/store";

export const Route = createFileRoute("/goal")({
  head: () => ({ meta: [
    { title: "Weekly Goal – StudySprint" },
    { name: "description", content: "Set your weekly study-hours target and track progress." },
    { property: "og:title", content: "Weekly Goal – StudySprint" },
    { property: "og:description", content: "Set your weekly study-hours target." },
  ] }),
  component: GoalPage,
});

function GoalPage() {
  const { sessions, goalHours } = useStore();
  const today = useToday();
  const [val, setVal] = useState(String(goalHours));
  useEffect(() => setVal(String(goalHours)), [goalHours]);
  const hours = weekMinutes(sessions, fromISO(today)) / 60;
  const pct = Math.min(100, Math.round((hours / goalHours) * 100));
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <h1 className="font-display text-2xl font-bold">Weekly goal</h1>
      <form className="card space-y-3" onSubmit={(e) => {
        e.preventDefault();
        const n = Number(val);
        if (!Number.isFinite(n) || n <= 0 || n > 168) { toast.error("Enter between 0.5 and 168 hours"); return; }
        setGoal(n); toast.success("Goal updated!");
      }}>
        <label className="block"><span className="label">Target hours per week</span>
          <input type="number" step="0.5" min={0.5} max={168} className="field" value={val} onChange={(e) => setVal(e.target.value)} /></label>
        <button className="btn-primary w-full" type="submit">Save goal</button>
      </form>
      <div className="card">
        <p className="font-semibold">{hours.toFixed(1)} / {goalHours} hours this week</p>
        <div className="progress mt-3"><div style={{ width: `${pct}%` }} /></div>
        <p className="mt-2 text-sm text-muted-foreground">{pct >= 100 ? "Goal reached! Amazing work 🎉" : `${pct}% done — ${(goalHours - hours).toFixed(1)} hours to go.`}</p>
      </div>
    </div>
  );
}
