import { NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/db";
import { User } from "@/models/User";
import { verifyPassword } from "@/lib/auth";
import { createSessionToken, getSessionCookieOptions } from "@/lib/session";
import { formatZodError, loginSchema } from "@/lib/validations";
import { logServerError } from "@/lib/safe-log";
import {
  checkLoginRateLimit,
  recordFailedLogin,
  resetLoginRateLimit,
} from "@/lib/rate-limit";

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? "unknown";
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  if (!isMongoConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured yet. Please set MONGODB_URI in .env.local." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
  }

  const { email, password } = parsed.data;
  const rateKey = `${getClientIp(request)}:${email}`;
  const limit = checkLoginRateLimit(rateKey);

  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Please try again in ${Math.ceil(
          limit.retryAfterSeconds / 60
        )} minute(s).`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  try {
    await connectDB();

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) {
      recordFailedLogin(rateKey);
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      recordFailedLogin(rateKey);
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    resetLoginRateLimit(rateKey);

    const token = await createSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        settings: {
          emailNotices: user.settings?.emailNotices ?? true,
          showEducationalTips: user.settings?.showEducationalTips ?? true,
        },
        createdAt: user.createdAt.toISOString(),
      },
    });

    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (err) {
    logServerError("api/auth/login", err);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
