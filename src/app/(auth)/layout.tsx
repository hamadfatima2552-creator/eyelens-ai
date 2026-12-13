import Link from "next/link";
import { Eye } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-navy via-navy-soft to-teal-dark px-4 py-10">
      <Link href="/" className="mb-6 flex items-center gap-2 text-lg font-semibold text-white">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal">
          <Eye className="h-5 w-5" aria-hidden />
        </span>
        {APP_NAME}
      </Link>
      <main id="main" className="w-full max-w-md">{children}</main>
      <p className="mt-6 max-w-md text-center text-xs text-slate-300">
        Educational research prototype &mdash; not a medical device. Do not enter patient information.
      </p>
    </div>
  );
}
