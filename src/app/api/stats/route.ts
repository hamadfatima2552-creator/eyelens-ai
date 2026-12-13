import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Scan } from "@/models/Scan";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const userObjectId = new mongoose.Types.ObjectId(session.userId);

    const [statusCounts, gradeCounts, recentScans] = await Promise.all([
      Scan.aggregate<{ _id: string; count: number }>([
        { $match: { userId: userObjectId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Scan.aggregate<{ _id: number; count: number }>([
        {
          $match: {
            userId: userObjectId,
            "prediction.predictedGrade": { $in: [0, 1, 2, 3, 4] },
          },
        },
        { $group: { _id: "$prediction.predictedGrade", count: { $sum: 1 } } },
      ]),
      Scan.find({ userId: userObjectId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    let totalScans = 0;
    let completedAnalyses = 0;
    let inconclusiveResults = 0;
    let pendingScans = 0;

    for (const item of statusCounts) {
      totalScans += item.count;
      if (item._id === "classified") completedAnalyses = item.count;
      if (item._id === "inconclusive") inconclusiveResults = item.count;
      if (item._id === "pending") pendingScans = item.count;
    }

    const gradeMap = new Map<number, number>();
    for (const item of gradeCounts) {
      gradeMap.set(item._id, item.count);
    }

    const severityDistribution = [0, 1, 2, 3, 4].map((g) => ({
      grade: `Grade ${g}`,
      count: gradeMap.get(g) ?? 0,
    }));

    return NextResponse.json({
      totalScans,
      completedAnalyses,
      inconclusiveResults,
      pendingScans,
      severityDistribution,
      recentScans: recentScans.map((s) => ({
        id: s._id.toString(),
        title: s.title,
        status: s.status,
        predictedGrade: s.prediction?.predictedGrade ?? null,
        notes: s.notes,
        createdAt: s.createdAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to load dashboard statistics." }, { status: 500 });
  }
}
