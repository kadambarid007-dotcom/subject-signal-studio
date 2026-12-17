import { useEffect, useRef, useState } from "react";
import { BookOpen, CalendarDays, Check, Clock3, Sparkles } from "lucide-react";
import { sessionDateError } from "@/lib/study";
import { SUBJECTS, useToday, type SessionDraft } from "@/lib/store";

interface SessionFormProps {
  initial?: SessionDraft;
  onSubmit: (draft: SessionDraft) => boolean | void;
  submitLabel: string;
  onCancel?: () => void;
  title?: string;
}

type FieldErrors = Partial<Record<"date" | "subject" | "minutes" | "confidence", string>>;
const CUSTOM_SUBJECT = "__custom";
/** The date chosen on the new-session form, kept while the user visits other pages. */
const draft = { date: "" };

export function SessionForm({ initial, onSubmit, submitLabel, onCancel, title }: SessionFormProps) {
  const today = useToday();
  const initialSubject = initial?.subject ?? "";
  const initialCustom = initialSubject.length > 0 && !SUBJECTS.some((subject) => subject === initialSubject);
  const [date, setDate] = useState(() => initial?.date ?? draft.date);
  const [subjectChoice, setSubjectChoice] = useState(initialCustom ? CUSTOM_SUBJECT : initialSubject);
  const [customSubject, setCustomSubject] = useState(initialCustom ? initialSubject : "");
  const [minutes, setMinutes] = useState(initial ? String(initial.minutes) : "");
  const [confidence, setConfidence] = useState(initial?.confidence ?? 0);
  const [errors, setErrors] = useState<FieldErrors>({});
  const didSetInitialDate = useRef(Boolean(date));

  useEffect(() => {
    if (today && !didSetInitialDate.current) {
      setDate(today);
      didSetInitialDate.current = true;
    }
  }, [today]);

  const clearError = (field: keyof FieldErrors) => {
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const changeDate = (value: string) => {
    setDate(value);
    didSetInitialDate.current = true;
    if (!initial) draft.date = value;
    const message = value ? sessionDateError(value, today) : "";
    setErrors((current) => {
      const { date: _previous, ...rest } = current;
      return message ? { ...rest, date: message } : rest;
    });
  };

  const reset = () => {
    draft.date = "";
    setDate(today);
    setSubjectChoice("");
    setCustomSubject("");
    setMinutes("");
    setConfidence(0);
    setErrors({});
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const subject = (subjectChoice === CUSTOM_SUBJECT ? customSubject : subjectChoice).trim();
    const nextErrors: FieldErrors = {};
    const dateMessage = sessionDateError(date, today);
    if (dateMessage) nextErrors.date = dateMessage;
    if (!subject) nextErrors.subject = subjectChoice === CUSTOM_SUBJECT ? "Enter your custom subject name." : "Choose a subject.";
    else if (subject.length > 60) nextErrors.subject = "Keep the subject name to 60 characters or fewer.";
    if (!minutes.trim()) nextErrors.minutes = "Enter how many minutes you studied.";
    else if (!Number.isInteger(Number(minutes)) || Number(minutes) <= 0) nextErrors.minutes = "Minutes must be a positive whole number.";
    else if (Number(minutes) > 1440) nextErrors.minutes = "One session cannot exceed 1,440 minutes (24 hours).";
    if (!Number.isInteger(confidence) || confidence < 1 || confidence > 5) nextErrors.confidence = "Choose a confidence rating from 1 to 5.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    const result = onSubmit({ date, subject, minutes: Number(minutes), confidence });
    if (result !== false) reset();
  };

  return (
    <form className="space-y-5" onSubmit={submit} noValidate>
      {title && <h2 className="section-title">{title}</h2>}
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="label"><CalendarDays className="h-4 w-4" />Date</span>
          <input type="date" className="field" value={date} aria-label="Date" aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "date-error" : undefined} onChange={(event) => changeDate(event.target.value)} />
          {errors.date && <span id="date-error" className="field-error">{errors.date}</span>}
        </label>
        <label className="block">
          <span className="label"><BookOpen className="h-4 w-4" />Subject</span>
          <select className="field" value={subjectChoice} aria-label="Subject" aria-invalid={Boolean(errors.subject)} aria-describedby={errors.subject ? "subject-error" : undefined} onChange={(event) => { setSubjectChoice(event.target.value); clearError("subject"); }}>
            <option value="">Choose a subject</option>
            {SUBJECTS.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
            <option value={CUSTOM_SUBJECT}>Custom subject…</option>
          </select>
          {errors.subject && <span id="subject-error" className="field-error">{errors.subject}</span>}
        </label>
      </div>
      {subjectChoice === CUSTOM_SUBJECT && (
        <label className="block animate-in fade-in slide-in-from-top-1">
          <span className="label"><Sparkles className="h-4 w-4" />Custom subject name</span>
          <input className="field" value={customSubject} maxLength={60} placeholder="For example, Economics" aria-invalid={Boolean(errors.subject)} onChange={(event) => { setCustomSubject(event.target.value); clearError("subject"); }} />
        </label>
      )}
      <label className="block">
        <span className="label"><Clock3 className="h-4 w-4" />Minutes studied</span>
        <input type="number" inputMode="numeric" min={1} max={1440} step={1} className="field" value={minutes} placeholder="For example, 45" aria-label="Minutes studied" aria-invalid={Boolean(errors.minutes)} aria-describedby={errors.minutes ? "minutes-error" : undefined} onChange={(event) => { setMinutes(event.target.value); clearError("minutes"); }} />
        {errors.minutes ? <span id="minutes-error" className="field-error">{errors.minutes}</span> : <span className="field-hint">Enter a whole number between 1 and 1,440.</span>}
      </label>
      <fieldset>
        <legend className="label">How confident do you feel?</legend>
        <div className="grid grid-cols-5 gap-2" role="group" aria-label="Confidence from 1 to 5">
          {[1, 2, 3, 4, 5].map((rating) => (
            <button type="button" key={rating} aria-label={`Confidence ${rating}`} aria-pressed={confidence === rating} onClick={() => { setConfidence(rating); clearError("confidence"); }} className={`confidence-button ${confidence === rating ? "confidence-button-on" : ""}`}>
              {confidence === rating ? <Check className="h-5 w-5" /> : rating}
              <span className="sr-only">{rating} out of 5</span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground"><span>1 · Needs work</span><span>5 · Very confident</span></div>
        {errors.confidence && <p className="field-error">{errors.confidence}</p>}
      </fieldset>
      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
        {onCancel && <button type="button" className="btn-secondary flex-1" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="btn-primary flex-1">{submitLabel}</button>
      </div>
    </form>
  );
}
