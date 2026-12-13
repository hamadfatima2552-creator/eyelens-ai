"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AlertCircle, ImageUp, Loader2, RefreshCw, Trash2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MODEL_AVAILABLE, UPLOAD_RULES, validateImageFile } from "@/lib/upload";
import { cn } from "@/lib/utils";
import type { AnalysisResult } from "@/types/analysis";
import { ResultPanel } from "@/components/analysis/result-panel";

export function AnalysisWorkspace() {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  // Revoke object URLs to avoid memory leaks.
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
  }, []);

  function clearFile() {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function analyze() {
    if (!file || !MODEL_AVAILABLE) return;
    setLoading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("image", file);
      const res = await fetch("/api/predict", { method: "POST", body });
      if (!res.ok) throw new Error("The analysis service could not process this image. Please try again.");
      setResult((await res.json()) as AnalysisResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const canAnalyze = MODEL_AVAILABLE && !!file && confirmed && !loading;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-4">
        {!MODEL_AVAILABLE && (
          <Alert>
            <Info className="h-4 w-4" aria-hidden />
            <AlertTitle>Analysis is not enabled yet</AlertTitle>
            <AlertDescription>
              The trained model has not been integrated. You can try the upload and preview, but no prediction will be produced.
            </AlertDescription>
          </Alert>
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
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  selectFile(e.dataTransfer.files?.[0]);
                }}
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-within:ring-2 focus-within:ring-teal",
                  dragging ? "border-teal bg-teal-light/50" : "border-slate-300 hover:border-teal hover:bg-slate-50",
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
                  <img src={previewUrl} alt="Preview of the selected retinal image" className="mx-auto max-h-80 w-auto object-contain" />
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

            {error && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="h-4 w-4" aria-hidden />
                <AlertTitle>Could not use this image</AlertTitle>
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

            <Button
              type="button"
              disabled={!canAnalyze}
              onClick={analyze}
              className="h-11 w-full bg-teal text-base text-white hover:bg-teal-dark"
            >
              {loading ? <><Loader2 className="animate-spin" aria-hidden /> Analysing…</> : "Analyze Image"}
            </Button>
            {!MODEL_AVAILABLE && (
              <p className="text-center text-xs text-slate-600">Analyze is disabled until the trained model is integrated.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <ResultPanel result={result} />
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
              <li>Selected images are previewed locally in your browser and are not uploaded in this version.</li>
              <li>Always consult a qualified eye-care professional.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
