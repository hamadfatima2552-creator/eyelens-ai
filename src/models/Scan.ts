import mongoose, { Schema, type Document, type Model } from "mongoose";

export type ScanStatus = "pending" | "classified" | "inconclusive";

export interface IScanPrediction {
  predictedGrade: 0 | 1 | 2 | 3 | 4;
  scores: [number, number, number, number, number];
  topConfidence: number;
  isLowConfidence: boolean;
}

export interface IScan extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  imageMeta?: {
    fileName?: string;
    mimeType?: string;
    sizeBytes?: number;
  };
  status: ScanStatus;
  /** Populated only by the real trained EfficientNetB0 model (Phase 5+). */
  prediction?: IScanPrediction;
  modelInfo?: {
    name: string;
    version: string;
    threshold: number;
  };
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const scanSchema = new Schema<IScan>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [1, "Title is required"],
      maxlength: [120, "Title must be at most 120 characters"],
    },
    imageMeta: {
      fileName: { type: String, trim: true, maxlength: 200 },
      mimeType: { type: String, trim: true, maxlength: 60 },
      sizeBytes: { type: Number, min: 0 },
    },
    status: {
      type: String,
      enum: ["pending", "classified", "inconclusive"],
      default: "pending",
      index: true,
    },
    prediction: {
      predictedGrade: { type: Number, min: 0, max: 4 },
      scores: {
        type: [Number],
        validate: {
          validator: (v: number[]) => !v || v.length === 0 || v.length === 5,
          message: "Scores must contain 5 values (grades 0–4)",
        },
      },
      topConfidence: { type: Number, min: 0, max: 1 },
      isLowConfidence: { type: Boolean },
    },
    modelInfo: {
      name: { type: String, trim: true, maxlength: 80 },
      version: { type: String, trim: true, maxlength: 40 },
      threshold: { type: Number, min: 0, max: 1 },
    },
    notes: {
      type: String,
      default: "",
      trim: true,
      maxlength: [2000, "Notes must be at most 2000 characters"],
    },
  },
  { timestamps: true }
);

scanSchema.index({ userId: 1, createdAt: -1 });
scanSchema.index({ userId: 1, status: 1 });
scanSchema.index({ userId: 1, "prediction.predictedGrade": 1 });

export const Scan: Model<IScan> =
  mongoose.models.Scan || mongoose.model<IScan>("Scan", scanSchema);
