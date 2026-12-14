"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Download,
  ImageUp,
  Info,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UPLOAD_RULES, validateImageFile } from "@/lib/upload";
import { DISCLAIMER_SHORT, DR_GRADES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { AnalysisResult } from "@/types/analysis";
import { ResultPanel } from "@/components/analysis/result-panel";

interface UsageInfo {
  used: number;
  limit: number;
  remaining: number;
}

export function AnalysisWorkspace() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [modelAvailable, setModelAvailable] = useState(false);
  const [statusLoaded, setStatusLoaded] = useState(false);
  const [usage, setUsage] = useState<UsageInfo | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const lastAutoTitleRef = useRef<string>("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<(AnalysisResult & { scanId?: string }) | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/model/status").then((r) => (r.ok ? r.json() : { available: false })),
      fetch("/api/usage").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([statusData, usageData]) => {
        if (!active) return;
        setModelAvailable(Boolean(statusData?.available));
        if (usageData && typeof usageData.remaining === "number") {
          setUsage(usageData as UsageInfo);
        }
      })
      .finally(() => {
        if (active) setStatusLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const selectFile = useCallback((f: File | undefined) => {
    if (!f) return;
    const problem = validateImageFile(f);
    if (problem) {
      setError(problem);
      return;
    }
    setError(null);
    setResult(null);
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    const suggested = f.name.replace(/\.[^.]+$/, "").slice(0, 120);
    setTitle((prev) => {
      if (!prev.trim() || prev === lastAutoTitleRef.current) {
        lastAutoTitleRef.current = suggested;
        return suggested;
      }
      return prev;
    });
  }, []);

  function clearFile() {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setTitle((prev) => (prev === lastAutoTitleRef.current ? "" : prev));
    lastAutoTitleRef.current = "";
    if (inputRef.current) inputRef.current.value = "";
  }

  async function analyze() {
    if (!file || !modelAvailable) return;
    setLoading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("image", file);
      if (title.trim()) body.append("title", title.trim());
      if (notes.trim()) body.append("notes", notes.trim());

      const res = await fetch("/api/predict", { method: "POST", body });
      const data = (await res.json()) as (AnalysisResult & {
        scanId?: string;
        usage?: UsageInfo;
        error?: string;
      });
      if (!res.ok) {
        throw new Error(data.error ?? "The analysis service could not process this image.");
      }
      setResult(data);
      if (data.usage) setUsage(data.usage);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function downloadReport() {
    if (!result) return;
    const grade = DR_GRADES[result.predictedGrade];
    const lines = [
      "EyeLens AI — Educational Retinal Fundus Analysis Report",
      "=======================================================",
      `Generated: ${new Date().toISOString()}`,
      `Title: ${title.trim() || file?.name || "Fundus Analysis"}`,
      `Model Version: ${result.modelVersion}`,
      "",
      `Status: ${result.isLowConfidence ? "Inconclusive (Low Confidence)" : "Classified"}`,
      `Predicted Grade: Grade ${grade.grade} — ${grade.name}`,
      `Top Model Confidence: ${(result.topConfidence * 100).toFixed(1)}%`,
      "",
      "Confidence Scores by Grade (NOT disease probability):",
      ...DR_GRADES.map((g) => `  - Grade ${g.grade} (${g.name}): ${(result.scores[g.grade] * 100).toFixed(1)}%`),
      "",
      `Educational Reference: ${grade.description}`,
      notes.trim() ? `\nUser Notes: ${notes.trim()}` : "",
      "",
      "IMPORTANT MEDICAL DISCLAIMER:",
      DISCLAIMER_SHORT,
      "Model confidence is not the probability that a patient has a disease. Always consult a qualified eye-care professional.",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `eyelens-report-${result.scanId ?? "analysis"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const quotaExhausted = usage !== null && usage.remaining <= 0;
  const canAnalyze = modelAvailable && !!file && confirmed && !loading && !quotaExhausted;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        {statusLoaded && !modelAvailable && (
          <Alert>
            <Info className="h-4 w-4" aria-hidden />
            <AlertTitle>Trained model not installed yet</AlertTitle>
            <AlertDescription>
              Run the Phase 4 Google Colab notebook and place <code>eyelens_dr_efficientnetb0.onnx</code> inside{" "}
              <code>ml/model/</code> to unlock real AI analysis. Previewing images works locally now.
            </AlertDescription>
          </Alert>
        )}

        {usage && (
          <div className="flex items-center justify-between rounded-lg border bg-white px-4 py-2.5 text-sm text-slate-700">
            <span>Daily prediction allowance</span>
            <span className="font-semibold text-navy">
              {usage.remaining} / {usage.limit} remaining today (UTC)
            </span>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-navy">Upload a retinal fundus image</CardTitle>
            <CardDescription>
              JPG, JPEG or PNG, up to {UPLOAD_RULES.maxMb} MB. Fundus images only &mdash; not phone photos of the eye.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!file || !previewUrl ? (
              <label
                htmlFor={inputId}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  selectFile(e.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-within:ring-2 focus-within:ring-teal",
                  dragging ? "border-teal bg-teal-light/50" : "border-slate-300 hover:border-teal hover:bg-slate-50"
                )}
              >
                <ImageUp className="h-10 w-10 text-teal-dark" aria-hidden />
                <span className="mt-3 font-medium text-navy">Drag &amp; drop an image here</span>
                <span className="text-sm text-slate-600">or click to browse your files</span>
                <input
                  ref={inputRef}
                  id={inputId}
                  type="file"
                  accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                  className="sr-only"
                  onChange={(e) => selectFile(e.target.files?.[0])}
                />
              </label>
            ) : (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-xl border bg-black">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, not optimisable */}
                  <img
                    src={previewUrl}
                    alt="Preview of the selected retinal image"
                    className="mx-auto max-h-80 w-auto object-contain"
                  />
                </div>
                <p className="truncate text-sm text-slate-700">
                  {file.name} &middot; {(file.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" className="h-9" onClick={() => inputRef.current?.click()}>
                    <RefreshCw aria-hidden /> Replace
                  </Button>
                  <Button type="button" variant="destructive" className="h-9" onClick={clearFile}>
                    <Trash2 aria-hidden /> Remove
                  </Button>
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                    className="sr-only"
                    tabIndex={-1}
                    aria-label="Replace image"
                    onChange={(e) => selectFile(e.target.files?.[0])}
                  />
                </div>
              </div>
            )}

            <div className="grid gap-3">
              <div className="space-y-1">
                <Label htmlFor="scan-title">Record label (optional, no patient names)</Label>
                <Input
                  id="scan-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., IDRiD Test Sample 014"
                  maxLength={120}
                  className="h-9"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="scan-notes">Educational notes (optional)</Label>
                <Textarea
                  id="scan-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional study notes (do not enter personal/patient identifiers)"
                  rows={2}
                  maxLength={2000}
                />
              </div>
            </div>

            {error && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden />
                <AlertTitle>Could not complete analysis</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <label className="flex items-start gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
                className="mt-1 h-4 w-4 accent-teal"
              />
              I confirm this is a public or de-identified retinal fundus image with no personal information.
            </label>

            {loading && (
              <div
                role="status"
                aria-live="polite"
                className="flex items-center gap-3 rounded-lg border border-teal/30 bg-teal-light/40 px-4 py-3 text-sm text-navy"
              >
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-teal-dark" aria-hidden />
                <span>Validating retinal fundus image and running EfficientNetB0 ONNX inference…</span>
              </div>
            )}

            <Button
              type="button"
              disabled={!canAnalyze}
              onClick={analyze}
              className="h-11 w-full bg-teal text-base text-white hover:bg-teal-dark"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden /> Analysing…
                </>
              ) : quotaExhausted ? (
                "Daily limit reached"
              ) : (
                "Analyze Image"
              )}
            </Button>
            {statusLoaded && !modelAvailable && (
              <p className="text-center text-xs text-slate-600">
                Analyze is disabled until the real trained EfficientNetB0 ONNX model is installed.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <ResultPanel result={result} />
        {result && (
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={downloadReport} className="h-9">
              <Download className="h-4 w-4" aria-hidden /> Download educational report
            </Button>
            <Link href="/history" className="inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium text-navy hover:bg-slate-100">
              View in Scan History
            </Link>
          </div>
        )}
        <Card>
          <CardHeader>
            <CardTitle className="text-navy">Please keep in mind</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
              <li>This is an educational prototype, not a diagnostic tool.</li>
              <li>Only retinal fundus images are supported; other photos give meaningless output.</li>
              <li>Low-confidence results are shown as inconclusive and should not be relied on.</li>
              <li>Poor image quality, other eye conditions or unusual images can cause errors.</li>
              <li>Always consult a qualified eye-care professional.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
