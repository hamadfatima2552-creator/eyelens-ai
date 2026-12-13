import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Scan } from "@/models/Scan";
import { Feedback } from "@/models/Feedback";
import { feedbackSchema, formatZodError } from "@/lib/validations";

type RouteContext = { params: Promise<{ id: string }> };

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
    const scan = await Scan.findOne({ _id: id, userId: session.userId }).select("_id").lean();
    if (!scan) {
      return NextResponse.json({ error: "Scan not found" }, { status: 404 });
    }

    const fb = await Feedback.findOne({ scanId: scan._id, userId: session.userId }).lean();
    return NextResponse.json({
      feedback: fb
        ? {
            id: fb._id.toString(),
            helpful: fb.helpful,
            comment: fb.comment,
            createdAt: fb.createdAt.toISOString(),
          }
        : null,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load feedback." }, { status: 500 });
  }
}

export async function POST(request: Request, context: RouteContext) {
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

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  try {
    await connectDB();
    const scan = await Scan.findOne({ _id: id, userId: session.userId }).select("_id").lean();
    if (!scan) {
      return NextResponse.json({ error: "Scan not found" }, { status: 404 });
    }

    const fb = await Feedback.findOneAndUpdate(
      { scanId: scan._id, userId: new mongoose.Types.ObjectId(session.userId) },
      {
        $set: {
          helpful: parsed.data.helpful,
          comment: parsed.data.comment,
        },
      },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    return NextResponse.json(
      {
        feedback: {
          id: fb._id.toString(),
          helpful: fb.helpful,
          comment: fb.comment,
          createdAt: fb.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to save feedback." }, { status: 500 });
  }
}
