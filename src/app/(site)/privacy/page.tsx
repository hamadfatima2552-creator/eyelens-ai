import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy – EyeLens AI" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl font-bold text-navy">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-600">Draft for an academic prototype &middot; Last updated: December 2026</p>

      <div className="mt-8 space-y-8 text-slate-700 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-navy [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
        <section>
          <h2>1. Purpose</h2>
          <p>EyeLens AI is a university semester project exploring diabetic retinopathy grading. It is not a commercial or clinical service.</p>
        </section>
        <section>
          <h2>2. What you should (and should not) upload</h2>
          <ul>
            <li>Upload only public or fully de-identified retinal fundus images.</li>
            <li>Do not upload images, notes or filenames that contain names, dates of birth, medical record numbers or any other information that could identify a person.</li>
          </ul>
        </section>
        <section>
          <h2>3. Data we plan to handle</h2>
          <p>Once accounts are enabled (a later development phase), the application is planned to store:</p>
          <ul>
            <li>Account details: name, email address and a securely hashed password.</li>
            <li>Analyses: the uploaded image, model output, and the notes you write.</li>
            <li>Feedback you give on results, and a daily usage counter.</li>
          </ul>
          <p className="mt-2">In the current frontend preview, images you select are previewed in your browser only and are not uploaded or stored.</p>
        </section>
        <section>
          <h2>4. How data is used</h2>
          <p>Data is used only to operate the application and for academic evaluation. It is not sold or used for advertising.</p>
        </section>
        <section>
          <h2>5. Security</h2>
          <p>Planned safeguards include hashed passwords, secure session cookies, server-side validation, per-user access control and encrypted connections (HTTPS).</p>
        </section>
        <section>
          <h2>6. Your choices</h2>
          <p>You will be able to delete individual scan records and, on request, your account. Contact the project owner to request removal of your data.</p>
        </section>
        <section>
          <h2>7. Medical information</h2>
          <p>Please also read the <Link className="text-teal-dark underline" href="/disclaimer">Medical Disclaimer</Link>.</p>
        </section>
      </div>
    </article>
  );
}
