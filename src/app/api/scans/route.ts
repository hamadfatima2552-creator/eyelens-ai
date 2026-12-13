import mongoose from "mongoose";
import { NextResponse, type NextRequest } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Scan } from "@/models/Scan";
import { createScanSchema, formatZodError } from "@/lib/validations";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeScan(s: {
  _id: mongoose.Types.ObjectId;
  title: string;
  imageMeta?: { fileName?: string; mimeType?: string; sizeBytes?: number };
  status: string;
  prediction?: {
    predictedGrade: number;
    scores: number[];
    topConfidence: number;
    isLowConfidence: boolean;
  };
  modelInfo?: { name: string; version: string; threshold: number };
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}) {
  return {
    id: s._id.toString(),
    title: s.title,
    imageMeta: s.imageMeta ?? null,
    status: s.status,
    prediction: s.prediction?.scores?.length === 5 ? s.prediction : null,
    modelInfo: s.modelInfo ?? null,
    notes: s.notes,
    createdAt: s.createdAt.toISOString(),
    updatedAt: s.updatedAt.toISOString(),
  };
}

export async function GET(request: NextRequest) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q")?.trim() ?? "";
  const gradeParam = searchParams.get("grade");
  const statusParam = searchParams.get("status");
  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20));

  const filter: Record<string, unknown> = {
    userId: new mongoose.Types.ObjectId(session.userId),
  };

  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ title: regex }, { notes: regex }];
  }

  if (gradeParam !== null && gradeParam !== "" && gradeParam !== "all") {
    const gradeNum = Number.parseInt(gradeParam, 10);
    if (!Number.isNaN(gradeNum) && gradeNum >= 0 && gradeNum <= 4) {
      filter["prediction.predictedGrade"] = gradeNum;
    }
  }

  if (statusParam && ["pending", "classified", "inconclusive"].includes(statusParam)) {
    filter.status = statusParam;
  }

  try {
    await connectDB();
    const [scans, total] = await Promise.all([
      Scan.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Scan.countDocuments(filter),
    ]);

    return NextResponse.json({
      scans: scans.map(serializeScan),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch scan history." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createScanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  try {
    await connectDB();
    const scan = await Scan.create({
      userId: new mongoose.Types.ObjectId(session.userId),
      title: parsed.data.title,
      notes: parsed.data.notes,
      imageMeta: parsed.data.imageMeta,
      status: "pending",
    });

    return NextResponse.json({ scan: serializeScan(scan) }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create scan record." }, { status: 500 });
  }
}
