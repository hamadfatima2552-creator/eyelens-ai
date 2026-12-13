import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { DailyUsage } from "@/models/DailyUsage";

export function getDailyPredictionLimit(): number {
  const parsed = Number.parseInt(process.env.DAILY_PREDICTION_LIMIT ?? "10", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
}

export function getTodayUtcKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getUserUsageToday(userId: string) {
  await connectDB();
  const date = getTodayUtcKey();
  const limit = getDailyPredictionLimit();
  const doc = await DailyUsage.findOne({
    userId: new mongoose.Types.ObjectId(userId),
    date,
  }).lean();
  const used = doc?.count ?? 0;
  return {
    date,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export async function incrementUserUsageToday(userId: string) {
  await connectDB();
  const date = getTodayUtcKey();
  const limit = getDailyPredictionLimit();
  const doc = await DailyUsage.findOneAndUpdate(
    { userId: new mongoose.Types.ObjectId(userId), date },
    { $inc: { count: 1 } },
    { upsert: true, new: true }
  ).lean();
  const used = doc?.count ?? 1;
  return {
    date,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}
