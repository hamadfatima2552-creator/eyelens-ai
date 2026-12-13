"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Grid3x3,
  Info,
  Layers,
  LineChart as LineChartIcon,
  Network,
  Percent,
  Target,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import type { EvaluationMetrics, ModelSpec } from "@/lib/inference";

interface ModelStatusResponse {
  available: boolean;
  mode: string;
  spec: ModelSpec | null;
  metrics: EvaluationMetrics | null;
}

const PENDING_SECTIONS: { title: string; desc: string; icon: LucideIcon }[] = [
  { title: "Training & validation accuracy", desc: "Accuracy per epoch on the training and validation sets.", icon: LineChartIcon },
  { title: "Training & validation loss", desc: "Loss curves per epoch to show convergence and overfitting.", icon: Activity },
  { title: "Precision", desc: "Per-class precision on the held-out test set.", icon: Target },
  { title: "Recall", desc: "Per-class recall (sensitivity) on the held-out test set.", icon: Percent },
  { title: "F1-score", desc: "Per-class and macro-averaged F1-score.", icon: BarChart3 },
  { title: "Confusion matrix", desc: "Where the model confuses one grade with another.", icon: Grid3x3 },
  { title: "ROC-AUC", desc: "One-vs-rest ROC-AUC per severity grade.", icon: LineChartIcon },
  { title: "Dataset distribution", desc: "Number of images per grade in the train, validation and test splits.", icon: Layers },
];

function pct(val: number | null | undefined): string {
  if (typeof val !== "number") return "N/A";
  return `${(val * 100).toFixed(1)}%`;
}

