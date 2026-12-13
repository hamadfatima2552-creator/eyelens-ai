import Link from "next/link";
import type { Metadata } from "next";
import { History, Plus, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { DR_GRADES } from "@/lib/constants";

export const metadata: Metadata = { title: "Scan History – EyeLens AI" };

export default function HistoryPage() {
  return (
    <>
      <PageHeader title="Scan History" description="Search, filter and review your past analyses." />
      <Card>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
            <div className="space-y-1.5">
              <Label htmlFor="q">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
                <Input id="q" disabled placeholder="Search titles and notes" className="h-10 pl-9" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="grade">Grade</Label>
              <select id="grade" disabled className="h-10 w-full rounded-lg border bg-white px-3 text-sm disabled:opacity-60">
                <option>All grades</option>
                {DR_GRADES.map((g) => (
                  <option key={g.grade}>Grade {g.grade} – {g.name}</option>
                ))}
              </select>
            </div>
          </div>
          <EmptyState
            icon={History}
            title="No scan records"
            description="Saved analyses will be listed here with search, filters, notes and delete options once accounts and the database are enabled."
            action={
              <Link href="/analysis/new" className={cn(buttonVariants(), "h-10 gap-2 bg-teal px-4 text-white hover:bg-teal-dark")}>
                <Plus className="h-4 w-4" aria-hidden /> New Analysis
              </Link>
            }
          />
        </CardContent>
      </Card>
    </>
  );
}
