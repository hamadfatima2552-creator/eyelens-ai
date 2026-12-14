import { Suspense } from "react";
import type { Metadata } from "next";
import { ScanDetailClient } from "@/components/history/scan-detail-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Analysis Details – EyeLens AI" };

async function ScanDetailLoader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ScanDetailClient id={id} />;
}

export default function ScanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
      <ScanDetailLoader params={params} />
    </Suspense>
  );
}
