import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";

// Route protection for personal routes is enforced in src/proxy.ts and in every /api/* handler.
export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50" />}>
      <AppShell>{children}</AppShell>
    </Suspense>
  );
}
