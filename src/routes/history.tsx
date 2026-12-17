import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BookOpen, FilterX, Pencil, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SessionForm } from "@/components/SessionForm";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState, PageHeader } from "@/components/Feedback";
import { addDays, formatDuration, orderedRange, sortSessions } from "@/lib/study";
import { deleteSession, updateSession, useStore, useToday, type Session } from "@/lib/store";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: "Study History – StudySprint" },
    { name: "description", content: "Search, filter, edit, delete and export your saved study sessions." },
    { property: "og:title", content: "Study History – StudySprint" },
    { property: "og:description", content: "Your complete study record with powerful combined search and date filters." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: HistoryPage,
});

type Preset = "all" | "today" | "7" | "30" | "custom";

function isPreset(value: string): value is Preset {
  return value === "all" || value === "today" || value === "7" || value === "30" || value === "custom";
}

function HistoryPage() {
  const { sessions } = useStore();
  const today = useToday();
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState("all");
  const [preset, setPreset] = useState<Preset>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const subjects = useMemo(() => [...new Set(sessions.map((session) => session.subject))].toSorted((a, b) => a.localeCompare(b)), [sessions]);

  const applyPreset = (value: Preset) => {
    setPreset(value);
    if (value === "all" || value === "custom") { setFrom(""); setTo(""); return; }
    setTo(today);
    setFrom(value === "today" ? today : addDays(today, value === "7" ? -6 : -29));
  };
  const changeRange = (nextFrom: string, nextTo: string, changed: "from" | "to") => {
    const range = orderedRange(nextFrom, nextTo, changed);
    setFrom(range.from);
    setTo(range.to);
    setPreset("custom");
  };
  const clearFilters = () => { setQuery(""); setSubject("all"); setPreset("all"); setFrom(""); setTo(""); };
  const list = sortSessions(sessions).filter((session) => {
    const matchesQuery = session.subject.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    const matchesSubject = subject === "all" || session.subject === subject;
    const matchesFrom = !from || session.date >= from;
    const matchesTo = !to || session.date <= to;
    return matchesQuery && matchesSubject && matchesFrom && matchesTo;
  });
  const hasFilters = Boolean(query || subject !== "all" || from || to);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Your complete study record" title="Study history" description="Search and combine filters, then edit or remove any saved session. Newest dates appear first." />
      <section className="card space-y-4" aria-label="History filters">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <label className="block lg:col-span-2"><span className="label">Search by subject</span><span className="relative block"><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input type="search" className="field pl-9" aria-label="Search by subject" placeholder="Try Maths or Physics" value={query} onChange={(event) => setQuery(event.target.value)} /></span></label>
          <label className="block"><span className="label">Subject category</span><select className="field" aria-label="Subject category" value={subject} onChange={(event) => setSubject(event.target.value)}><option value="all">All subjects</option>{subjects.map((item) => <option key={item} value={item}>{item}</option>)}</select></label>
          <label className="block"><span className="label">Date preset</span><select className="field" aria-label="Date preset" value={preset} onChange={(event) => { if (isPreset(event.target.value)) applyPreset(event.target.value); }}><option value="all">All dates</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom range</option></select></label>
          <label className="block"><span className="label">From date</span><input type="date" className="field" aria-label="From date" value={from} onChange={(event) => changeRange(event.target.value, to, "from")} /></label>
          <label className="block"><span className="label">To date</span><input type="date" className="field" aria-label="To date" value={to} onChange={(event) => changeRange(from, event.target.value, "to")} /></label>
          <div className="flex items-end md:col-span-2"><button type="button" className="btn-secondary w-full" onClick={clearFilters} disabled={!hasFilters}><FilterX className="h-4 w-4" />Clear filters</button></div>
        </div>
        <p className="border-t pt-3 text-sm text-muted-foreground" aria-live="polite"><strong className="text-foreground">{list.length}</strong> matching {list.length === 1 ? "record" : "records"} <span>· {sessions.length} saved in total</span></p>
      </section>
      {!sessions.length ? <EmptyState icon={BookOpen} title="No study sessions saved" description="Your history is empty. Add a session and it will stay here after you refresh or reopen this browser." actionLabel="Add your first session" /> : !list.length ? <div className="card"><EmptyState icon={Search} title="No matching records" description="Try a different subject or date range, or clear all filters to see your full history." /><button type="button" className="btn-secondary mx-auto -mt-4 flex" onClick={clearFilters}>Clear all filters</button></div> : (
        <div className="space-y-3">{list.map((session) => editing === session.id ? <EditCard key={session.id} session={session} onClose={() => setEditing(null)} /> : <SessionRow key={session.id} session={session} onEdit={() => setEditing(session.id)} />)}</div>
      )}
    </div>
  );
}

function EditCard({ session, onClose }: { session: Session; onClose: () => void }) {
  return <div className="card border-primary/40"><h2 className="section-title mb-5">Edit {session.subject} session</h2><SessionForm initial={session} submitLabel="Save changes" onCancel={onClose} onSubmit={(draft) => {
    try {
      updateSession({ ...draft, id: session.id });
      onClose();
      toast.success("Session updated", { description: "Totals, charts, goal progress and alerts were recalculated." });
      return true;
    } catch (error) {
      toast.error("Could not update this session", { description: error instanceof Error ? error.message : "Please try again." });
      return false;
    }
  }} /></div>;
}

function SessionRow({ session, onEdit }: { session: Session; onEdit: () => void }) {
  return <article className="card session-row"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className="subject-badge">{session.subject}</span><span className="text-sm text-muted-foreground">{session.date}</span></div><div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm"><span><strong className="font-display text-lg">{formatDuration(session.minutes)}</strong> studied</span><span className="text-muted-foreground">Confidence {session.confidence}/5</span></div></div><div className="flex shrink-0 gap-1"><button type="button" aria-label={`Edit ${session.subject} session on ${session.date}`} className="icon-button" onClick={onEdit}><Pencil className="h-4 w-4" /></button><ConfirmDialog trigger={<button type="button" aria-label={`Delete ${session.subject} session on ${session.date}`} className="icon-button text-destructive"><Trash2 className="h-4 w-4" /></button>} title="Delete this study session?" description={`${session.subject} · ${session.date} · ${formatDuration(session.minutes)}. This removes it from history, totals, charts and alerts.`} confirmLabel="Delete session" destructive onConfirm={() => { deleteSession(session.id); toast.success("Session deleted", { description: "Your dashboard and analytics have been updated." }); }} /></div></article>;
}
