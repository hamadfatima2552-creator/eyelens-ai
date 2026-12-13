import { NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";

export async function GET() {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        status: "unconfigured",
        database: "not_configured",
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
    });
  } catch {
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        message: "Unable to connect to MongoDB Atlas. Check your connection string and IP allowlist.",
      },
      { status: 503 }
    );
  }
}
