import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";

export const metadata: Metadata = { title: "Medical Disclaimer – EyeLens AI" };

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold text-navy">Medical Disclaimer</h1>

      <div role="note" className="mt-6 flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p className="font-medium">
          EyeLens AI is an academic prototype. It is not a clinically validated medical device and must not be used to diagnose, treat or make decisions about any medical condition.
        </p>
      </div>

      <div className="mt-8 space-y-8 text-slate-700 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-navy [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        <section>
          <h2>Intended scope</h2>
          <ul>
            <li>The model is designed only for retinal <strong>fundus</strong> images and five diabetic retinopathy severity grades.</li>
            <li>It cannot assess photographs taken with an ordinary phone camera, other imaging types, or other eye diseases.</li>
          </ul>
        </section>
        <section>
          <h2>Interpreting results</h2>
          <ul>
            <li>A &quot;confidence score&quot; describes how strongly the model favours a class. It is <strong>not</strong> the probability that a person has the disease.</li>
            <li>The model can be wrong, especially for poor-quality images or cases unlike its training data. Low-confidence results are labelled inconclusive.</li>
            <li>Performance has not been externally or clinically validated.</li>
          </ul>
        </section>
        <section>
          <h2>Seek professional care</h2>
          <p>If you have diabetes or any concern about your vision, see a qualified eye-care professional. Do not delay or ignore medical advice because of anything shown in this application. For sudden vision changes, seek urgent medical attention.</p>
        </section>
        <section>
          <h2>Data</h2>
          <p>Use only public, de-identified images. See the <Link className="text-teal-dark underline" href="/privacy">Privacy Policy</Link>.</p>
        </section>
      </div>
    </article>
  );
}
