import { AlertTriangle } from "lucide-react";
import { DISCLAIMER_SHORT } from "@/lib/constants";

export function DisclaimerBanner({ className = "" }: { className?: string }) {
  return (
    <div
      role="note"
      className={`flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950 ${className}`}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <p>
        {DISCLAIMER_SHORT} Always consult a qualified eye-care professional.
      </p>
    </div>
  );
}
