import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { SessionForm } from "@/components/SessionForm";
import { addSession } from "@/lib/store";

export const Route = createFileRoute("/add")({
  head: () => ({ meta: [
    { title: "Add Study Session – StudySprint" },
    { name: "description", content: "Log a study session with subject, minutes and confidence." },
    { property: "og:title", content: "Add Study Session – StudySprint" },
    { property: "og:description", content: "Log a study session in seconds." },
  ] }),
  component: AddPage,
});

function AddPage() {
  const nav = useNavigate();
  return (
    <div className="mx-auto max-w-lg card">
      <h1 className="mb-4 font-display text-2xl font-bold">Add study session</h1>
      <SessionForm submitLabel="Save session" onSubmit={(d) => { addSession(d); toast.success("Session saved!"); void nav({ to: "/" }); }} />
    </div>
  );
}
