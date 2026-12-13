import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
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
      { precision: number; recall: number; f1: number; support: number }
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
    "Grade 0: No DR",
    "Grade 1: Mild DR",
    "Grade 2: Moderate DR",
    "Grade 3: Severe DR",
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

export function getModelStatus() {
  const mode = process.env.INFERENCE_MODE === "remote" ? "remote" : "onnx";
  const modelPath = resolveModelPath();
  const hasOnnxFile = fs.existsSync(modelPath);
  const hasRemoteUrl = Boolean(process.env.INFERENCE_API_URL);
  const available = mode === "remote" ? hasRemoteUrl : hasOnnxFile;
  const spec = loadModelSpec();
  const metrics = loadEvaluationMetrics();

  return {
    available,
    mode,
    hasModelFile: hasOnnxFile,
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

function normalizeToProbabilities(raw: ArrayLike<number>): [number, number, number, number, number] {
  const arr = Array.from({ length: 5 }, (_, i) => Number(raw[i] ?? 0));
  const sum = arr.reduce((a, b) => a + b, 0);
  const allNonNeg = arr.every((v) => v >= 0 && v <= 1.0001);
  if (allNonNeg && Math.abs(sum - 1) < 0.02) {
    return arr as [number, number, number, number, number];
  }
  // Apply numerically stable softmax if model outputs raw logits
  const maxVal = Math.max(...arr);
  const exps = arr.map((v) => Math.exp(v - maxVal));
  const expSum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((v) => v / expSum) as [number, number, number, number, number];
}

// Cache the ONNX InferenceSession across invocations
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

export async function runRealInference(imageBuffer: Buffer): Promise<InferenceOutput> {
  const status = getModelStatus();
  if (!status.available) {
    throw new ModelNotReadyError(
      "The trained EfficientNetB0 model has not been installed yet. Complete Phase 4 in Google Colab and place eyelens_dr_efficientnetb0.onnx inside ml/model/."
    );
  }

  const spec = status.spec ?? DEFAULT_SPEC;

  if (status.mode === "remote") {
    const apiUrl = process.env.INFERENCE_API_URL!;
    const form = new FormData();
    form.append("image", new Blob([new Uint8Array(imageBuffer)]), "fundus.jpg");
    const headers: Record<string, string> = {};
    if (process.env.INFERENCE_API_KEY) {
      headers.Authorization = `Bearer ${process.env.INFERENCE_API_KEY}`;
    }
    const res = await fetch(apiUrl, { method: "POST", body: form, headers });
    if (!res.ok) {
      throw new Error("Remote inference API returned an error.");
    }
    const data = (await res.json()) as { scores: number[] };
    const scores = normalizeToProbabilities(data.scores);
    return buildInferenceOutput(scores, spec);
  }

  const modelPath = resolveModelPath();
  const ort = await import("onnxruntime-node");
  const session = await getOnnxSession(modelPath);

  const height = spec.inputShape[1] || 224;
  const width = spec.inputShape[2] || 224;

  // Exact match to Colab: RGB, bilinear resize to 224x224, float32 in [0, 255]
  const rawRgb = await sharp(imageBuffer)
    .removeAlpha()
    .toColorspace("srgb")
    .resize(width, height, { fit: "fill", kernel: sharp.kernel.linear })
    .raw()
    .toBuffer();

  const floatData = new Float32Array(rawRgb.length);
  const scaleToUnit = spec.pixelRange[1] === 1;
  for (let i = 0; i < rawRgb.length; i++) {
    floatData[i] = scaleToUnit ? rawRgb[i] / 255 : rawRgb[i];
  }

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
