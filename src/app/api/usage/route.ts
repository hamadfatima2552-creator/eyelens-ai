import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";
import { getUserUsageToday } from "@/lib/usage";

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const usage = await getUserUsageToday(session.userId);
    return NextResponse.json(usage);
  } catch {
    return NextResponse.json({ error: "Failed to load daily usage." }, { status: 500 });
  }
}
