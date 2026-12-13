import { NextResponse } from "next/server";
import { getCurrentUser, getSessionFromCookies } from "@/lib/auth";
import { isMongoConfigured } from "@/lib/db";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session || !isMongoConfigured()) {
    return NextResponse.json({ user: null });
  }
  try {
    const user = await getCurrentUser();
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null });
  }
}
