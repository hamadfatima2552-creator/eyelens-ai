import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { AnalysisWorkspace } from "@/components/analysis/analysis-workspace";

export const metadata: Metadata = { title: "New Analysis – EyeLens AI" };

export default function NewAnalysisPage() {
  return (
    <>
      <PageHeader title="New Analysis" description="Upload a retinal fundus image to preview the analysis workflow." />
      <AnalysisWorkspace />
    </>
  );
}
