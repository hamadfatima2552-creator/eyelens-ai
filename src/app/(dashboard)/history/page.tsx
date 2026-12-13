import type { Metadata } from "next";
import { HistoryClient } from "@/components/history/history-client";

export const metadata: Metadata = { title: "Scan History – EyeLens AI" };

export default function HistoryPage() {
  return <HistoryClient />;
}
