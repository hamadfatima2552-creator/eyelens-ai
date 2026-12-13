import { AppShell } from "@/components/layout/app-shell";

// NOTE: Route protection is added with real authentication in Phase 3.
export default function DashboardGroupLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
