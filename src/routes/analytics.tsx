import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BookOpen, Gauge } from "lucide-react";
import { PageHeader, EmptyState, SectionHeading } from "@/components/Feedback";
import { SubjectDistributionChart, WeeklyProgressChart } from "@/components/Charts";
import { SmartAlerts } from "@/components/SmartAlerts";
import { formatDuration, subjectStats } from "@/lib/study";
import { useStore, useToday } from "@/lib/store";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [
    { title: "Study Analytics – StudySprint" },
    { name: "description", content: "Explore subject distribution, rolling seven-day progress, confidence and dynamic study alerts." },
    { property: "og:title", content: "Study Analytics – StudySprint" },
    { property: "og:description", content: "Understand your subject balance and confidence with live study charts." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Analytics,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)", "var(--chart-7)"];

function Analytics() {
  const state = useStore();
  const today = useToday();
  const stats = subjectStats(state.sessions, today);
  if (!state.sessions.length) return <div className="space-y-6"><PageHeader title="Study analytics" description="Charts and insights built from your saved study sessions." /><EmptyState icon={BookOpen} title="Nothing to analyse yet" description="Add a study session and your subject distribution, weekly progress and confidence chart will appear here." actionLabel="Add a study session" /></div>;
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Learn from your patterns" title="Study analytics" description="Every chart recalculates immediately when you add, edit, delete or import study records." />
      <div className="grid gap-6 lg:grid-cols-2"><WeeklyProgressChart sessions={state.sessions} today={today} /><SubjectDistributionChart stats={stats} /></div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,.8fr)]">
        <section className="card min-w-0">
          <SectionHeading icon={Gauge} title="Average confidence by subject" description="Scale from 1 (needs work) to 5 (very confident)." />
          <div className="h-64" role="img" aria-label="Bar chart of average confidence by subject"><ResponsiveContainer width="100%" height="100%"><BarChart data={stats} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" /><XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={58} /><YAxis domain={[0, 5]} ticks={[0, 1, 2, 3, 4, 5]} axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} /><Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "12px" }} formatter={(value) => [`${Number(value).toFixed(1)} / 5`, "Average confidence"]} /><Bar dataKey="averageConfidence" radius={[7, 7, 2, 2]} maxBarSize={44}>{stats.map((stat, index) => <Cell key={stat.subject} fill={COLORS[index % COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer></div>
        </section>
        <SmartAlerts state={state} today={today} />
      </div>
      <section className="card overflow-x-auto">
        <SectionHeading title="Subject summary" description="All-time totals alongside the current rolling seven-day window." />
        <table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b text-muted-foreground"><th className="pb-3 font-medium">Subject</th><th className="pb-3 font-medium">Sessions</th><th className="pb-3 font-medium">Last 7 days</th><th className="pb-3 font-medium">All time</th><th className="pb-3 font-medium">Avg. confidence</th></tr></thead><tbody>{stats.map((stat) => <tr key={stat.subject} className="border-b last:border-0"><td className="py-3 font-semibold">{stat.subject}</td><td className="py-3">{stat.count}</td><td className="py-3">{formatDuration(stat.weekMinutes)}</td><td className="py-3">{formatDuration(stat.totalMinutes)}</td><td className="py-3">{stat.averageConfidence.toFixed(1)} / 5</td></tr>)}</tbody></table>
      </section>
    </div>
  );
}
