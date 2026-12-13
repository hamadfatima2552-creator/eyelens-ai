import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <p className="text-5xl font-bold text-navy">404</p>
      <p className="text-slate-700">We couldn&apos;t find that page.</p>
      <Link href="/" className={cn(buttonVariants(), "h-10 px-4")}>Back to home</Link>
    </div>
  );
}
