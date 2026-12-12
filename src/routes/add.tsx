import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Lightbulb, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { SessionForm } from "@/components/SessionForm";
import { PageHeader } from "@/components/Feedback";
import { addSession } from "@/lib/store";

export const Route = createFileRoute("/add")({
  head: () => ({ meta: [
    { title: "Add Study Session – StudySprint" },
    { name: "description", content: "Log study minutes, subject, date and confidence with clear validation." },
    { property: "og:title", content: "Add Study Session – StudySprint" },
    { property: "og:description", content: "Save a study session in seconds, including a custom subject." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AddPage,
});

function AddPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Build your study record" title="Add a study session" description="Log what you studied and how confident you feel. Every total and chart updates immediately." />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,.6fr)]">
        <section className="card">
          <SessionForm submitLabel="Save study session" onSubmit={(draft) => {
            try {
              addSession(draft);
              toast.success("Study session saved", { description: `${draft.minutes} minutes of ${draft.subject} added to your dashboard.` });
              return true;
            } catch (error) {
              toast.error("Could not save this session", { description: error instanceof Error ? error.message : "Please check the details and try again." });
              return false;
            }
          }} />
        </section>
        <aside className="space-y-4">
          <div className="card bg-gradient-mint">
            <Lightbulb className="mb-3 h-6 w-6 text-primary" />
            <h2 className="section-title">A useful habit</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Record your honest confidence rating. StudySprint uses it to suggest which subject deserves your next revision session.</p>
          </div>
          <div className="card space-y-3 text-sm">
            <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-primary" />Private by design</p>
            <p className="leading-6 text-muted-foreground">No account or personal details needed. Your records stay in this browser.</p>
            <Link to="/history" className="flex items-center gap-2 font-semibold text-primary hover:underline"><CheckCircle2 className="h-4 w-4" />Review saved history</Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
