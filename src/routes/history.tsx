import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SessionForm } from "@/components/SessionForm";
import { useStore, updateSession, deleteSession, fmt } from "@/lib/store";

export const Route = createFileRoute("/history")({
  head: () => ({ meta: [
    { title: "Study History – StudySprint" },
    { name: "description", content: "View, edit and delete your past study sessions." },
    { property: "og:title", content: "Study History – StudySprint" },
    { property: "og:description", content: "All your past study sessions." },
  ] }),
  component: HistoryPage,
});

function HistoryPage() {
  const { sessions } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const list = sessions.toSorted((a, b) => b.date.localeCompare(a.date));
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold">Study history</h1>
      {list.length === 0 && <p className="card text-muted-foreground">No sessions yet.</p>}
      {list.map((s) => editing === s.id ? (
        <div key={s.id} className="card"><SessionForm initial={s} submitLabel="Update" onCancel={() => setEditing(null)}
          onSubmit={(d) => { updateSession({ ...d, id: s.id }); setEditing(null); toast.success("Session updated"); }} /></div>
      ) : (
        <div key={s.id} className="card flex items-center gap-3">
          <span className="chip chip-on shrink-0">{s.subject}</span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{fmt(s.minutes)}</p>
            <p className="text-sm text-muted-foreground">{s.date} · Confidence {s.confidence}/5</p>
          </div>
          <button aria-label="Edit" className="btn-ghost p-2" onClick={() => setEditing(s.id)}><Pencil className="h-4 w-4" /></button>
          <button aria-label="Delete" className="btn-ghost p-2 text-destructive" onClick={() => {
            if (window.confirm("Delete this session?")) { deleteSession(s.id); toast("Session deleted"); }
          }}><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}
