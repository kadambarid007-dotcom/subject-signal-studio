import type { LucideIcon } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="page-title">{title}</h1>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, actionLabel }: { icon: LucideIcon; title: string; description: string; actionLabel?: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon className="h-7 w-7" /></div>
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <p className="max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {actionLabel && <Link to="/add" className="btn-primary mt-1">{actionLabel}</Link>}
    </div>
  );
}

export function SectionHeading({ icon: Icon, title, description, action }: { icon?: LucideIcon; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h2 className="section-title">{Icon && <Icon className="h-5 w-5 text-primary" />}{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
