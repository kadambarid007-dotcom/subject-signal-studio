import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Coffee, Pause, Play, RotateCcw, TimerReset, Trophy } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/Feedback";
import { SessionForm } from "@/components/SessionForm";
import { addSession, useToday } from "@/lib/store";

export const Route = createFileRoute("/focus")({
  head: () => ({ meta: [
    { title: "Focus Timer – StudySprint" },
    { name: "description", content: "Use a custom Pomodoro focus timer with short and long breaks, then save completed focus time." },
    { property: "og:title", content: "Focus Timer – StudySprint" },
    { property: "og:description", content: "Focus, rest and save your completed study time without counting breaks." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: FocusPage,
});

type TimerMode = "focus" | "short" | "long";
const MODES: { id: TimerMode; label: string; minutes: number }[] = [
  { id: "focus", label: "Focus", minutes: 25 },
  { id: "short", label: "Short break", minutes: 5 },
  { id: "long", label: "Long break", minutes: 15 },
];

function FocusPage() {
  const today = useToday();
  const [mode, setMode] = useState<TimerMode>("focus");
  const [focusMinutes, setFocusMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState("25");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [durationError, setDurationError] = useState("");
  const endAt = useRef(0);
  const totalSeconds = (mode === "focus" ? focusMinutes : MODES.find((item) => item.id === mode)?.minutes ?? 5) * 60;

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining === 0) {
        setRunning(false);
        if (mode === "focus") {
          setCompleted(true);
          toast.success("Focus sprint complete!", { description: "Nice work. You can now save this focus time as a study session." });
        } else toast.success("Break complete", { description: "Ready for another focused sprint?" });
      }
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [running, mode]);

  const changeMode = (next: TimerMode) => {
    const minutes = next === "focus" ? focusMinutes : MODES.find((item) => item.id === next)?.minutes ?? 5;
    setMode(next);
    setRunning(false);
    setCompleted(false);
    setSecondsLeft(minutes * 60);
  };
  const start = () => {
    endAt.current = Date.now() + secondsLeft * 1000;
    setRunning(true);
  };
  const pause = () => {
    setSecondsLeft(Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000)));
    setRunning(false);
  };
  const reset = () => {
    setRunning(false);
    setCompleted(false);
    setSecondsLeft(totalSeconds);
  };
  const applyDuration = () => {
    const value = Number(customMinutes);
    if (!Number.isInteger(value) || value < 1 || value > 180) {
      setDurationError("Choose a whole number from 1 to 180 minutes.");
      return;
    }
    setDurationError("");
    setFocusMinutes(value);
    if (mode === "focus") {
      setRunning(false);
      setCompleted(false);
      setSecondsLeft(value * 60);
    }
  };
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const elapsedFocusMinutes = Math.max(1, Math.round((totalSeconds - secondsLeft) / 60));
  const progress = totalSeconds ? Math.min(100, Math.max(0, ((totalSeconds - secondsLeft) / totalSeconds) * 100)) : 0;

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="One task at a time" title="Focus timer" description="Use a Pomodoro sprint or your own duration. Breaks never count as study time." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,.85fr)]">
        <section className="card text-center">
          <div className="mx-auto grid max-w-md grid-cols-3 gap-2 rounded-xl bg-muted p-1.5" role="tablist" aria-label="Timer mode">{MODES.map((item) => <button key={item.id} type="button" role="tab" aria-selected={mode === item.id} className={`timer-mode ${mode === item.id ? "timer-mode-on" : ""}`} onClick={() => changeMode(item.id)}>{item.label}</button>)}</div>
          <div className="timer-dial mx-auto my-8" style={{ background: `conic-gradient(var(--primary) ${progress * 3.6}deg, var(--secondary) 0)` }}>
            <div className="timer-dial-inner"><span className="font-display text-6xl font-bold tabular-nums tracking-tight sm:text-7xl" role="timer" aria-label={`${minutes} minutes ${seconds} seconds remaining`}>{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</span><span className="mt-2 text-sm text-muted-foreground">{running ? mode === "focus" ? "Stay with it" : "Take a real break" : secondsLeft < totalSeconds ? "Paused" : "Ready when you are"}</span></div>
          </div>
          <div className="mx-auto flex max-w-sm gap-3"><button type="button" className="btn-primary flex-1" onClick={running ? pause : start} disabled={secondsLeft === 0}>{running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}{running ? "Pause" : secondsLeft < totalSeconds ? "Resume" : "Start"}</button><button type="button" className="btn-secondary" onClick={reset}><RotateCcw className="h-4 w-4" />Reset</button></div>
          <p className="mt-5 text-sm text-muted-foreground">{mode === "focus" ? `${focusMinutes}-minute focus session` : `${totalSeconds / 60}-minute break · not added to study time`}</p>
        </section>
        <div className="space-y-6">
          <section className="card">
            <h2 className="section-title"><TimerReset className="h-5 w-5 text-primary" />Your focus duration</h2><p className="mt-1 text-sm text-muted-foreground">Set any whole duration from 1 to 180 minutes.</p>
            <div className="mt-4 flex gap-2"><label className="min-w-0 flex-1"><span className="sr-only">Custom focus minutes</span><input type="number" min={1} max={180} step={1} className="field" value={customMinutes} onChange={(event) => { setCustomMinutes(event.target.value); setDurationError(""); }} /></label><button type="button" className="btn-secondary" onClick={applyDuration}>Set duration</button></div>
            {durationError && <p className="field-error">{durationError}</p>}
          </section>
          <section className="card bg-gradient-mint"><Coffee className="h-6 w-6 text-primary" /><h2 className="section-title mt-3">Work with your energy</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">After four focus sprints, choose the 15-minute long break. Pause whenever you need; the countdown keeps your place.</p></section>
        </div>
      </div>
      {completed && mode === "focus" && <section className="card border-primary/40"><div className="mb-5 flex items-center gap-3"><span className="goal-icon"><Trophy className="h-6 w-6" /></span><div><h2 className="section-title">Save your completed sprint</h2><p className="text-sm text-muted-foreground">Actual focused time: {elapsedFocusMinutes} minutes. Break time is excluded.</p></div></div><SessionForm initial={{ date: today, subject: "", minutes: elapsedFocusMinutes, confidence: 0 }} submitLabel="Save focus session" onSubmit={(draft) => { try { addSession(draft); toast.success("Focus session saved to your study history"); setCompleted(false); setSecondsLeft(totalSeconds); return true; } catch (error) { toast.error("Could not save this session", { description: error instanceof Error ? error.message : "Please try again." }); return false; } }} /></section>}
    </div>
  );
}
