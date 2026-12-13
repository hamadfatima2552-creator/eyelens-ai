"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, Menu, X } from "lucide-react";
import { APP_NAME, NAV_LINKS } from "@/lib/constants";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal">
            <Eye className="h-5 w-5" aria-hidden />
          </span>
          {APP_NAME}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-slate-200 hover:text-white">
              {l.label}
            </a>
          ))}
          <span
            className="rounded-md border border-white/20 px-3 py-1.5 text-sm text-slate-300"
            title="Available in Phase 3"
          >
            Login (coming soon)
          </span>
        </nav>

        <button
          className="rounded-md p-2 hover:bg-white/10 md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <nav aria-label="Mobile" className="border-t border-white/10 px-4 pb-4 md:hidden">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-3 text-slate-200"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
