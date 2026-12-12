import { useRef, useState } from "react";
import { Database, Download, FileJson, FlaskConical, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { SectionHeading } from "@/components/Feedback";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { clearAllData, createBackup, importBackup, loadDemoData, validateBackup, type StudyState } from "@/lib/store";

function downloadFile(contents: string, filename: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function csvCell(value: string | number): string {
  const text = String(value);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
}

export function DataManagement({ state, today }: { state: StudyState; today: string }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const exportCSV = () => {
    const rows = state.sessions.toSorted((a, b) => a.date.localeCompare(b.date)).map((session) => [session.date, session.subject, session.minutes, session.confidence].map(csvCell).join(","));
    downloadFile(["Date,Subject,Minutes,Confidence", ...rows].join("\n"), `studysprint-history-${today}.csv`, "text/csv;charset=utf-8");
    toast.success("CSV study history downloaded");
  };
  const exportBackup = () => {
    downloadFile(JSON.stringify(createBackup(), null, 2), `studysprint-backup-${today}.json`, "application/json");
    toast.success("JSON backup downloaded");
  };
  const readImport = async (file: File | undefined) => {
    if (!file) return;
    setImporting(true);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      validateBackup(parsed, today);
      if (!window.confirm("Import this backup and replace your current StudySprint data? Export a backup first if you need one.")) return;
      importBackup(parsed, today);
      toast.success("Backup imported successfully", { description: "All totals, charts and reminders now use the imported records." });
    } catch (error) {
      toast.error("Backup not imported", { description: error instanceof Error ? error.message : "The file is not valid JSON. Your current data is unchanged." });
    } finally {
      setImporting(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };
  return (
    <section className="card">
      <SectionHeading icon={Database} title="Data management" description="Download, restore or clear your browser-saved StudySprint data." />
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" className="data-action" onClick={exportCSV} disabled={!state.sessions.length}><Download className="h-5 w-5 text-primary" /><span><strong>Export CSV</strong><small>Spreadsheet-ready study history</small></span></button>
        <button type="button" className="data-action" onClick={exportBackup}><FileJson className="h-5 w-5 text-primary" /><span><strong>Download backup</strong><small>Sessions, goal, exams and reminders</small></span></button>
        <button type="button" className="data-action" onClick={() => fileInput.current?.click()} disabled={importing}><Upload className="h-5 w-5 text-primary" /><span><strong>{importing ? "Checking backup…" : "Import backup"}</strong><small>Validated before replacing current data</small></span></button>
        <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" aria-label="Choose StudySprint backup" onChange={(event) => { void readImport(event.target.files?.[0]); }} />
        <button type="button" className="data-action" onClick={() => { const count = loadDemoData(today); toast.success(count ? `${count} fictional demo sessions added` : "Demo sessions are already present", { description: "You can edit or delete them like any other session." }); }}><FlaskConical className="h-5 w-5 text-accent" /><span><strong>Load fictional demo data</strong><small>Optional sample sessions, clearly labelled</small></span></button>
      </div>
      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-destructive/30 p-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-destructive">Clear all StudySprint data</p><p className="text-sm text-muted-foreground">Deletes sessions, exams, reminders and your custom goal from this browser.</p></div><ConfirmDialog trigger={<button type="button" className="btn-danger shrink-0"><Trash2 className="h-4 w-4" />Clear all data</button>} title="Permanently clear all StudySprint data?" description="This cannot be undone. Download a JSON backup first if you want to restore your records later." confirmLabel="Yes, clear everything" destructive onConfirm={() => { clearAllData(); toast.success("All StudySprint data cleared", { description: "The weekly goal has been reset to 15 hours." }); }} /></div>
    </section>
  );
}