export function ModelPerformanceClient() {
  const [data, setData] = useState<ModelStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/model/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((res: ModelStatusResponse | null) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const metrics = data?.metrics ?? null;
  const spec = data?.spec ?? null;

  const historyData = metrics
    ? metrics.history.accuracy.map((acc, idx) => ({
        epoch: idx + 1,
        trainAcc: Number((acc * 100).toFixed(2)),
        valAcc: Number(((metrics.history.val_accuracy[idx] ?? 0) * 100).toFixed(2)),
        trainLoss: metrics.history.loss[idx] ?? 0,
        valLoss: metrics.history.val_loss[idx] ?? 0,
      }))
    : [];

  const splitData = metrics
    ? [0, 1, 2, 3, 4].map((g) => ({
        grade: `Grade ${g}`,
        Train: metrics.splits.train[`grade_${g}`] ?? 0,
        Validation: metrics.splits.validation[`grade_${g}`] ?? 0,
        Test: metrics.splits.test[`grade_${g}`] ?? 0,
      }))
    : [];

  return (
    <>
      <PageHeader
        title="Model Performance"
        description="Genuine evaluation of the custom-trained EfficientNetB0 diabetic retinopathy model."
      />

      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-56 rounded-xl" />
        </div>
      ) : !metrics ? (
        <>
          <Alert className="mb-6">
            <Info className="h-4 w-4" aria-hidden />
            <AlertTitle>No evaluation results yet</AlertTitle>
            <AlertDescription>
              Run the Phase 4 Google Colab notebook and place <code>evaluation_metrics.json</code> inside{" "}
              <code>ml/model/</code>. Metrics and charts will appear here automatically from genuine held-out test
              results — no values are fabricated.
            </AlertDescription>
          </Alert>

          <div className="grid gap-6 md:grid-cols-2">
            {PENDING_SECTIONS.map(({ title, desc, icon: Icon }) => (
              <Card key={title}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-navy">
                    <Icon className="h-5 w-5 text-teal-dark" aria-hidden /> {title}
                  </CardTitle>
                  <CardDescription>{desc}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="rounded-lg border border-dashed bg-slate-50 px-4 py-8 text-center text-sm text-slate-600">
                    Awaiting real evaluation results from model training (Phase 4).
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {/* Summary test metrics */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Test Accuracy", pct(metrics.testMetrics.accuracy)],
              ["Macro Precision", pct(metrics.testMetrics.macroPrecision)],
              ["Macro Recall", pct(metrics.testMetrics.macroRecall)],
              ["Macro F1-Score", pct(metrics.testMetrics.macroF1)],
              ["Quadratic Kappa", metrics.testMetrics.quadraticWeightedKappa.toFixed(3)],
            ].map(([label, val]) => (
              <Card key={label}>
                <CardContent className="pt-6">
                  <p className="text-xs font-medium uppercase text-slate-500">{label}</p>
                  <p className="mt-1 text-2xl font-bold text-navy">{val}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Accuracy & Loss curves */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-navy">Training &amp; validation accuracy</CardTitle>
                <CardDescription>Per-epoch accuracy (%)</CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer>
                  <LineChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="epoch" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="trainAcc" name="Train %" stroke="#0a1f44" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="valAcc" name="Val %" stroke="#0d9488" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-navy">Training &amp; validation loss</CardTitle>
                <CardDescription>Per-epoch sparse categorical cross-entropy</CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer>
                  <LineChart data={historyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="epoch" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="trainLoss" name="Train Loss" stroke="#0a1f44" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="valLoss" name="Val Loss" stroke="#0d9488" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Per-class Precision / Recall / F1 / ROC-AUC */}
          <Card>
            <CardHeader>
              <CardTitle className="text-navy">Per-class metrics &amp; ROC-AUC (IDRiD held-out test set)</CardTitle>
              <CardDescription>
                Macro ROC-AUC: {metrics.testMetrics.macroRocAuc?.toFixed(3) ?? "N/A"}
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Grade</th>
                    <th className="py-2 pr-4">Precision</th>
                    <th className="py-2 pr-4">Recall</th>
                    <th className="py-2 pr-4">F1-Score</th>
                    <th className="py-2 pr-4">ROC-AUC</th>
                    <th className="py-2">Support</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {[0, 1, 2, 3, 4].map((g) => {
                    const row = metrics.testMetrics.perClass[`grade_${g}`];
                    const auc = metrics.testMetrics.rocAucPerClass[`grade_${g}`];
                    return (
                      <tr key={g}>
                        <td className="py-2.5 pr-4 font-medium text-navy">Grade {g}</td>
                        <td className="py-2.5 pr-4">{pct(row?.precision)}</td>
                        <td className="py-2.5 pr-4">{pct(row?.recall)}</td>
                        <td className="py-2.5 pr-4">{pct(row?.f1)}</td>
                        <td className="py-2.5 pr-4">{typeof auc === "number" ? auc.toFixed(3) : "N/A"}</td>
                        <td className="py-2.5">{row?.support ?? 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Confusion Matrix & Dataset Distribution */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-navy">Confusion matrix</CardTitle>
                <CardDescription>Rows = true grade, columns = predicted grade</CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full border-collapse text-center text-sm">
                  <thead>
                    <tr>
                      <th className="p-2 text-xs text-slate-500">True \ Pred</th>
                      {[0, 1, 2, 3, 4].map((c) => (
                        <th key={c} className="p-2 text-xs font-semibold text-navy">
                          G{c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {metrics.testMetrics.confusionMatrix.map((row, rIdx) => (
                      <tr key={rIdx}>
                        <th className="p-2 text-xs font-semibold text-navy">G{rIdx}</th>
                        {row.map((val, cIdx) => (
                          <td
                            key={cIdx}
                            className={`border p-2 font-medium ${
                              rIdx === cIdx ? "bg-teal-light text-navy" : "bg-white text-slate-700"
                            }`}
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-navy">Dataset distribution</CardTitle>
                <CardDescription>IDRiD images per grade across Train, Validation and Test</CardDescription>
              </CardHeader>
              <CardContent className="h-64">
                <ResponsiveContainer>
                  <BarChart data={splitData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="grade" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Train" fill="#0a1f44" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Validation" fill="#0d9488" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Test" fill="#64748b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-navy">
            <Network className="h-5 w-5 text-teal-dark" aria-hidden /> Model architecture
          </CardTitle>
          <CardDescription>
            {spec ? `Loaded specification (${spec.modelName} v${spec.modelVersion})` : "Planned design (to be confirmed after training)."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            {[
              ["Backbone", spec?.architecture ?? "EfficientNetB0 (transfer learning)"],
              ["Task", "5-class diabetic retinopathy grading (grades 0–4)"],
              ["Training data", spec?.dataset ?? "IDRiD (public, de-identified)"],
              ["Framework", "TensorFlow / Keras in Google Colab → ONNX Runtime"],
              ["Input specification", spec ? `${spec.inputShape.join("×")} ${spec.colorSpace} ${spec.dtype} [${spec.pixelRange.join(", ")}]` : "224×224 RGB float32 [0, 255] (planned)"],
              ["Low-confidence threshold", spec ? `${(spec.lowConfidenceThreshold * 100).toFixed(0)}%` : "55% (planned)"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-slate-50 p-4">
                <dt className="font-medium text-navy">{k}</dt>
                <dd className="mt-1 text-slate-700">{v}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </>
  );
}
