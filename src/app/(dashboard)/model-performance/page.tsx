import type { Metadata } from "next";
import { Activity, BarChart3, Grid3x3, Layers, LineChart, Network, Percent, Target } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info } from "lucide-react";

export const metadata: Metadata = { title: "Model Performance – EyeLens AI" };

const SECTIONS: { title: string; desc: string; icon: LucideIcon }[] = [
  { title: "Training & validation accuracy", desc: "Accuracy per epoch on the training and validation sets.", icon: LineChart },
  { title: "Training & validation loss", desc: "Loss curves per epoch to show convergence and overfitting.", icon: Activity },
  { title: "Precision", desc: "Per-class precision on the held-out test set.", icon: Target },
  { title: "Recall", desc: "Per-class recall (sensitivity) on the held-out test set.", icon: Percent },
  { title: "F1-score", desc: "Per-class and macro-averaged F1-score.", icon: BarChart3 },
  { title: "Confusion matrix", desc: "Where the model confuses one grade with another.", icon: Grid3x3 },
  { title: "ROC-AUC", desc: "One-vs-rest ROC curves and area under the curve per grade.", icon: LineChart },
  { title: "Dataset distribution", desc: "Number of images per grade in the train, validation and test splits.", icon: Layers },
];

function Pending({ title, desc, icon: Icon }: { title: string; desc: string; icon: LucideIcon }) {
  return (
    <Card>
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
  );
}

export default function ModelPerformancePage() {
  return (
    <>
      <PageHeader
        title="Model Performance"
        description="Evaluation of the custom-trained diabetic retinopathy model."
      />
      <Alert className="mb-6">
        <Info className="h-4 w-4" aria-hidden />
        <AlertTitle>No results to show yet</AlertTitle>
        <AlertDescription>
          The model has not been trained. Metrics and charts will be added only from genuine evaluation on a held-out
          test set. No values are displayed until then.
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <Pending key={s.title} {...s} />
        ))}
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-navy">
            <Network className="h-5 w-5 text-teal-dark" aria-hidden /> Model architecture
          </CardTitle>
          <CardDescription>Planned design (to be confirmed after training).</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            {[
              ["Backbone", "EfficientNetB0 (transfer learning)"],
              ["Task", "5-class diabetic retinopathy grading (grades 0–4)"],
              ["Training data", "IDRiD (public, de-identified)"],
              ["Framework", "TensorFlow / Keras, trained in Google Colab"],
              ["Deployment format", "ONNX (planned)"],
              ["Input size & preprocessing", "To be provided with the trained model"],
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
