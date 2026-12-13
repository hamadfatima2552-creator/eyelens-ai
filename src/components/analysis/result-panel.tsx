import { AlertTriangle, CheckCircle2, ScanSearch } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { DR_GRADES } from "@/lib/constants";
import type { AnalysisResult } from "@/types/analysis";

export function ResultPanel({ result }: { result: AnalysisResult | null }) {
  if (!result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-navy">Result</CardTitle>
          <CardDescription>The predicted grade and model confidence scores will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center rounded-lg border border-dashed py-10 text-center text-sm text-slate-600">
            <ScanSearch className="mb-2 h-8 w-8 text-slate-400" aria-hidden />
            No analysis yet. Results are produced only by the real trained model.
          </div>
        </CardContent>
      </Card>
    );
  }

  const grade = DR_GRADES[result.predictedGrade];
  return (
    <Card aria-live="polite">
      <CardHeader>
        <CardTitle className="text-navy">
          {result.isLowConfidence ? "Inconclusive result" : `Grade ${grade.grade}: ${grade.name}`}
        </CardTitle>
        <CardDescription>Model version {result.modelVersion}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {result.isLowConfidence ? (
          <p className="flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            The model is not confident about this image. Please do not rely on it; the image may be unsuitable or of low quality.
          </p>
        ) : (
          <p className="flex gap-2 text-sm text-slate-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-dark" aria-hidden />
            {grade.description}
          </p>
        )}
        <div className="space-y-3">
          <p className="text-sm font-medium text-navy">Model confidence by grade</p>
          {DR_GRADES.map((g) => (
            <div key={g.grade}>
              <div className="mb-1 flex justify-between text-xs text-slate-700">
                <span>Grade {g.grade} &ndash; {g.name}</span>
                <span>{(result.scores[g.grade] * 100).toFixed(1)}%</span>
              </div>
              <Progress value={result.scores[g.grade] * 100} />
            </div>
          ))}
        </div>
        <p className="rounded-lg bg-slate-100 p-3 text-xs text-slate-700">
          Confidence reflects how strongly the model favours a grade. It is not the probability that a person has the disease. This is not a diagnosis; consult an eye-care professional.
        </p>
      </CardContent>
    </Card>
  );
}
