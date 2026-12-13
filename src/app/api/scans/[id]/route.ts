import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Scan } from "@/models/Scan";
import { Feedback } from "@/models/Feedback";
import { formatZodError, updateScanSchema } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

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

export async function GET(_request: Request, context: RouteContext) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid scan ID" }, { status: 400 });
  }

  try {
    await connectDB();
    const scan = await Scan.findOne({
      _id: id,
      userId: session.userId,
    }).lean();

    if (!scan) {
      return NextResponse.json({ error: "Scan not found" }, { status: 404 });
    }

    const feedback = await Feedback.findOne({
      scanId: scan._id,
      userId: session.userId,
    }).lean();

    return NextResponse.json({
      scan: serializeScan(scan),
      feedback: feedback
        ? {
            id: feedback._id.toString(),
            helpful: feedback.helpful,
            comment: feedback.comment,
            createdAt: feedback.createdAt.toISOString(),
          }
        : null,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load scan." }, { status: 500 });
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid scan ID" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateScanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await Scan.findOneAndUpdate(
      { _id: id, userId: session.userId },
      { $set: parsed.data },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Scan not found" }, { status: 404 });
    }

    return NextResponse.json({ scan: serializeScan(updated) });
  } catch {
    return NextResponse.json({ error: "Failed to update scan." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid scan ID" }, { status: 400 });
  }

  try {
    await connectDB();
    const deleted = await Scan.findOneAndDelete({
      _id: id,
      userId: session.userId,
    }).lean();

    if (!deleted) {
      return NextResponse.json({ error: "Scan not found" }, { status: 404 });
    }

    await Feedback.deleteMany({ scanId: deleted._id, userId: session.userId });

    return NextResponse.json({ message: "Scan deleted." });
  } catch {
    return NextResponse.json({ error: "Failed to delete scan." }, { status: 500 });
  }
}
