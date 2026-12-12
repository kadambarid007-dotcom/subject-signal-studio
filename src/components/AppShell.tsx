import { Link } from "@tanstack/react-router";
import { BarChart3, History, LayoutDashboard, Moon, PlusCircle, Sun, Target, TimerReset, Wrench, Zap } from "lucide-react";
import type { ReactNode } from "react";
import { useTheme } from "@/hooks/use-theme";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/add", label: "Add", icon: PlusCircle },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/history", label: "History", icon: History },
  { to: "/goal", label: "Goal", icon: Target },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { theme, ready, toggleTheme } = useTheme();
  return (
    <div className="app-background min-h-screen pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="StudySprint dashboard">
            <span className="brand-mark"><Zap className="h-5 w-5" /></span>
            <span className="font-display text-xl font-bold tracking-tight">Study<span className="text-primary">Sprint</span></span>
          </Link>
          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV.map((item) => (
              <Link key={item.to} to={item.to} activeOptions={{ exact: true }} className="navlink" activeProps={{ className: "navlink-on" }}>
                <item.icon className="h-4 w-4" />{item.label}
              </Link>
            ))}
            <Link to="/focus" activeOptions={{ exact: true }} className="navlink" activeProps={{ className: "navlink-on" }}><TimerReset className="h-4 w-4" />Focus</Link>
          </nav>
          <div className="ml-auto flex items-center gap-1 lg:ml-2">
            <Link to="/tools" className="icon-button" activeProps={{ className: "icon-button-on" }} aria-label="Study tools and data management" title="Study tools"><Wrench className="h-5 w-5" /><span className="hidden xl:inline">Tools</span></Link>
            <button type="button" className="icon-button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"}>
              {ready && theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      <nav className="mobile-nav fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card/95 backdrop-blur-xl lg:hidden" aria-label="Mobile navigation">
        {NAV.map((item) => (
          <Link key={item.to} to={item.to} activeOptions={{ exact: true }} className="tab" activeProps={{ className: "tab-on" }}>
            <item.icon className="h-5 w-5" /><span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
