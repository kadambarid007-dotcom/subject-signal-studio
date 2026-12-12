import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { useStore, useToday, fromISO, weekDays, weekMinutes, fmt } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Dashboard – StudySprint" },
    { name: "description", content: "Track your study hours and weekly goal progress with StudySprint." },
    { property: "og:title", content: "Dashboard – StudySprint" },
    { property: "og:description", content: "Track your study hours and weekly goal progress." },
  ] }),
  component: Dashboard,
});

const DAY = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Dashboard() {
  const { sessions, goalHours } = useStore();
  const todayISO = useToday();
  const now = fromISO(todayISO);
  const total = sessions.reduce((a, s) => a + s.minutes, 0);
  const today = sessions.filter((s) => s.date === todayISO).reduce((a, s) => a + s.minutes, 0);
  const week = weekMinutes(sessions, now);
  const pct = Math.min(100, Math.round((week / 60 / goalHours) * 100));
  const data = weekDays(now).map((d, i) => ({ day: DAY[i], min: sessions.filter((s) => s.date === d).reduce((a, s) => a + s.minutes, 0) }));
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold md:text-3xl">Hey there, keep sprinting! 🚀</h1>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Total study time" value={fmt(total)} tone="stat-a" />
        <Stat label="Today" value={fmt(today)} tone="stat-b" />
        <Stat label="This week" value={fmt(week)} tone="stat-c" />
      </div>
      <section className="card">
        <div className="flex items-center justify-between"><h2 className="font-display font-semibold">Weekly goal</h2>
          <Link to="/goal" className="text-sm font-medium text-primary">Edit goal</Link></div>
        <p className="mt-1 text-sm text-muted-foreground">{(week / 60).toFixed(1)} of {goalHours} hours · {pct}%</p>
        <div className="progress mt-3"><div style={{ width: `${pct}%` }} /></div>
      </section>
      <section className="card">
        <h2 className="mb-3 font-display font-semibold">This week's progress (minutes)</h2>
        <div className="h-56"><ResponsiveContainer><BarChart data={data}>
          <XAxis dataKey="day" fontSize={12} /><YAxis fontSize={12} width={32} /><Tooltip />
          <Bar dataKey="min" name="Minutes" fill="var(--primary)" radius={[6, 6, 0, 0]} />
        </BarChart></ResponsiveContainer></div>
      </section>
      {sessions.length === 0 && <Link to="/add" className="btn-primary block text-center">Log your first study session</Link>}
    </div>
  );
}
function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return <div className={`card ${tone}`}><p className="text-sm opacity-80">{label}</p><p className="font-display text-3xl font-bold">{value}</p></div>;
}
