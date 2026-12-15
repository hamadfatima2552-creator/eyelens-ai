import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Scan } from "@/models/Scan";
import {
  detectImageMimeFromBytes,
  getModelStatus,
  ModelNotReadyError,
  runRealInference,
  validateFundusImage,
} from "@/lib/inference";
import { getUserUsageToday, incrementUserUsageToday } from "@/lib/usage";
import { DISCLAIMER_SHORT } from "@/lib/constants";
import { logServerError } from "@/lib/safe-log";

function getMaxUploadBytes(): number {
  const mb = Number.parseInt(process.env.MAX_UPLOAD_MB ?? "4", 10);
  const safeMb = Number.isFinite(mb) && mb > 0 ? Math.min(mb, 4) : 4;
  return safeMb * 1024 * 1024;
}

export async function POST(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!getModelStatus().available) {
    return NextResponse.json(
      {
        error:
          "AI prediction is disabled because the trained EfficientNetB0 model is not installed yet.",
      },
      { status: 503 }
    );
  }

  try {
    const currentUsage = await getUserUsageToday(session.userId);
    if (currentUsage.remaining <= 0) {
      return NextResponse.json(
        {
          error: `Daily prediction limit reached (${currentUsage.limit} per day). Please try again tomorrow (UTC).`,
          usage: currentUsage,
        },
        { status: 429 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("image");
    const rawTitle = formData.get("title");
    const rawNotes = formData.get("notes");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please upload an image file." }, { status: 400 });
    }

    const maxBytes = getMaxUploadBytes();
    if (file.size === 0) {
      return NextResponse.json({ error: "Uploaded file is empty." }, { status: 400 });
    }
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: `File exceeds the maximum allowed size of ${Math.round(maxBytes / (1024 * 1024))} MB.` },
        { status: 413 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const detectedMime = detectImageMimeFromBytes(buffer);
    if (!detectedMime) {
      return NextResponse.json(
        { error: "Invalid image format. Only genuine JPG, JPEG and PNG files are accepted." },
        { status: 400 }
      );
    }

    // Server-side corruption, dimension, quality and fundus-image validation
    const fundusCheck = await validateFundusImage(buffer);
    if (!fundusCheck.valid) {
      return NextResponse.json(
        { error: fundusCheck.reason ?? "Uploaded image failed retinal fundus validation." },
        { status: 400 }
      );
    }

    const inference = await runRealInference(buffer);

    // Note: Original uploaded image bytes are NOT retained on disk or in MongoDB.
    await connectDB();
    const title =
      typeof rawTitle === "string" && rawTitle.trim().length > 0
        ? rawTitle.trim().slice(0, 120)
        : file.name.replace(/\.[^.]+$/, "").slice(0, 120) || "Fundus Analysis";
    const notes = typeof rawNotes === "string" ? rawNotes.trim().slice(0, 2000) : "";

    const scan = await Scan.create({
      userId: new mongoose.Types.ObjectId(session.userId),
      title,
      notes,
      imageMeta: {
        fileName: file.name.slice(0, 200),
        mimeType: detectedMime,
        sizeBytes: file.size,
      },
      status: inference.status,
      prediction: {
        predictedGrade: inference.predictedGrade,
        scores: inference.scores,
        topConfidence: inference.topConfidence,
        isLowConfidence: inference.isLowConfidence,
      },
      modelInfo: inference.modelInfo,
    });

    const updatedUsage = await incrementUserUsageToday(session.userId);

    return NextResponse.json({
      scanId: scan._id.toString(),
      status: inference.status,
      predictedGrade: inference.predictedGrade,
      scores: inference.scores,
      topConfidence: inference.topConfidence,
      isLowConfidence: inference.isLowConfidence,
      modelVersion: inference.modelInfo.version,
      analyzedAt: scan.createdAt.toISOString(),
      usage: updatedUsage,
      disclaimer: DISCLAIMER_SHORT,
    });
  } catch (err) {
    logServerError("api/predict", err);
    if (err instanceof ModelNotReadyError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    const errorCode = err instanceof Error ? err.name : "InferenceError";
    return NextResponse.json(
      {
        error: "Could not complete image analysis. Please ensure the image is a valid retinal fundus photo.",
        errorCode,
      },
      { status: 500 }
    );
  }
}
