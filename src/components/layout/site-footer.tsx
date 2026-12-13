import Link from "next/link";
import { APP_NAME, DISCLAIMER_SHORT } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 text-sm sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-semibold text-white">{APP_NAME}</p>
          <p className="mt-2 max-w-md">{DISCLAIMER_SHORT}</p>
        </div>
        <nav aria-label="Product" className="space-y-2">
          <p className="font-medium text-white">Product</p>
          <Link className="block hover:text-white" href="/analysis/new">New analysis</Link>
          <Link className="block hover:text-white" href="/diseases">Disease information</Link>
          <Link className="block hover:text-white" href="/model-performance">Model performance</Link>
        </nav>
        <nav aria-label="Legal" className="space-y-2">
          <p className="font-medium text-white">Legal</p>
          <Link className="block hover:text-white" href="/privacy">Privacy policy</Link>
          <Link className="block hover:text-white" href="/disclaimer">Medical disclaimer</Link>
        </nav>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-slate-400">
        University semester project &middot; &copy; 2026 {APP_NAME}
      </div>
    </footer>
  );
}
