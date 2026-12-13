"use client";

import { BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/shared/empty-state";

export interface SeverityDatum {
  grade: string;
  count: number;
}

/** Renders real data only. With no data it shows an empty state instead of a placeholder chart. */
export function SeverityChart({ data }: { data: SeverityDatum[] }) {
  if (data.length === 0 || data.every((d) => d.count === 0)) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No data to chart yet"
        description="The severity distribution of your analyses will appear here once you have completed scans."
      />
    );
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="grade" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
