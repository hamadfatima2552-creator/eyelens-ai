import type { Metadata } from "next";
import { ModelPerformanceClient } from "@/components/model/model-performance-client";

export const metadata: Metadata = { title: "Model Performance – EyeLens AI" };

export default function ModelPerformancePage() {
  return <ModelPerformanceClient />;
}
