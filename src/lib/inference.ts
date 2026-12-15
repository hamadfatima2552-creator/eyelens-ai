import fs from "node:fs";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import type { DrGrade } from "@/types/analysis";

export interface ModelSpec {
  modelName: string;
  modelVersion: string;
  architecture: string;
  dataset: string;
  inputName: string;
  outputName: string;
  inputShape: [number, number, number, number];
  layout: "NHWC" | "NCHW";
  dtype: "float32";
  colorSpace: "RGB";
  pixelRange: [number, number];
  resizeMethod: string;
  numClasses: number;
  classNames: string[];
  lowConfidenceThreshold: number;
}

export interface EvaluationMetrics {
  dataset: string;
  splits: {
    train: Record<string, number>;
    validation: Record<string, number>;
    test: Record<string, number>;
  };
  history: {
    accuracy: number[];
    val_accuracy: number[];
    loss: number[];
    val_loss: number[];
  };
  testMetrics: {
    accuracy: number;
    macroPrecision: number;
    macroRecall: number;
    macroF1: number;
    weightedF1: number;
    quadraticWeightedKappa: number;
    macroRocAuc: number | null;
    rocAucPerClass: Record<string, number | null>;
    perClass: Record<
      string,
      {
        precision: number;
        recall: number;
        f1: number;
        sensitivity?: number;
        specificity?: number;
        support: number;
      }
    >;
    confusionMatrix: number[][];
  };
}

export interface InferenceOutput {
  predictedGrade: DrGrade;
  scores: [number, number, number, number, number];
  topConfidence: number;
  isLowConfidence: boolean;
  status: "classified" | "inconclusive";
  modelInfo: {
    name: string;
    version: string;
    threshold: number;
  };
}

export interface FundusValidationResult {
  valid: boolean;
  reason?: string;
  width?: number;
  height?: number;
}

export class ModelNotReadyError extends Error {
  constructor(message = "Trained AI model is not installed yet.") {
    super(message);
    this.name = "ModelNotReadyError";
  }
}

const DEFAULT_SPEC: ModelSpec = {
  modelName: "eyelens_dr_efficientnetb0",
  modelVersion: "1.0.0",
  architecture: "EfficientNetB0 (ImageNet transfer learning)",
  dataset: "IDRiD Disease Grading (public, de-identified)",
  inputName: "fundus_image",
  outputName: "dr_grade_probs",
  inputShape: [1, 224, 224, 3],
  layout: "NHWC",
  dtype: "float32",
  colorSpace: "RGB",
  pixelRange: [0, 255],
  resizeMethod: "bilinear",
  numClasses: 5,
  classNames: [
    "Grade 0: No Diabetic Retinopathy",
    "Grade 1: Mild Non-Proliferative DR",
    "Grade 2: Moderate Non-Proliferative DR",
    "Grade 3: Severe Non-Proliferative DR",
    "Grade 4: Proliferative DR",
  ],
  lowConfidenceThreshold: 0.55,
};

function resolveModelDir(): string {
  return path.join(process.cwd(), "ml", "model");
}

function resolveModelPath(): string {
  const configured = process.env.MODEL_PATH;
  const fileName = configured ? path.basename(configured) : "eyelens_dr_efficientnetb0.onnx";
  return path.join(resolveModelDir(), fileName);
}

export function loadModelSpec(): ModelSpec | null {
  const specPath = path.join(resolveModelDir(), "model_spec.json");
  if (!fs.existsSync(specPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(specPath, "utf8")) as ModelSpec;
  } catch {
    return null;
  }
}

export function loadEvaluationMetrics(): EvaluationMetrics | null {
  const metricsPath = path.join(resolveModelDir(), "evaluation_metrics.json");
  if (!fs.existsSync(metricsPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(metricsPath, "utf8")) as EvaluationMetrics;
  } catch {
    return null;
  }
}

