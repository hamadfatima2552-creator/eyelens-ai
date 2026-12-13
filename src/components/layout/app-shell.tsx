"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  FileSearch,
  History,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Plus,
  Settings,
  User,
  X,
} from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DisclaimerBanner } from "@/components/shared/disclaimer-banner";

const ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analysis/new", label: "New Analysis", icon: FileSearch },
  { href: "/history", label: "Scan History", icon: History },
  { href: "/diseases", label: "Disease Information", icon: BookOpen },
  { href: "/model-performance", label: "Model Performance", icon: LineChart },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface HeaderUser {
  id: string;
  name: string;
  email: string;
}

function NavList({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Application" className="flex flex-col gap-1 p-3">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            title={collapsed ? label : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              active ? "bg-teal text-white" : "text-slate-200 hover:bg-white/10 hover:text-white",
              collapsed && "justify-center px-2"
            )}
          >
            <Icon className="h-5 w-5 shrink-0" aria-hidden />
            <span className={cn(collapsed && "sr-only")}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function Brand({ collapsed }: { collapsed: boolean }) {
  return (
    <Link href="/" className="flex h-16 items-center gap-2 px-4 font-semibold text-white">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal">
        <Eye className="h-5 w-5" aria-hidden />
      </span>
      <span className={cn(collapsed && "sr-only")}>{APP_NAME}</span>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: HeaderUser | null }) => {
        if (active) setUser(data.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col bg-navy transition-[width] duration-200 md:flex",
          collapsed ? "w-[72px]" : "w-64"
        )}
      >
        <Brand collapsed={collapsed} />
        <div className="flex-1 overflow-y-auto">
          <NavList collapsed={collapsed} />
        </div>
        <button
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="m-3 flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white"
        >
          {collapsed ? (
            <ChevronsRight className="h-5 w-5" />
          ) : (
            <>
              <ChevronsLeft className="h-5 w-5" /> Collapse
            </>
          )}
        </button>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-navy">
            <div className="flex items-center justify-between pr-3">
              <Brand collapsed={false} />
              <button
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-2 text-white hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavList collapsed={false} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-white px-4 sm:px-6">
          <button
            className="rounded-md p-2 hover:bg-slate-100 md:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-sm text-slate-600 sm:block">Educational research prototype</p>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <Link href="/analysis/new" className={cn(buttonVariants(), "h-9 bg-teal px-3 text-white hover:bg-teal-dark")}>
              <Plus className="h-4 w-4" aria-hidden /> New Analysis
            </Link>
            {user ? (
              <>
                <Link
                  href="/profile"
                  className="flex h-9 max-w-[160px] items-center gap-2 rounded-full border px-3 text-sm text-slate-700 hover:bg-slate-100"
                  title={user.email}
                >
                  <User className="h-4 w-4 shrink-0 text-teal-dark" aria-hidden />
                  <span className="truncate">{user.name}</span>
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="h-9 px-3 text-slate-700"
                  aria-label="Log out"
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  <span className="hidden sm:inline">Log out</span>
                </Button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex h-9 items-center gap-2 rounded-full border px-3 text-sm text-slate-700 hover:bg-slate-100"
              >
                <User className="h-4 w-4" aria-hidden /> Log in
              </Link>
            )}
          </div>
        </header>

        <main id="main" className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>

        <div className="border-t bg-white p-4 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <DisclaimerBanner />
          </div>
        </div>
      </div>
    </div>
  );
}
