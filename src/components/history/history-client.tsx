"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  History,
  Loader2,
  Pencil,
  Plus,
  Search,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { DR_GRADES } from "@/lib/constants";

interface ScanRecord {
  id: string;
  title: string;
  status: "pending" | "classified" | "inconclusive";
  prediction: {
    predictedGrade: number;
    scores: number[];
    topConfidence: number;
    isLowConfidence: boolean;
  } | null;
  notes: string;
  createdAt: string;
}

export function HistoryClient() {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  // Feedback state
  const [feedbackId, setFeedbackId] = useState<string | null>(null);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [feedbackSavedId, setFeedbackSavedId] = useState<string | null>(null);

  const loadScans = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (gradeFilter !== "all") params.set("grade", gradeFilter);
    if (statusFilter !== "all") params.set("status", statusFilter);

    try {
      const res = await fetch(`/api/scans?${params.toString()}`);
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to load scan history.");
      }
      const data = (await res.json()) as { scans: ScanRecord[] };
      setScans(data.scans);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load scan history.");
    } finally {
      setLoading(false);
    }
  }, [query, gradeFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadScans();
    }, 200);
    return () => clearTimeout(timer);
  }, [loadScans]);

  function startEdit(scan: ScanRecord) {
    setEditingId(scan.id);
    setEditTitle(scan.title);
    setEditNotes(scan.notes);
  }

  async function saveEdit(id: string) {
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/scans/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle, notes: editNotes }),
      });
      const data = (await res.json()) as { scan?: ScanRecord; error?: string };
      if (!res.ok || !data.scan) {
        throw new Error(data.error ?? "Failed to update record.");
      }
      setScans((prev) => prev.map((s) => (s.id === id ? data.scan! : s)));
      setEditingId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update record.");
    } finally {
      setSavingId(null);
    }
  }

  async function deleteScan(id: string) {
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/scans/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to delete record.");
      }
      setScans((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete record.");
    } finally {
      setSavingId(null);
    }
  }

  async function submitFeedback(id: string, helpful: boolean) {
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/scans/${id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ helpful, comment: feedbackComment }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to submit feedback.");
      }
      setFeedbackId(null);
      setFeedbackComment("");
      setFeedbackSavedId(id);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit feedback.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <>
      <PageHeader title="Scan History" description="Search, filter, annotate and manage your own analysis records." />
      <Card>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_200px_180px]">
            <div className="space-y-1.5">
              <Label htmlFor="q">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden />
                <Input
                  id="q"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search titles and notes"
                  className="h-10 pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="grade">Grade</Label>
              <select
                id="grade"
                value={gradeFilter}
                onChange={(e) => setGradeFilter(e.target.value)}
                className="h-10 w-full rounded-lg border bg-white px-3 text-sm"
              >
                <option value="all">All grades</option>
                {DR_GRADES.map((g) => (
                  <option key={g.grade} value={String(g.grade)}>
                    Grade {g.grade} – {g.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 w-full rounded-lg border bg-white px-3 text-sm"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="classified">Classified</option>
                <option value="inconclusive">Inconclusive</option>
              </select>
            </div>
          </div>

          {error && (
            <Alert variant="destructive" role="alert">
              <AlertCircle className="h-4 w-4" aria-hidden />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-24 w-full rounded-xl" />
            </div>
          ) : scans.length === 0 ? (
            <EmptyState
              icon={History}
              title="No scan records found"
              description="Your saved analyses will appear here once created. AI classification unlocks when the trained model is integrated."
              action={
                <Link href="/analysis/new" className={cn(buttonVariants(), "h-10 gap-2 bg-teal px-4 text-white hover:bg-teal-dark")}>
                  <Plus className="h-4 w-4" aria-hidden /> New Analysis
                </Link>
              }
            />
          ) : (
            <ul className="space-y-4">
              {scans.map((scan) => (
                <li key={scan.id} className="rounded-xl border bg-white p-4 shadow-sm">
                  {editingId === scan.id ? (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor={`title-${scan.id}`}>Title</Label>
                        <Input
                          id={`title-${scan.id}`}
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="h-9"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor={`notes-${scan.id}`}>Notes</Label>
                        <Textarea
                          id={`notes-${scan.id}`}
                          value={editNotes}
                          onChange={(e) => setEditNotes(e.target.value)}
                          rows={3}
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingId === scan.id}
                          onClick={() => saveEdit(scan.id)}
                          className="bg-teal text-white hover:bg-teal-dark"
                        >
                          {savingId === scan.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                          Save
                        </Button>
                        <Button type="button" size="sm" variant="outline" onClick={() => setEditingId(null)}>
                          <X className="h-3.5 w-3.5" /> Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/history/${scan.id}`} className="font-semibold text-navy hover:underline">
                            {scan.title}
                          </Link>
                          <Badge
                            variant={scan.status === "inconclusive" ? "destructive" : "secondary"}
                            className="capitalize"
                          >
                            {scan.status === "inconclusive"
                              ? `Inconclusive (Top: Grade ${scan.prediction?.predictedGrade ?? "?"})`
                              : scan.prediction
                                ? `Grade ${scan.prediction.predictedGrade} (${(scan.prediction.topConfidence * 100).toFixed(1)}%)`
                                : scan.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500">
                          Created {new Date(scan.createdAt).toLocaleString()}
                        </p>
                        {scan.notes && <p className="text-sm text-slate-700">{scan.notes}</p>}
                        {feedbackSavedId === scan.id && (
                          <p className="text-xs font-medium text-teal-dark">Feedback saved. Thank you.</p>
                        )}
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <Button type="button" size="sm" variant="outline" onClick={() => startEdit(scan)}>
                          <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => setFeedbackId(feedbackId === scan.id ? null : scan.id)}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden /> Feedback
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          disabled={savingId === scan.id}
                          onClick={() => deleteScan(scan.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden /> Delete
                        </Button>
                      </div>
                    </div>
                  )}

                  {feedbackId === scan.id && (
                    <div className="mt-4 space-y-2 rounded-lg border bg-slate-50 p-3">
                      <Label htmlFor={`fb-${scan.id}`}>Optional feedback comment</Label>
                      <Textarea
                        id={`fb-${scan.id}`}
                        value={feedbackComment}
                        onChange={(e) => setFeedbackComment(e.target.value)}
                        placeholder="Share feedback on this record (do not include personal or patient details)"
                        rows={2}
                      />
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          size="sm"
                          disabled={savingId === scan.id}
                          onClick={() => submitFeedback(scan.id, true)}
                          className="bg-teal text-white hover:bg-teal-dark"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden /> Helpful
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={savingId === scan.id}
                          onClick={() => submitFeedback(scan.id, false)}
                        >
                          <ThumbsDown className="h-3.5 w-3.5" aria-hidden /> Needs improvement
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