function cleanEnv(val: string | undefined): string {
  return (val ?? "").trim().replace(/^["']|["']$/g, "");
}

function resolveRemotePredictUrl(): string {
  // Prefer Vercel's auto-injected internal Service Binding URL first
  const serviceUrl = cleanEnv(process.env.INFERENCE_SERVICE_URL);
  if (serviceUrl) {
    const base = serviceUrl.replace(/\/$/, "");
    return base.endsWith("/predict") ? base : `${base}/predict`;
  }
  const apiUrl = cleanEnv(process.env.INFERENCE_API_URL);
  if (apiUrl && (apiUrl.startsWith("http://") || apiUrl.startsWith("https://"))) {
    const base = apiUrl.replace(/\/$/, "");
    return base.endsWith("/predict") ? base : `${base}/predict`;
  }
  return "";
}

export function getModelStatus() {
  const remoteUrl = resolveRemotePredictUrl();
  const mode =
    cleanEnv(process.env.INFERENCE_MODE) === "remote" || Boolean(cleanEnv(process.env.INFERENCE_SERVICE_URL))
      ? "remote"
      : "onnx";
  const modelPath = resolveModelPath();
  const hasOnnxFile = fs.existsSync(modelPath);
  const available = mode === "remote" ? Boolean(remoteUrl) : hasOnnxFile;
  const spec = loadModelSpec();
  const metrics = loadEvaluationMetrics();

  return {
    available,
    mode,
    hasModelFile: hasOnnxFile,
    hasServiceBinding: Boolean(cleanEnv(process.env.INFERENCE_SERVICE_URL)),
    hasSpec: Boolean(spec),
    hasMetrics: Boolean(metrics),
    spec: spec ?? null,
    metrics: metrics ?? null,
  };
}

/**
 * Checks JPEG (FF D8 FF) or PNG (89 50 4E 47 0D 0A 1A 0A) file signature bytes.
 */
export function detectImageMimeFromBytes(buf: Buffer): "image/jpeg" | "image/png" | null {
  if (buf.length < 8) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }
  return null;
}

/**
 * Server-side corruption, dimension, color-channel, quality, and retinal-fundus heuristic validation.
 * Rejects corrupt files, tiny images, grayscale images, blank/low-contrast images,
 * and ordinary non-fundus photographs (e.g. external eye photos, documents, screenshots).
 */
export async function validateFundusImage(buf: Buffer): Promise<FundusValidationResult> {
  let meta: Metadata;
  try {
    meta = await sharp(buf).metadata();
  } catch {
    return { valid: false, reason: "The image file appears to be corrupted or unreadable." };
  }

  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  const channels = meta.channels ?? 0;

  if (width < 224 || height < 224) {
    return {
      valid: false,
      reason: `Image resolution (${width}×${height}) is too small. Please upload a retinal fundus image of at least 224×224 pixels.`,
    };
  }
  if (width > 12000 || height > 12000) {
    return {
      valid: false,
      reason: "Image dimensions exceed the maximum supported size (12000×12000).",
    };
  }
  if (channels < 3) {
    return {
      valid: false,
      reason: "Only color (RGB) retinal fundus photographs are supported. Grayscale images cannot be graded.",
    };
  }

  // Downsample to 64x64 RGB to evaluate retinal fundus geometry, color signature and image quality
  const S = 64;
  let raw: Buffer;
  try {
    raw = await sharp(buf)
      .removeAlpha()
      .toColorspace("srgb")
      .resize(S, S, { fit: "fill" })
      .raw()
      .toBuffer();
  } catch {
    return { valid: false, reason: "Unable to decode pixel data from this image." };
  }

  let cornerSum = 0;
  let cornerCount = 0;
  let centerSum = 0;
  let centerCount = 0;
  let fgR = 0;
  let fgG = 0;
  let fgB = 0;
  let fgCount = 0;
  let lumaSum = 0;
  let lumaSqSum = 0;
  const totalPixels = S * S;

  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const idx = (y * S + x) * 3;
      const r = raw[idx];
      const g = raw[idx + 1];
      const b = raw[idx + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      lumaSum += luma;
      lumaSqSum += luma * luma;

      const isCorner = (x < 6 || x >= S - 6) && (y < 6 || y >= S - 6);
      if (isCorner) {
        cornerSum += luma;
        cornerCount++;
      }

      const isCenter = x >= 16 && x < S - 16 && y >= 16 && y < S - 16;
      if (isCenter) {
        centerSum += luma;
        centerCount++;
      }

      if (luma > 25) {
        fgR += r;
        fgG += g;
        fgB += b;
        fgCount++;
      }
    }
  }

  const meanLuma = lumaSum / totalPixels;
  const lumaVariance = Math.max(0, lumaSqSum / totalPixels - meanLuma * meanLuma);
  const lumaStd = Math.sqrt(lumaVariance);

  if (lumaStd < 12) {
    return {
      valid: false,
      reason: "Image quality check failed: image has insufficient contrast or appears blank.",
    };
  }

  const cornerLuma = cornerCount > 0 ? cornerSum / cornerCount : 255;
  const centerLuma = centerCount > 0 ? centerSum / centerCount : 0;
  const fgRatio = fgCount / totalPixels;

  if (fgRatio < 0.2 || fgCount === 0) {
    return {
      valid: false,
      reason: "Image is too dark to contain a readable retinal fundus field.",
    };
  }

  const meanR = fgR / fgCount;
  const meanG = fgG / fgCount;
  const meanB = fgB / fgCount;

  // Color retinal fundus photographs have dark outer corners, a brighter central disc,
  // and a characteristic warm red/orange retinal hue (R > G and R > B).
  const hasDarkCorners = cornerLuma < 45 && centerLuma > cornerLuma + 25;
  const hasRetinalHue = meanR >= 55 && meanR > meanG * 1.15 && meanR > meanB * 1.35;

  if (!hasDarkCorners || !hasRetinalHue) {
    return {
      valid: false,
      reason:
        "This image does not appear to be a color retinal fundus photograph (ordinary eye photos, screenshots and non-fundus images are not supported).",
    };
  }

  return { valid: true, width, height };
}

