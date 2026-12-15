import { AlertTriangle, CheckCircle2, Clock, Cpu, ScanSearch } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { DISCLAIMER_SHORT, DR_GRADES } from "@/lib/constants";
import type { AnalysisResult } from "@/types/analysis";

export function ResultPanel({ result }: { result: AnalysisResult | null }) {
  if (!result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-navy">Analysis Result</CardTitle>
          <CardDescription>The predicted grade and model confidence scores will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center rounded-lg border border-dashed py-10 text-center text-sm text-slate-600">
            <ScanSearch className="mb-2 h-8 w-8 text-slate-400" aria-hidden />
            Upload a retinal fundus image and click Analyze Image to run real ONNX inference.
          </div>
        </CardContent>
      </Card>
    );
  }

  const grade = DR_GRADES[result.predictedGrade];
  const analyzedDate = result.analyzedAt ? new Date(result.analyzedAt).toLocaleString() : null;

  return (
    <Card aria-live="polite" className="animate-fade-up">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-navy">
            {result.isLowConfidence
              ? `Inconclusive (Top match: Grade ${grade.grade})`
              : `Grade ${grade.grade}: ${grade.name}`}
          </CardTitle>
          <Badge variant={result.isLowConfidence ? "destructive" : "secondary"}>
            {result.isLowConfidence ? "Inconclusive" : `Confidence: ${(result.topConfidence * 100).toFixed(1)}%`}
          </Badge>
        </div>
        <CardDescription className="flex flex-wrap items-center gap-3 pt-1">
          <span className="inline-flex items-center gap-1">
            <Cpu className="h-3.5 w-3.5" aria-hidden /> EfficientNetB0 v{result.modelVersion}
          </span>
          {analyzedDate && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" aria-hidden /> {analyzedDate}
            </span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {result.isLowConfidence ? (
          <div className="flex gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <div>
              <p className="font-medium">
                Low model confidence ({(result.topConfidence * 100).toFixed(1)}%) &mdash; marked Inconclusive.
              </p>
              <p className="mt-1 text-xs">
                The model is uncertain about this image. Do not rely on this output; image quality, lighting, or
                conditions outside the IDRiD training set may affect grading.
              </p>
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-teal-light/40 p-3 text-sm text-slate-800">
            <p className="flex items-center gap-2 font-medium text-navy">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-dark" aria-hidden />
              Educational context: Grade {grade.grade} &mdash; {grade.name}
            </p>
            <p className="mt-1 text-slate-700">{grade.description}</p>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-sm font-medium text-navy">Model confidence across all five DR grades</p>
          {DR_GRADES.map((g) => {
            const pct = result.scores[g.grade] * 100;
            const isTop = g.grade === result.predictedGrade;
            return (
              <div key={g.grade}>
                <div className="mb-1 flex justify-between text-xs text-slate-700">
                  <span className={isTop ? "font-semibold text-navy" : ""}>
                    Grade {g.grade} &mdash; {g.name}
                  </span>
                  <span className={isTop ? "font-semibold text-navy" : ""}>{pct.toFixed(1)}%</span>
                </div>
                <Progress value={pct} />
              </div>
            );
          })}
        </div>

        <p className="rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
          <strong>Educational disclaimer:</strong> {DISCLAIMER_SHORT} Model confidence reflects how strongly the
          network favours a class and is <strong>not</strong> the probability that a patient has a disease. Always
          consult a qualified eye-care professional.
        </p>
      </CardContent>
    </Card>
  );
}
