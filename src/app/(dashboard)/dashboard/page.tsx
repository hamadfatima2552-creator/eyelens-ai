import type { Metadata } from "next";
import { DashboardClient } from "@/components/dashboard/dashboard-client";

export const metadata: Metadata = { title: "Dashboard – EyeLens AI" };

export default function DashboardPage() {
  return <DashboardClient />;
}