function normalizeToProbabilities(raw: ArrayLike<number>): [number, number, number, number, number] {
  const arr = Array.from({ length: 5 }, (_, i) => Number(raw[i] ?? 0));
  const sum = arr.reduce((a, b) => a + b, 0);
  const allNonNeg = arr.every((v) => v >= 0 && v <= 1.0001);
  // Avoid duplicate softmax if the model already outputs valid softmax probabilities
  if (allNonNeg && Math.abs(sum - 1) < 0.02) {
    return arr as [number, number, number, number, number];
  }
  const maxVal = Math.max(...arr);
  const exps = arr.map((v) => Math.exp(v - maxVal));
  const expSum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((v) => v / expSum) as [number, number, number, number, number];
}

declare global {
  var _onnxSessionPromise: Promise<import("onnxruntime-node").InferenceSession> | undefined;
}

async function getOnnxSession(modelPath: string) {
  const ort = await import("onnxruntime-node");
  if (!globalThis._onnxSessionPromise) {
    globalThis._onnxSessionPromise = ort.InferenceSession.create(modelPath, {
      executionProviders: ["cpu"],
    });
  }
  try {
    return await globalThis._onnxSessionPromise;
  } catch (err) {
    globalThis._onnxSessionPromise = undefined;
    throw err;
  }
}

/**
 * Exact TensorFlow 2 `tf.image.resize(..., method="bilinear", antialias=False)` implementation
 * (half-pixel centers, no antialiasing) so Node.js ONNX inference matches Colab training bit-for-bit.
 */
function resizeBilinearTfParity(
  src: Buffer,
  inW: number,
  inH: number,
  outW: number,
  outH: number,
  scaleToUnit: boolean
): Float32Array {
  const out = new Float32Array(outW * outH * 3);
  const scaleY = inH / outH;
  const scaleX = inW / outW;

  for (let y = 0; y < outH; y++) {
    let sy = (y + 0.5) * scaleY - 0.5;
    if (sy < 0) sy = 0;
    else if (sy > inH - 1) sy = inH - 1;
    const y0 = Math.floor(sy);
    const y1 = Math.min(y0 + 1, inH - 1);
    const dy = sy - y0;
    const wy0 = 1 - dy;

    for (let x = 0; x < outW; x++) {
      let sx = (x + 0.5) * scaleX - 0.5;
      if (sx < 0) sx = 0;
      else if (sx > inW - 1) sx = inW - 1;
      const x0 = Math.floor(sx);
      const x1 = Math.min(x0 + 1, inW - 1);
      const dx = sx - x0;
      const wx0 = 1 - dx;

      const idx00 = (y0 * inW + x0) * 3;
      const idx01 = (y0 * inW + x1) * 3;
      const idx10 = (y1 * inW + x0) * 3;
      const idx11 = (y1 * inW + x1) * 3;
      const outIdx = (y * outW + x) * 3;

      for (let c = 0; c < 3; c++) {
        const top = src[idx00 + c] * wx0 + src[idx01 + c] * dx;
        const bot = src[idx10 + c] * wx0 + src[idx11 + c] * dx;
        const val = top * wy0 + bot * dy;
        out[outIdx + c] = scaleToUnit ? val / 255 : val;
      }
    }
  }
  return out;
}

