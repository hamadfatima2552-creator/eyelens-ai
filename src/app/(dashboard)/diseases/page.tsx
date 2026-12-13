import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DR_GRADES } from "@/lib/constants";

export const metadata: Metadata = { title: "Disease Information – EyeLens AI" };

const SIGNS = [
  ["Microaneurysms", "Tiny bulges in retinal capillaries; usually the earliest visible sign."],
  ["Haemorrhages", "Small spots or blots of bleeding within the retina."],
  ["Hard exudates", "Yellowish deposits of leaked fats and proteins."],
  ["Cotton-wool spots", "Pale patches from small areas of poor blood supply."],
  ["Neovascularisation", "Growth of abnormal fragile vessels, the hallmark of proliferative disease."],
];

export default function DiseasesPage() {
  return (
    <>
      <PageHeader
        title="Disease Information"
        description="Educational background on diabetic retinopathy and its severity grades."
      />

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-navy">What is diabetic retinopathy?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-slate-700">
            <p>
              Diabetic retinopathy is a complication of diabetes in which high blood sugar damages the small blood
              vessels in the retina, the light-sensitive tissue at the back of the eye. Without timely care it can lead
              to vision loss.
            </p>
            <p>
              Early disease often has no symptoms, so regular eye examinations are important for everyone with diabetes.
              Managing blood sugar, blood pressure and cholesterol lowers risk.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-navy">Severity grades</CardTitle>
            <CardDescription>The five-level international clinical scale used by the model.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            {DR_GRADES.map((g) => (
              <div key={g.grade} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <Badge className="h-7 shrink-0 bg-navy text-white">Grade {g.grade}</Badge>
                <div>
                  <h3 className="font-semibold text-navy">{g.name}</h3>
                  <p className="text-sm text-slate-700">{g.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-navy">Signs clinicians look for</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              {SIGNS.map(([term, def]) => (
                <div key={term} className="rounded-lg bg-slate-50 p-4">
                  <dt className="font-medium text-navy">{term}</dt>
                  <dd className="mt-1 text-sm text-slate-700">{def}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
