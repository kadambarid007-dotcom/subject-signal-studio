import { useEffect, useState } from "react";
import { SUBJECTS, type Session, type Subject, useToday } from "@/lib/store";

type Draft = Omit<Session, "id">;
export function SessionForm({ initial, onSubmit, submitLabel, onCancel }: {
  initial?: Draft; onSubmit: (d: Draft) => void; submitLabel: string; onCancel?: () => void;
}) {
  const [date, setDate] = useState(initial?.date ?? "");
  const today = useToday();
  useEffect(() => { if (!date && today) setDate(today); }, [date, today]);
  const [subject, setSubject] = useState<Subject>(initial?.subject ?? "Physics");
  const [minutes, setMinutes] = useState(String(initial?.minutes ?? 60));
  const [confidence, setConfidence] = useState(initial?.confidence ?? 3);
  const [error, setError] = useState("");
  return (
    <form className="space-y-4" onSubmit={(e) => {
      e.preventDefault();
      const m = Number(minutes);
      if (!date) return setError("Please choose a date.");
      if (!Number.isFinite(m) || m < 1 || m > 1440) return setError("Minutes must be between 1 and 1440.");
      setError("");
      onSubmit({ date, subject, minutes: Math.round(m), confidence });
    }}>
      <label className="block"><span className="label">Date</span>
        <input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <div><span className="label">Subject</span>
        <div className="flex flex-wrap gap-2">{SUBJECTS.map((s) => (
          <button type="button" key={s} onClick={() => setSubject(s)} className={`chip ${subject === s ? "chip-on" : ""}`}>{s}</button>
        ))}</div></div>
      <label className="block"><span className="label">Minutes studied</span>
        <input type="number" min={1} max={1440} className="field" value={minutes} onChange={(e) => setMinutes(e.target.value)} /></label>
      <div><span className="label">Confidence (1–5)</span>
        <div className="flex gap-2">{[1, 2, 3, 4, 5].map((n) => (
          <button type="button" key={n} aria-label={`Confidence ${n}`} onClick={() => setConfidence(n)}
            className={`chip h-11 w-11 justify-center text-base ${confidence === n ? "chip-on" : ""}`}>{n}</button>
        ))}</div></div>
      {error && <p className="text-sm font-medium text-destructive">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" className="btn-primary flex-1">{submitLabel}</button>
        {onCancel && <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
