import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  FileCheck2,
  ScanEye,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { DISCLAIMER_SHORT, DR_GRADES } from "@/lib/constants";
import { FundusIllustration } from "@/components/landing/fundus-illustration";
import { Reveal } from "@/components/shared/reveal";

const GRADE_STYLES = [
  "bg-teal text-white",
  "bg-sky-600 text-white",
  "bg-amber-500 text-navy",
  "bg-orange-600 text-white",
  "bg-red-700 text-white",
];

const STEPS = [
  { icon: Upload, title: "Upload", text: "Provide a de-identified retinal fundus image (JPG or PNG). Phone photos of the eye are not supported." },
  { icon: BrainCircuit, title: "Analyse", text: "A custom-trained EfficientNetB0 model scores the image across the five severity grades." },
  { icon: ScanEye, title: "Review", text: "See the predicted grade with model confidence scores. Low-confidence images are flagged as inconclusive." },
  { icon: FileCheck2, title: "Learn & record", text: "Read educational context, add notes and keep a history of your analyses." },
];

const DR_FACTS = [
  "Diabetic retinopathy (DR) is damage to the tiny blood vessels of the retina caused by long-term high blood sugar.",
  "Early stages often have no symptoms, which is why regular dilated eye examinations matter for people with diabetes.",
  "Severity is described on a five-level international scale, from no retinopathy to proliferative disease.",
  "Good blood-sugar, blood-pressure and cholesterol control, plus timely screening, can reduce the risk of vision loss.",
];

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy via-navy-soft to-teal-dark text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal/20 blur-3xl" aria-hidden />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium tracking-wide">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-light" aria-hidden /> Academic research prototype
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Understand diabetic retinopathy with{" "}
              <span className="text-teal-light">deep-learning grading</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-200">
              EyeLens AI explores how a convolutional neural network can grade retinal fundus images into five
              stages of diabetic retinopathy &mdash; built to learn from, not to diagnose with.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/analysis/new"
                className={cn(buttonVariants(), "h-12 gap-2 bg-teal px-6 text-base text-white shadow-lg shadow-teal/30 transition hover:-translate-y-0.5 hover:bg-teal-dark")}
              >
                Start Analysis <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/#grades"
                className={cn(buttonVariants({ variant: "outline" }), "h-12 border-white/40 bg-transparent px-6 text-base text-white hover:bg-white/10 hover:text-white")}
              >
                Explore the DR grades
              </Link>
            </div>
            <p className="mt-6 flex items-start gap-2 text-sm text-slate-300">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-light" aria-hidden />
              Fundus images only &middot; Not a clinically validated device &middot; No diagnosis
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:150ms] lg:max-w-md">
            <div className="pointer-events-none absolute -inset-3 rounded-full border border-teal-light/40 animate-pulse-ring" aria-hidden />
            <div className="animate-float rounded-full border border-white/15 bg-white/5 p-3 shadow-2xl shadow-black/40">
              <FundusIllustration />
            </div>
            <p className="mt-3 text-center text-xs text-slate-300">
              Stylised illustration of a retinal fundus &mdash; not a patient image.
            </p>
          </div>
        </div>
      </section>

      {/* About DR */}
      <section id="about" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-wider text-teal-dark">Learn</p>
            <h2 className="mt-2 text-3xl font-bold text-navy">What is diabetic retinopathy?</h2>
            <p className="mt-4 text-slate-700">
              It is one of the most common complications of diabetes and a leading cause of preventable vision loss
              worldwide. This project studies automated severity grading using transfer learning on a public dataset.
            </p>
          </Reveal>
          <ul className="space-y-3">
            {DR_FACTS.map((f, i) => (
              <li key={f}>
                <Reveal delay={i * 80} className="flex gap-3 rounded-xl border bg-white p-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-teal hover:shadow-md">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal" aria-hidden />
                  <span className="text-slate-700">{f}</span>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Grades */}
      <section id="grades" className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-wider text-teal-dark">Severity scale</p>
            <h2 className="mt-2 text-3xl font-bold text-navy">The five DR severity grades</h2>
            <p className="mt-2 text-slate-600">Educational reference only &mdash; these are not predictions.</p>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {DR_GRADES.map((g, i) => (
              <Reveal key={g.grade} delay={i * 75}>
                <article className="group h-full rounded-xl border bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-teal/60 hover:shadow-lg">
                  <span className={cn("inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition-transform duration-300 group-hover:scale-110", GRADE_STYLES[g.grade])}>
                    {g.grade}
                  </span>
                  <h3 className="mt-3 font-semibold text-navy">{g.name}</h3>
                  <p className="mt-2 text-sm text-slate-600">{g.description}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Link href="/diseases" className="mt-8 inline-flex items-center gap-1 font-medium text-teal-dark hover:underline">
            More disease information <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      {/* Workflow */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-dark">AI workflow</p>
          <h2 className="mt-2 text-3xl font-bold text-navy">How the analysis will work</h2>
        </Reveal>
        <ol className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Reveal delay={i * 90} className="relative h-full rounded-xl border bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
                <span className="absolute right-4 top-4 text-3xl font-bold text-slate-100">{i + 1}</span>
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-teal-light text-teal-dark">
                  <Icon className="h-6 w-6" aria-hidden />
                </span>
                <h3 className="mt-4 font-semibold text-navy">{title}</h3>
                <p className="mt-2 text-sm text-slate-600">{text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
        <p className="mt-6 rounded-lg bg-slate-100 p-4 text-sm text-slate-700">
          <strong>Model status:</strong> powered by our custom-trained EfficientNetB0 ONNX model (trained on the
          public IDRiD dataset). Results are strictly for academic demonstration and never a clinical diagnosis.
        </p>
      </section>

      {/* Safety */}
      <section id="safety" className="bg-teal-light">
        <div className="mx-auto flex max-w-6xl gap-4 px-4 py-14 sm:px-6">
          <AlertTriangle className="mt-1 h-6 w-6 shrink-0 text-teal-dark" aria-hidden />
          <div>
            <h2 className="text-xl font-bold text-navy">Safety &amp; limitations</h2>
            <p className="mt-2 max-w-3xl text-slate-800">{DISCLAIMER_SHORT}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-800">
              <li>Only retinal fundus images are supported.</li>
              <li>Model confidence is not the probability that a person has the disease.</li>
              <li>Always consult a qualified eye-care professional about your eye health.</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-teal-dark">
              <Link href="/disclaimer" className="underline">Medical disclaimer</Link>
              <Link href="/privacy" className="underline">Privacy policy</Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold">Ready to try retinal fundus grading?</h2>
            <p className="mt-1 text-slate-300">Log in and upload a public, de-identified retinal fundus image to run live EfficientNetB0 inference.</p>
          </div>
          <Link href="/analysis/new" className={cn(buttonVariants(), "h-12 gap-2 bg-teal px-6 text-base text-white hover:bg-teal-dark")}>
            Start Analysis <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </>
  );
}
