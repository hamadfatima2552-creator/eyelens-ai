"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileSearch, HelpCircle, Layers, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/dashboard/stat-card";
import { SeverityChart, type SeverityDatum } from "@/components/dashboard/severity-chart";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface RecentScan {
  id: string;
  title: string;
  status: "pending" | "classified" | "inconclusive";
  predictedGrade: number | null;
  notes: string;
  createdAt: string;
}

interface DashboardStats {
  totalScans: number;
  completedAnalyses: number;
  inconclusiveResults: number;
  pendingScans: number;
  severityDistribution: SeverityDatum[];
  recentScans: RecentScan[];
}

export function DashboardClient() {
  const [userName, setUserName] = useState<string | null>(null);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/auth/me").then((r) => (r.ok ? r.json() : { user: null })),
      fetch("/api/stats").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([meData, statsData]) => {
        if (!active) return;
        setUserName(meData?.user?.name ?? null);
        setStats(statsData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const newAnalysis = (
    <Link href="/analysis/new" className={cn(buttonVariants(), "h-10 gap-2 bg-teal px-4 text-white hover:bg-teal-dark")}>
      <Plus className="h-4 w-4" aria-hidden /> New Analysis
    </Link>
  );

  return (
    <>
      <PageHeader
        title={userName ? `Welcome back, ${userName}` : "Dashboard"}
        description="An overview of your recorded retinal analyses."
        actions={newAnalysis}
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            label="Total scans"
            value={String(stats?.totalScans ?? 0)}
            hint={stats?.totalScans ? "Recorded in your account" : "No scans recorded yet"}
            icon={Layers}
          />
          <StatCard
            label="Completed analyses"
            value={String(stats?.completedAnalyses ?? 0)}
            hint={stats?.completedAnalyses ? "Conclusive EfficientNetB0 grades" : "No conclusive analyses yet"}
            icon={CheckCircle2}
          />
          <StatCard
            label="Inconclusive results"
            value={String(stats?.inconclusiveResults ?? 0)}
            hint="Low-confidence results appear here"
            icon={HelpCircle}
          />
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-navy">Severity distribution</CardTitle>
            <CardDescription>Number of analyses per diabetic retinopathy grade.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-64 w-full rounded-lg" />
            ) : (
              <SeverityChart data={stats?.severityDistribution ?? []} />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-navy">Recent analyses</CardTitle>
            <CardDescription>Your latest records.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-52 w-full rounded-lg" />
            ) : stats && stats.recentScans.length > 0 ? (
              <ul className="divide-y">
                {stats.recentScans.map((scan) => (
                  <li key={scan.id} className="py-3 first:pt-0 last:pb-0">
                    <Link
                      href={`/history/${scan.id}`}
                      className="flex items-center justify-between gap-3 rounded-lg transition hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-navy hover:underline">{scan.title}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(scan.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Badge
                        variant={scan.status === "inconclusive" ? "destructive" : "secondary"}
                        className="shrink-0 capitalize"
                      >
                        {scan.status === "inconclusive"
                          ? "Inconclusive"
                          : scan.predictedGrade !== null
                            ? `Grade ${scan.predictedGrade}`
                            : scan.status}
                      </Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={FileSearch}
                title="No analyses yet"
                description="Your scan history will appear here once you create or run analyses."
                action={newAnalysis}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
