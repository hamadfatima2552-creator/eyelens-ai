import { connection, NextResponse } from "next/server";
import { getModelStatus } from "@/lib/inference";

export async function GET() {
  await connection();
  const status = getModelStatus();
  return NextResponse.json(status, {
    headers: { "Cache-Control": "no-store" },
  });
}
