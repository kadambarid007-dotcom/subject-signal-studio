import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookCheck, BrainCircuit, CalendarDays, Database } from "lucide-react";
import { PageHeader } from "@/components/Feedback";
import { StudyCoach } from "@/components/StudyCoach";
import { RevisionReminders } from "@/components/RevisionReminders";
import { ExamCountdown } from "@/components/ExamCountdown";
import { DataManagement } from "@/components/DataManagement";
import { useStore, useToday } from "@/lib/store";

export const Route = createFileRoute("/tools")({
  head: () => ({ meta: [
    { title: "Study Tools & Data – StudySprint" },
    { name: "description", content: "Use a rule-based study coach, revision reminders, exam countdowns and safe data tools." },
    { property: "og:title", content: "Study Tools & Data – StudySprint" },
    { property: "og:description", content: "Personal study guidance and complete control over your local data." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ToolsPage,
});

type ToolTab = "coach" | "revision" | "exams" | "data";
const TABS = [
  { id: "coach", label: "Study Coach", icon: BrainCircuit },
  { id: "revision", label: "Revision", icon: BookCheck },
  { id: "exams", label: "Exams", icon: CalendarDays },
  { id: "data", label: "Data", icon: Database },
] as const;

function ToolsPage() {
  const state = useStore();
  const today = useToday();
  const [tab, setTab] = useState<ToolTab>("coach");
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Plan your next move" title="Study tools" description="Actionable guidance, revision tracking, exam countdowns and complete control of your local records." />
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted p-1.5 sm:grid-cols-4" role="tablist" aria-label="Study tools">{TABS.map((item) => <button type="button" role="tab" aria-selected={tab === item.id} key={item.id} className={`tool-tab ${tab === item.id ? "tool-tab-on" : ""}`} onClick={() => setTab(item.id)}><item.icon className="h-4 w-4" />{item.label}</button>)}</div>
      <div role="tabpanel" className="animate-in fade-in slide-in-from-bottom-1" key={tab}>
        {tab === "coach" && <StudyCoach state={state} today={today} />}
        {tab === "revision" && <RevisionReminders state={state} today={today} />}
        {tab === "exams" && <ExamCountdown state={state} today={today} />}
        {tab === "data" && <DataManagement state={state} today={today} />}
      </div>
    </div>
  );
}
