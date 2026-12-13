import Link from "next/link";
import type { Metadata } from "next";
import { CheckCircle2, FileSearch, HelpCircle, Layers, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
import { SeverityChart } from "@/components/dashboard/severity-chart";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard – EyeLens AI" };

// Counts are genuine zeros: no database or scans exist yet (Phase 3 and 6).
export default function DashboardPage() {
  const newAnalysis = (
    <Link href="/analysis/new" className={cn(buttonVariants(), "h-10 gap-2 bg-teal px-4 text-white hover:bg-teal-dark")}>
      <Plus className="h-4 w-4" aria-hidden /> New Analysis
    </Link>
  );

  return (
    <>
      <PageHeader title="Dashboard" description="An overview of your analyses." actions={newAnalysis} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total scans" value="0" hint="No scans recorded yet" icon={Layers} />
        <StatCard label="Completed analyses" value="0" hint="Awaiting the trained model" icon={CheckCircle2} />
        <StatCard label="Inconclusive results" value="0" hint="Low-confidence results appear here" icon={HelpCircle} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-navy">Severity distribution</CardTitle>
            <CardDescription>Number of analyses per diabetic retinopathy grade.</CardDescription>
          </CardHeader>
          <CardContent>
            <SeverityChart data={[]} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-navy">Recent analyses</CardTitle>
            <CardDescription>Your latest scans.</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={FileSearch}
              title="No analyses yet"
              description="Upload a retinal fundus image to start. Your history will be saved here once accounts are enabled."
              action={newAnalysis}
            />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
