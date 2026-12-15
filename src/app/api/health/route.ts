import { NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { getModelStatus } from "@/lib/inference";
import { logServerError } from "@/lib/safe-log";

export async function GET() {
  const model = getModelStatus();

  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        status: "unconfigured",
        database: "not_configured",
        modelAvailable: model.available,
        message: "MONGODB_URI is not configured in .env.local yet.",
      },
      { status: 503 }
    );
  }

  try {
    const conn = await connectDB();
    const dbName = conn.connection.db?.databaseName ?? "eyelens";
    await conn.connection.db?.admin().ping();
    return NextResponse.json({
      status: "ok",
      database: "connected",
      dbName,
      modelAvailable: model.available,
      inferenceMode: model.mode,
      hasServiceBinding: model.hasServiceBinding,
    });
  } catch (err) {
    logServerError("api/health", err);
    const errorType = err instanceof Error ? err.name : "UnknownError";
    const errorCode =
      err instanceof Error && "code" in err && typeof (err as { code?: unknown }).code === "number"
        ? (err as { code: number }).code
        : undefined;
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        modelAvailable: model.available,
        errorType,
        ...(errorCode !== undefined ? { errorCode } : {}),
        message: "Unable to connect to MongoDB Atlas. Check your connection string and IP allowlist.",
      },
      { status: 503 }
    );
  }
}
