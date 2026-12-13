import { NextResponse } from "next/server";
import { getCurrentUser, getSessionFromCookies } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import {
  formatZodError,
  updateProfileSchema,
  updateSettingsSchema,
} from "@/lib/validations";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ error: "Failed to load profile." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const updateFields: Record<string, unknown> = {};

  if ("name" in body) {
    const parsedName = updateProfileSchema.safeParse({ name: body.name });
    if (!parsedName.success) {
      return NextResponse.json({ error: formatZodError(parsedName.error) }, { status: 400 });
    }
    updateFields.name = parsedName.data.name;
  }

  if ("settings" in body && typeof body.settings === "object" && body.settings !== null) {
    const parsedSettings = updateSettingsSchema.safeParse(body.settings);
    if (!parsedSettings.success) {
      return NextResponse.json({ error: formatZodError(parsedSettings.error) }, { status: 400 });
    }
    if (parsedSettings.data.emailNotices !== undefined) {
      updateFields["settings.emailNotices"] = parsedSettings.data.emailNotices;
    }
    if (parsedSettings.data.showEducationalTips !== undefined) {
      updateFields["settings.showEducationalTips"] = parsedSettings.data.showEducationalTips;
    }
  }

  if (Object.keys(updateFields).length === 0) {
    return NextResponse.json({ error: "No valid fields provided to update." }, { status: 400 });
  }

  try {
    await connectDB();
    const updated = await User.findByIdAndUpdate(
      session.userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        settings: {
          emailNotices: updated.settings?.emailNotices ?? true,
          showEducationalTips: updated.settings?.showEducationalTips ?? true,
        },
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
