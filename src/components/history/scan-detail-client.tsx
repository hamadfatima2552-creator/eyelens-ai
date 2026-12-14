"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  Loader2,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ResultPanel } from "@/components/analysis/result-panel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DISCLAIMER_SHORT, DR_GRADES } from "@/lib/constants";
import type { DrGrade } from "@/types/analysis";

interface ScanDetail {
  id: string;
  title: string;
  imageMeta: { fileName?: string; mimeType?: string; sizeBytes?: number } | null;
  status: "pending" | "classified" | "inconclusive";
  prediction: {
    predictedGrade: DrGrade;
    scores: [number, number, number, number, number];
    topConfidence: number;
    isLowConfidence: boolean;
  } | null;
  modelInfo: { name: string; version: string; threshold: number } | null;
  notes: string;
  createdAt: string;
}

interface FeedbackDetail {
  id: string;
  helpful: boolean;
  comment: string;
}

export function ScanDetailClient({ id }: { id: string }) {
  const router = useRouter();
  const [scan, setScan] = useState<ScanDetail | null>(null);
  const [feedback, setFeedback] = useState<FeedbackDetail | null>(null);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [fbComment, setFbComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/scans/${id}`)
      .then(async (res) => {
        if (!res.ok) {
          const d = (await res.json()) as { error?: string };
          throw new Error(d.error ?? "Analysis record not found.");
        }
        return res.json() as Promise<{ scan: ScanDetail; feedback: FeedbackDetail | null }>;
      })
      .then((data) => {
        if (!active) return;
        setScan(data.scan);
        setTitle(data.scan.title);
        setNotes(data.scan.notes);
        setFeedback(data.feedback);
        setFbComment(data.feedback?.comment ?? "");
      })
      .catch((e) => {
        if (active) setError(e instanceof Error ? e.message : "Failed to load analysis.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  async function saveChanges(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch(`/api/scans/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, notes }),
      });
      const data = (await res.json()) as { scan?: ScanDetail; error?: string };
      if (!res.ok || !data.scan) throw new Error(data.error ?? "Failed to save changes.");
      setScan(data.scan);
      setSavedMsg("Notes and title saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function submitFeedback(helpful: boolean) {
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      const res = await fetch(`/api/scans/${id}/feedback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ helpful, comment: fbComment }),
      });
      const data = (await res.json()) as { feedback?: FeedbackDetail; error?: string };
      if (!res.ok || !data.feedback) throw new Error(data.error ?? "Failed to save feedback.");
      setFeedback(data.feedback);
      setSavedMsg("Feedback recorded.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save feedback.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/scans/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete record.");
      router.push("/history");
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete record.");
      setDeleting(false);
    }
  }

  function downloadReport() {
    if (!scan || !scan.prediction) return;
    const grade = DR_GRADES[scan.prediction.predictedGrade];
    const lines = [
      "EyeLens AI — Educational Retinal Fundus Analysis Report",
      "=======================================================",
      `Record ID: ${scan.id}`,
      `Title: ${scan.title}`,
      `Analyzed At: ${scan.createdAt}`,
      `Model: ${scan.modelInfo?.name ?? "eyelens_dr_efficientnetb0"} v${scan.modelInfo?.version ?? "1.0.0"}`,
      "",
      `Status: ${scan.prediction.isLowConfidence ? "Inconclusive (Low Confidence)" : "Classified"}`,
      `Predicted Grade: Grade ${grade.grade} — ${grade.name}`,
      `Top Model Confidence: ${(scan.prediction.topConfidence * 100).toFixed(1)}%`,
      "",
      "Confidence Scores by Grade (NOT disease probability):",
      ...DR_GRADES.map(
        (g) => `  - Grade ${g.grade} (${g.name}): ${(scan.prediction!.scores[g.grade] * 100).toFixed(1)}%`
      ),
      "",
      `Notes: ${scan.notes || "(none)"}`,
      "",
      "DISCLAIMER:",
      DISCLAIMER_SHORT,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eyelens-report-${scan.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return <Skeleton className="h-96 w-full rounded-xl" />;
  }

  if (!scan) {
    return (
      <div className="space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" aria-hidden />
          <AlertDescription>{error ?? "Record not found."}</AlertDescription>
        </Alert>
        <Link href="/history" className="inline-flex items-center gap-2 text-sm font-medium text-teal-dark underline">
          <ArrowLeft className="h-4 w-4" /> Back to Scan History
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link href="/history" className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-dark hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to Scan History
      </Link>

      <PageHeader
        title={scan.title}
        description={`Recorded on ${new Date(scan.createdAt).toLocaleString()}${
          scan.imageMeta?.fileName ? ` · Source file: ${scan.imageMeta.fileName} (not stored on server)` : ""
        }`}
        actions={
          <div className="flex flex-wrap gap-2">
            {scan.prediction && (
              <Button type="button" variant="outline" onClick={downloadReport} className="h-9">
                <Download className="h-4 w-4" aria-hidden /> Download Report
              </Button>
            )}
            <Button type="button" variant="destructive" disabled={deleting} onClick={handleDelete} className="h-9">
              {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" aria-hidden />}
              Delete
            </Button>
          </div>
        }
      />

      {error && (
        <Alert variant="destructive" role="alert">
          <AlertCircle className="h-4 w-4" aria-hidden />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {savedMsg && (
        <Alert>
          <Check className="h-4 w-4 text-teal-dark" aria-hidden />
          <AlertDescription>{savedMsg}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <ResultPanel
          result={
            scan.prediction
              ? {
                  scanId: scan.id,
                  predictedGrade: scan.prediction.predictedGrade,
                  scores: scan.prediction.scores,
                  topConfidence: scan.prediction.topConfidence,
                  isLowConfidence: scan.prediction.isLowConfidence,
                  modelVersion: scan.modelInfo?.version ?? "1.0.0",
                  analyzedAt: scan.createdAt,
                }
              : null
          }
        />

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-navy">Edit record notes</CardTitle>
              <CardDescription>Do not enter personally identifiable patient information.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={saveChanges} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="detail-title">Title</Label>
                  <Input
                    id="detail-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    maxLength={120}
                    className="h-10"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="detail-notes">Notes</Label>
                  <Textarea
                    id="detail-notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    maxLength={2000}
                  />
                </div>
                <Button type="submit" disabled={saving} className="h-9 bg-teal text-white hover:bg-teal-dark">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save notes"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-navy">Feedback on AI result</CardTitle>
              <CardDescription>
                {feedback
                  ? `Recorded: ${feedback.helpful ? "Helpful" : "Needs improvement"}`
                  : "Share whether this educational result presentation was helpful."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={fbComment}
                onChange={(e) => setFbComment(e.target.value)}
                placeholder="Optional comment"
                rows={2}
                maxLength={1000}
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={saving}
                  onClick={() => submitFeedback(true)}
                  className="bg-teal text-white hover:bg-teal-dark"
                >
                  <ThumbsUp className="h-3.5 w-3.5" aria-hidden /> Helpful
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={saving}
                  onClick={() => submitFeedback(false)}
                >
                  <ThumbsDown className="h-3.5 w-3.5" aria-hidden /> Needs improvement
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