export async function runRealInference(imageBuffer: Buffer): Promise<InferenceOutput> {
  const status = getModelStatus();
  if (!status.available) {
    throw new ModelNotReadyError(
      "The trained EfficientNetB0 model has not been installed yet. Place eyelens_dr_efficientnetb0.onnx inside ml/model/."
    );
  }

  const spec = status.spec ?? DEFAULT_SPEC;

  if (status.mode === "remote") {
    const apiUrl = resolveRemotePredictUrl();
    if (!apiUrl) {
      throw new ModelNotReadyError("Inference backend URL is not configured.");
    }
    const form = new FormData();
    form.append("image", new Blob([new Uint8Array(imageBuffer)], { type: "image/jpeg" }), "fundus.jpg");
    const headers: Record<string, string> = {};
    const apiKey = cleanEnv(process.env.INFERENCE_API_KEY);
    if (apiKey) {
      headers.Authorization = `Bearer ${apiKey}`;
    }
    const bypassSecret = cleanEnv(process.env.VERCEL_AUTOMATION_BYPASS_SECRET);
    if (bypassSecret) {
      headers["x-vercel-protection-bypass"] = bypassSecret;
    }
    const res = await fetch(apiUrl, {
      method: "POST",
      body: form,
      headers,
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      let detail = "";
      try {
        const body = (await res.json()) as { detail?: string };
        detail = typeof body.detail === "string" ? body.detail.slice(0, 120) : "";
      } catch {
        // ignore non-JSON body
      }
      const err = new Error(
        `Inference backend returned HTTP ${res.status}${detail ? `: ${detail}` : ""}`
      );
      err.name = `RemoteInferenceHTTP${res.status}`;
      throw err;
    }
    const data = (await res.json()) as { scores?: number[] };
    if (!Array.isArray(data.scores) || data.scores.length !== 5) {
      const err = new Error("Inference backend returned unexpected score format.");
      err.name = "RemoteInferenceFormatError";
      throw err;
    }
    const scores = normalizeToProbabilities(data.scores);
    return buildInferenceOutput(scores, spec);
  }

  const modelPath = resolveModelPath();
  const ort = await import("onnxruntime-node");
  const session = await getOnnxSession(modelPath);

  const height = spec.inputShape[1] || 224;
  const width = spec.inputShape[2] || 224;

  // Decode full-res RGB pixels, then apply exact TensorFlow bilinear resize (half-pixel centers,
  // antialias=False) to match Colab `tf.image.resize(..., method="bilinear")` bit-for-bit.
  const { data: decodedRgb, info } = await sharp(imageBuffer)
    .removeAlpha()
    .toColorspace("srgb")
    .raw()
    .toBuffer({ resolveWithObject: true });

  const scaleToUnit = spec.pixelRange[1] === 1;
  const floatData = resizeBilinearTfParity(
    decodedRgb,
    info.width,
    info.height,
    width,
    height,
    scaleToUnit
  );

  const inputName = session.inputNames[0] ?? spec.inputName;
  const outputName = session.outputNames[0] ?? spec.outputName;
  const tensor = new ort.Tensor("float32", floatData, [1, height, width, 3]);
  const outputs = await session.run({ [inputName]: tensor });
  const outputTensor = outputs[outputName];
  if (!outputTensor) {
    throw new Error("Model output tensor not found.");
  }

  const scores = normalizeToProbabilities(outputTensor.data as Float32Array);
  return buildInferenceOutput(scores, spec);
}

function buildInferenceOutput(
  scores: [number, number, number, number, number],
  spec: ModelSpec
): InferenceOutput {
  let bestIdx = 0;
  let bestScore = scores[0];
  for (let i = 1; i < 5; i++) {
    if (scores[i] > bestScore) {
      bestScore = scores[i];
      bestIdx = i;
    }
  }

  const threshold = spec.lowConfidenceThreshold ?? 0.55;
  const isLowConfidence = bestScore < threshold;

  return {
    predictedGrade: bestIdx as DrGrade,
    scores,
    topConfidence: bestScore,
    isLowConfidence,
    status: isLowConfidence ? "inconclusive" : "classified",
    modelInfo: {
      name: spec.modelName,
      version: spec.modelVersion,
      threshold,
    },
  };
}
