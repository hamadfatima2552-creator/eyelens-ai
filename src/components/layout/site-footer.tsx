import { APP_NAME, DISCLAIMER_SHORT } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm sm:px-6">
        <p className="font-semibold text-white">{APP_NAME}</p>
        <p className="mt-2 max-w-3xl">{DISCLAIMER_SHORT}</p>
        <p className="mt-6 text-xs text-slate-400">
          University semester project &middot; &copy; 2026 {APP_NAME}
        </p>
      </div>
    </footer>
  );
}
