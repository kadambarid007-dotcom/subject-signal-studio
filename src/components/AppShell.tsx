import { Link } from "@tanstack/react-router";
import { LayoutDashboard, PlusCircle, BarChart3, History, Target } from "lucide-react";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/add", label: "Add", icon: PlusCircle },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/history", label: "History", icon: History },
  { to: "/goal", label: "Goal", icon: Target },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen pb-24 md:pb-8">
      <header className="sticky top-0 z-10 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-display text-xl font-bold">Study<span className="text-primary">Sprint</span></Link>
          <nav className="hidden gap-1 md:flex">{NAV.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="navlink" activeProps={{ className: "navlink-on" }}>
              <n.icon className="h-4 w-4" />{n.label}</Link>
          ))}</nav>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t bg-card md:hidden">{NAV.map((n) => (
        <Link key={n.to} to={n.to} activeOptions={{ exact: true }} className="tab" activeProps={{ className: "tab-on" }}>
          <n.icon className="h-5 w-5" />{n.label}</Link>
      ))}</nav>
    </div>
  );
}
