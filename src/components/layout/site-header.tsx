"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Menu, X } from "lucide-react";
import { APP_NAME, NAV_LINKS } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : { user: null }))
      .then((data: { user?: { id: string } | null }) => {
        if (active) setLoggedIn(Boolean(data.user));
      })
      .catch(() => {
        if (active) setLoggedIn(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy/95 text-white backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal">
            <Eye className="h-5 w-5" aria-hidden />
          </span>
          {APP_NAME}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-5 lg:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm text-slate-200 transition-colors hover:text-white">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {loggedIn ? (
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3 text-white hover:bg-white/10 hover:text-white")}
            >
              Dashboard
            </Link>
          ) : (
            <Link
              href="/login"
              className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3 text-white hover:bg-white/10 hover:text-white")}
            >
              Log in
            </Link>
          )}
          <Link href="/analysis/new" className={cn(buttonVariants(), "h-9 bg-teal px-4 text-white hover:bg-teal-dark")}>
            Start Analysis
          </Link>
        </div>

        <button
          className="rounded-md p-2 hover:bg-white/10 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="border-t border-white/10 px-4 pb-4 lg:hidden">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 text-slate-200">
              {l.label}
            </Link>
          ))}
          <div className="mt-2 flex gap-2">
            <Link
              href={loggedIn ? "/dashboard" : "/login"}
              onClick={() => setOpen(false)}
              className={cn(buttonVariants({ variant: "outline" }), "h-10 flex-1 bg-transparent text-white hover:bg-white/10 hover:text-white")}
            >
              {loggedIn ? "Dashboard" : "Log in"}
            </Link>
            <Link href="/analysis/new" onClick={() => setOpen(false)} className={cn(buttonVariants(), "h-10 flex-1 bg-teal text-white hover:bg-teal-dark")}>
              Start Analysis
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
