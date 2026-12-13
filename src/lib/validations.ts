import { z } from "zod";

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Display name must be at least 2 characters")
      .max(80, "Display name must be at most 80 characters"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address")
      .max(254, "Email is too long"),
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required").max(72),
});

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(80, "Display name must be at most 80 characters"),
});

export const updateSettingsSchema = z.object({
  emailNotices: z.boolean().optional(),
  showEducationalTips: z.boolean().optional(),
});

/**
 * Only non-diagnostic metadata and notes are accepted here.
 * Real predictions are generated server-side by the trained model in Phase 5+.
 */
export const createScanSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(120, "Title must be at most 120 characters"),
  notes: z.string().trim().max(2000, "Notes must be at most 2000 characters").optional().default(""),
  imageMeta: z
    .object({
      fileName: z.string().trim().max(200).optional(),
      mimeType: z.enum(["image/jpeg", "image/png"]).optional(),
      sizeBytes: z.number().int().min(1).max(8 * 1024 * 1024).optional(),
    })
    .optional(),
});

export const updateScanSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(120, "Title must be at most 120 characters")
      .optional(),
    notes: z.string().trim().max(2000, "Notes must be at most 2000 characters").optional(),
  })
  .refine((data) => data.title !== undefined || data.notes !== undefined, {
    message: "Provide at least a title or notes to update",
  });

export const feedbackSchema = z.object({
  helpful: z.boolean(),
  comment: z.string().trim().max(1000, "Comment must be at most 1000 characters").optional().default(""),
});

export function formatZodError(error: z.ZodError): string {
  const first = error.issues[0];
  return first?.message ?? "Invalid input";
}
