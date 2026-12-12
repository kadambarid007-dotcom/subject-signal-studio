import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, CalendarCheck2, Clock3, Flame, Plus, Target, TimerReset } from "lucide-react";
import { PageHeader, SectionHeading, EmptyState } from "@/components/Feedback";
import { SubjectDistributionChart, WeeklyProgressChart } from "@/components/Charts";
import { SmartAlerts } from "@/components/SmartAlerts";
import { calculateStreaks, formatDuration, goalProgress, remainingMinutes, sortSessions, subjectStats, weekMinutes } from "@/lib/study";
import { useStore, useToday } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Dashboard – StudySprint Smart Study Planner" },
    { name: "description", content: "Track study time, rolling seven-day goals, subject balance, streaks and smart revision alerts." },
    { property: "og:title", content: "StudySprint – Your Smart Study Dashboard" },
    { property: "og:description", content: "A clear view of your study time, weekly goal and next best revision step." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Dashboard,
});

function Dashboard() {
  const state = useStore();
  const { sessions, goalHours } = state;
  const today = useToday();
  const total = sessions.reduce((sum, session) => sum + session.minutes, 0);
  const todayMinutes = sessions.reduce((sum, session) => sum + (session.date === today ? session.minutes : 0), 0);
  const week = weekMinutes(sessions, today);
  const percentage = goalProgress(week, goalHours);
  const remaining = remainingMinutes(week, goalHours);
  const streaks = calculateStreaks(sessions, today);
  const stats = subjectStats(sessions, today);
  const recent = sortSessions(sessions).slice(0, 4);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Your study command centre" title="Make every study session count" description="See your progress, protect your streak and know exactly what to revise next." action={<Link to="/add" className="btn-primary"><Plus className="h-4 w-4" />Add session</Link>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard label="Total study time" value={formatDuration(total)} icon={Clock3} tone="stat-a" />
        <StatCard label="Today" value={formatDuration(todayMinutes)} icon={CalendarCheck2} tone="stat-b" />
        <StatCard label="Last 7 days" value={formatDuration(week)} icon={BookOpen} tone="stat-c" />
        <StatCard label="Current streak" value={`${streaks.current} ${streaks.current === 1 ? "day" : "days"}`} icon={Flame} tone="stat-d" detail={`Best: ${streaks.best} days`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,.65fr)]">
        <section className="card goal-panel">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="eyebrow">Rolling 7-day target</p><h2 className="mt-1 font-display text-2xl font-bold">{formatDuration(week)} <span className="text-base font-normal text-muted-foreground">of {goalHours}h</span></h2></div>
            <div className="sm:text-right"><p className="font-display text-4xl font-bold text-primary">{percentage}%</p><p className="text-sm text-muted-foreground">{remaining ? `${formatDuration(remaining)} remaining` : "Goal complete"}</p></div>
          </div>
          <div className="progress mt-5" role="progressbar" aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100} aria-label="Weekly goal completion"><div style={{ width: `${percentage}%` }} /></div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"><span className="text-muted-foreground">Today and the previous six days</span><Link to="/goal" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"><Target className="h-4 w-4" />Edit goal</Link></div>
        </section>
        <Link to="/focus" className="focus-card group">
          <span className="focus-icon"><TimerReset className="h-7 w-7" /></span>
          <span className="mt-4 block font-display text-xl font-bold">Ready for a focused sprint?</span>
          <span className="mt-1 block text-sm leading-6 opacity-80">Start a 25-minute Pomodoro, take a proper break, then save your focus time.</span>
          <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">Open focus timer<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
        </Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-2"><WeeklyProgressChart sessions={sessions} today={today} compact /><SubjectDistributionChart stats={stats} compact /></div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)]">
        <section className="card">
          <SectionHeading title="Recent study sessions" description="Your latest saved work." action={<Link to="/history" className="text-sm font-semibold text-primary hover:underline">View all</Link>} />
          {!recent.length ? <EmptyState icon={BookOpen} title="Your study story starts here" description="Add your first session to unlock totals, charts, streaks and personal study alerts." actionLabel="Log your first session" /> : <div className="divide-y divide-border">{recent.map((session) => <div key={session.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"><span className="subject-dot" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{session.subject}</p><p className="text-sm text-muted-foreground">{session.date} · Confidence {session.confidence}/5</p></div><p className="font-display font-semibold">{formatDuration(session.minutes)}</p></div>)}</div>}
        </section>
        <SmartAlerts state={state} today={today} />
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, tone, detail }: { label: string; value: string; icon: typeof Clock3; tone: string; detail?: string }) {
  return <div className={`card stat-card ${tone}`}><div className="flex items-start justify-between gap-2"><p className="text-xs font-medium opacity-80 sm:text-sm">{label}</p><Icon className="h-5 w-5 opacity-75" /></div><p className="mt-3 font-display text-xl font-bold tracking-tight sm:text-3xl">{value}</p>{detail && <p className="mt-1 text-xs opacity-75">{detail}</p>}</div>;
}
