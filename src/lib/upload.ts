/** Flag controlling the analysis workflow. Stays false until the real trained model is integrated (Phase 5). */
export const MODEL_AVAILABLE = false;

export const UPLOAD_RULES = {
  maxBytes: 4 * 1024 * 1024,
  maxMb: 4,
  mimeTypes: ["image/jpeg", "image/png"],
  extensions: [".jpg", ".jpeg", ".png"],
} as const;

export function validateImageFile(file: File): string | null {
  const name = file.name.toLowerCase();
  const okExt = UPLOAD_RULES.extensions.some((e) => name.endsWith(e));
  const okType = (UPLOAD_RULES.mimeTypes as readonly string[]).includes(file.type);
  if (!okExt || !okType) return "Unsupported file type. Please choose a JPG, JPEG or PNG image.";
  if (file.size === 0) return "This file is empty.";
  if (file.size > UPLOAD_RULES.maxBytes)
    return `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). The maximum is ${UPLOAD_RULES.maxMb} MB.`;
  return null;
}
