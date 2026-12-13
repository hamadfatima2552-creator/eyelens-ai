import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IDailyUsage extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  /** UTC date key in YYYY-MM-DD format */
  date: string;
  count: number;
  createdAt: Date;
  updatedAt: Date;
}

const dailyUsageSchema = new Schema<IDailyUsage>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    count: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

dailyUsageSchema.index({ userId: 1, date: 1 }, { unique: true });

export const DailyUsage: Model<IDailyUsage> =
  mongoose.models.DailyUsage || mongoose.model<IDailyUsage>("DailyUsage", dailyUsageSchema);
