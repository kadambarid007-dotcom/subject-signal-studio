import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3, ChartPie } from "lucide-react";
import { EmptyState, SectionHeading } from "@/components/Feedback";
import { formatDuration, weeklyProgress, type SubjectStat } from "@/lib/study";
import type { Session } from "@/lib/store";

const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)", "var(--chart-7)"];

export function WeeklyProgressChart({ sessions, today, compact = false }: { sessions: Session[]; today: string; compact?: boolean }) {
  const data = today ? weeklyProgress(sessions, today) : [];
  return (
    <section className="card min-w-0">
      <SectionHeading icon={BarChart3} title="Rolling 7-day progress" description="Today and the previous six days, in minutes." />
      {!today ? <div className={`${compact ? "h-56" : "h-64"} animate-pulse rounded-xl bg-muted`} role="status" aria-label="Loading weekly chart"><span className="sr-only">Loading weekly chart…</span></div> : !sessions.length ? <EmptyState icon={BarChart3} title="No weekly data yet" description="Your rolling seven-day chart will appear after you save a study session." /> : <>
      <div className={compact ? "h-56" : "h-64"} role="img" aria-label="Bar chart of study minutes over the last seven days">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 4" />
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} allowDecimals={false} />
            <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "12px", color: "var(--popover-foreground)" }} labelFormatter={(_, payload) => payload[0]?.payload.date ?? ""} formatter={(value) => [`${Number(value)} minutes`, "Study time"]} />
            <Bar dataKey="minutes" fill="var(--chart-1)" radius={[7, 7, 2, 2]} maxBarSize={42} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[10px] text-muted-foreground">{data.map((day) => <span key={day.date}>{day.shortDate}</span>)}</div>
      </>}
    </section>
  );
}

export function SubjectDistributionChart({ stats, compact = false }: { stats: SubjectStat[]; compact?: boolean }) {
  const data = stats.filter((stat) => stat.totalMinutes > 0);
  const total = data.reduce((sum, item) => sum + item.totalMinutes, 0);
  return (
    <section className="card min-w-0">
      <SectionHeading icon={ChartPie} title="Subject distribution" description="Your share of total saved study time." />
      {!data.length ? <EmptyState icon={ChartPie} title="No chart data yet" description="Your subject chart will appear after you save a study session." /> : (
        <>
          <div className={compact ? "h-52" : "h-60"} role="img" aria-label="Pie chart showing study time by subject">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="totalMinutes" nameKey="subject" innerRadius={compact ? 48 : 58} outerRadius={compact ? 74 : 88} paddingAngle={3} stroke="var(--card)" strokeWidth={2}>
                  {data.map((item, index) => <Cell key={item.subject} fill={CHART_COLORS[index % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: "12px", color: "var(--popover-foreground)" }} formatter={(value) => [formatDuration(Number(value)), "Study time"]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="grid gap-2 text-sm sm:grid-cols-2">
            {data.map((item, index) => (
              <li key={item.subject} className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CHART_COLORS[index % CHART_COLORS.length] }} />
                <span className="min-w-0 flex-1 truncate" title={item.subject}>{item.subject}</span>
                <span className="font-semibold">{Math.round((item.totalMinutes / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
