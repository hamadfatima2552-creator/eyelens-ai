import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="animate-fade-up transition duration-300 hover:-translate-y-0.5 hover:shadow-md">
      <CardContent className="flex items-center gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-light text-teal-dark">
          <Icon className="h-6 w-6" aria-hidden />
        </span>
        <div>
          <p className="text-sm text-slate-600">{label}</p>
          <p className="text-3xl font-bold text-navy">{value}</p>
          <p className="text-xs text-slate-600">{hint}</p>
        </div>
      </CardContent>
    </Card>
  );
}
