import { AlertTriangle, BrainCircuit, ScanEye, ShieldCheck, Upload } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { DISCLAIMER_SHORT, DR_GRADES } from "@/lib/constants";

const STEPS = [
  {
    icon: Upload,
    title: "1. Upload a fundus image",
    text: "Provide a retinal fundus photograph. Only fundus images are supported; ordinary phone photos of the eye are not.",
  },
  {
    icon: BrainCircuit,
    title: "2. Model analysis",
    text: "A custom-trained EfficientNetB0 network scores the image across five severity grades.",
  },
  {
    icon: ScanEye,
    title: "3. Review the result",
    text: "See the predicted grade with model confidence scores, uncertainty warnings and educational context.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <section className="bg-gradient-to-br from-navy via-navy-soft to-teal-dark text-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <p className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide">
              Academic research prototype
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight sm:text-5xl">
              Diabetic retinopathy severity grading, powered by deep learning
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-slate-200">
              EyeLens AI explores how a convolutional neural network can grade retinal fundus
              images into five stages of diabetic retinopathy &mdash; to learn from, not to diagnose with.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="#how-it-works"
                className="rounded-lg bg-teal px-5 py-3 font-medium text-white hover:bg-teal-dark"
              >
                See how it works
              </a>
              <a
                href="#grades"
                className="rounded-lg border border-white/30 px-5 py-3 font-medium hover:bg-white/10"
              >
                Learn about DR grades
              </a>
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">About the project</h2>
          <p className="mt-4 max-w-3xl text-slate-700">
            Diabetic retinopathy (DR) is a complication of diabetes that damages the blood vessels
            of the retina and is a leading cause of preventable vision loss. This semester project
            studies automated severity grading using transfer learning (EfficientNetB0) trained on
            the public IDRiD dataset. Model results will be shown here only once a real trained
            model is integrated.
          </p>
        </section>

        <section id="how-it-works" className="scroll-mt-20 bg-muted">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <h2 className="text-2xl font-bold text-navy sm:text-3xl">How it works</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-light text-teal-dark">
                    <Icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-4 font-semibold text-navy">{title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="grades" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold text-navy sm:text-3xl">The five DR severity grades</h2>
          <p className="mt-2 text-slate-600">Educational reference only &mdash; these are not predictions.</p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DR_GRADES.map((g) => (
              <article key={g.grade} className="rounded-xl border border-slate-200 p-6 shadow-sm">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-navy text-sm font-bold text-white">
                  {g.grade}
                </span>
                <h3 className="mt-3 font-semibold text-navy">{g.name}</h3>
                <p className="mt-2 text-sm text-slate-600">{g.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="safety" className="scroll-mt-20 bg-teal-light">
          <div className="mx-auto flex max-w-6xl gap-4 px-4 py-12 sm:px-6">
            <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-teal-dark" aria-hidden />
            <div>
              <h2 className="text-xl font-bold text-navy">Safety &amp; limitations</h2>
              <p className="mt-2 max-w-3xl text-slate-800">{DISCLAIMER_SHORT}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-800">
                <li>Only retinal fundus images are supported.</li>
                <li>Model confidence is not the probability that a person has the disease.</li>
                <li>Always consult a qualified eye-care professional about your eye health.</li>
              </ul>
              <p className="mt-3 flex items-center gap-2 text-sm font-medium text-teal-dark">
                <ShieldCheck className="h-4 w-4" aria-hidden /> Demonstrations use only public, de-identified images.
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
