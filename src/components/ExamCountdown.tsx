import { useState } from "react";
import { CalendarDays, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { SectionHeading } from "@/components/Feedback";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { daysBetween, examDateError } from "@/lib/study";
import { addExam, deleteExam, type StudyState } from "@/lib/store";

export function ExamCountdown({ state, today }: { state: StudyState; today: string }) {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");
  const exams = state.exams.toSorted((a, b) => a.date.localeCompare(b.date));
  return (
    <section className="card">
      <SectionHeading icon={CalendarDays} title="Exam countdown" description="Add fictional or real exam names and dates—no personal information required." />
      <form className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_180px_auto]" onSubmit={(event) => {
        event.preventDefault();
        if (!name.trim()) { setError("Enter an exam name."); return; }
        const dateMessage = examDateError(date, today);
        if (dateMessage) { setError(dateMessage); return; }
        if (state.exams.some((exam) => exam.name.toLocaleLowerCase() === name.trim().toLocaleLowerCase() && exam.date === date)) { setError("This exam is already saved."); return; }
        try {
          addExam(name, date);
          setName(""); setDate(""); setError("");
          toast.success("Exam countdown added");
        } catch { toast.error("Could not save the exam", { description: "Check browser storage permissions and try again." }); }
      }} noValidate>
        <label><span className="label">Exam name</span><input className="field" aria-label="Exam name" value={name} maxLength={100} placeholder="For example, Physics final" onChange={(event) => { setName(event.target.value); setError(""); }} /></label>
        <label><span className="label">Exam date</span><input type="date" className="field" aria-label="Exam date" value={date} onChange={(event) => { setDate(event.target.value); setError(event.target.value ? examDateError(event.target.value, today) : ""); }} /></label>
        <button type="submit" className="btn-primary self-end">Add exam</button>
        {error && <p className="field-error sm:col-span-3">{error}</p>}
      </form>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">{exams.map((exam) => {
        const days = daysBetween(today, exam.date);
        return <article key={exam.id} className="flex items-center gap-3 rounded-xl border p-4"><div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{exam.name}</h3><p className="text-sm text-muted-foreground">{exam.date}</p><p className="mt-1 font-display text-lg font-bold text-primary">{days < 0 ? "Date passed" : days === 0 ? "Today" : `${days} ${days === 1 ? "day" : "days"} left`}</p></div><ConfirmDialog trigger={<button type="button" className="icon-button text-destructive" aria-label={`Delete ${exam.name}`}><Trash2 className="h-4 w-4" /></button>} title="Delete this exam?" description={`${exam.name} · ${exam.date}`} confirmLabel="Delete exam" destructive onConfirm={() => { deleteExam(exam.id); toast.success("Exam removed"); }} /></article>;
      })}</div>
      {!exams.length && <p className="mt-4 rounded-xl bg-muted p-4 text-sm text-muted-foreground">No exams saved yet. Add one above to start a countdown.</p>}
    </section>
  );
}
