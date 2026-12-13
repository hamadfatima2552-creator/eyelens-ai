import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IFeedback extends Document {
  _id: mongoose.Types.ObjectId;
  scanId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  helpful: boolean;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    scanId: {
      type: Schema.Types.ObjectId,
      ref: "Scan",
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    helpful: {
      type: Boolean,
      required: true,
    },
    comment: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "Comment must be at most 1000 characters"],
    },
  },
  { timestamps: true }
);

feedbackSchema.index({ userId: 1, scanId: 1 });

export const Feedback: Model<IFeedback> =
  mongoose.models.Feedback || mongoose.model<IFeedback>("Feedback", feedbackSchema);
