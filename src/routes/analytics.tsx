import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useStore, useToday, fromISO, SUBJECTS, weekDays, fmt } from "@/lib/store";

export const Route = createFileRoute("/analytics")({
  head: () => ({ meta: [
    { title: "Study Analytics – StudySprint" },
    { name: "description", content: "See time per subject, neglected subjects and low-confidence areas." },
    { property: "og:title", content: "Study Analytics – StudySprint" },
    { property: "og:description", content: "Charts and insights on your study habits." },
  ] }),
  component: Analytics,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

function Analytics() {
  const { sessions } = useStore();
  const today = useToday();
  const total = sessions.reduce((a, s) => a + s.minutes, 0);
  const thisWeek = new Set(weekDays(fromISO(today)));
  const bySubject = SUBJECTS.map((sub) => {
    const list = sessions.filter((s) => s.subject === sub);
    const week = list.filter((s) => thisWeek.has(s.date)).reduce((a, s) => a + s.minutes, 0);
    const min = list.reduce((a, s) => a + s.minutes, 0);
    const conf = list.length ? list.reduce((a, s) => a + s.confidence, 0) / list.length : 0;
    return { subject: sub, min, week, conf, count: list.length };
  });
  const avgWeek = bySubject.reduce((a, s) => a + s.week, 0) / SUBJECTS.length;
  const neglected = bySubject.filter((s) => s.subject !== "Other" && (s.week === 0 || s.week < avgWeek * 0.5));
  const lowConf = bySubject.filter((s) => s.count > 0 && s.conf < 3);
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const ref = fromISO(today); ref.setDate(ref.getDate() - (5 - i) * 7);
    const days = weekDays(ref); const set = new Set(days);
    return { week: days[0]?.slice(5) ?? "", hours: +(sessions.filter((s) => set.has(s.date)).reduce((a, s) => a + s.minutes, 0) / 60).toFixed(1) };
  });
  if (!sessions.length) return <p className="card text-muted-foreground">Add some study sessions to see analytics.</p>;
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-bold">Study analytics</h1>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="card"><h2 className="mb-2 font-display font-semibold">Time per subject</h2>
          <div className="h-56"><ResponsiveContainer><PieChart>
            <Pie data={bySubject.filter((s) => s.min)} dataKey="min" nameKey="subject" innerRadius={45} outerRadius={80}>
              {bySubject.filter((s) => s.min).map((s) => <Cell key={s.subject} fill={COLORS[SUBJECTS.indexOf(s.subject)]} />)}
            </Pie><Tooltip formatter={(v) => fmt(Number(v))} /></PieChart></ResponsiveContainer></div>
          <ul className="space-y-1 text-sm">{bySubject.map((s, i) => (
            <li key={s.subject} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: COLORS[i] }} />
              <span className="flex-1">{s.subject}</span><b>{fmt(s.min)}</b><span className="w-10 text-right text-muted-foreground">{total ? Math.round((s.min / total) * 100) : 0}%</span></li>
          ))}</ul></section>
        <section className="card"><h2 className="mb-2 font-display font-semibold">Weekly study hours (last 6 weeks)</h2>
          <div className="h-56"><ResponsiveContainer><LineChart data={weeks}>
            <XAxis dataKey="week" fontSize={12} /><YAxis fontSize={12} width={32} /><Tooltip />
            <Line dataKey="hours" name="Hours" stroke="var(--primary)" strokeWidth={3} />
          </LineChart></ResponsiveContainer></div></section>
        <section className="card"><h2 className="mb-2 font-display font-semibold">Avg confidence by subject</h2>
          <div className="h-48"><ResponsiveContainer><BarChart data={bySubject.map((s) => ({ ...s, conf: +s.conf.toFixed(1) }))}>
            <XAxis dataKey="subject" fontSize={10} /><YAxis domain={[0, 5]} fontSize={12} width={24} /><Tooltip />
            <Bar dataKey="conf" name="Confidence" radius={[6, 6, 0, 0]}>{bySubject.map((s, i) => <Cell key={s.subject} fill={COLORS[i]} />)}</Bar>
          </BarChart></ResponsiveContainer></div></section>
        <section className="card space-y-4">
          <div><h2 className="font-display font-semibold">⚠️ Neglected this week</h2>
            {neglected.length ? <div className="mt-2 flex flex-wrap gap-2">{neglected.map((s) => <span key={s.subject} className="chip chip-warn">{s.subject} · {fmt(s.week)}</span>)}</div>
              : <p className="text-sm text-muted-foreground">Nice balance — nothing neglected!</p>}</div>
          <div><h2 className="font-display font-semibold">📉 Low confidence (below 3)</h2>
            {lowConf.length ? <div className="mt-2 flex flex-wrap gap-2">{lowConf.map((s) => <span key={s.subject} className="chip chip-warn">{s.subject} · {s.conf.toFixed(1)}/5</span>)}</div>
              : <p className="text-sm text-muted-foreground">You feel confident in every subject.</p>}</div>
        </section>
      </div>
    </div>
  );
}
