export type DrGrade = 0 | 1 | 2 | 3 | 4;

/** Shape of a real model result (populated from Phase 5). Nothing in the UI fabricates one. */
export interface AnalysisResult {
  predictedGrade: DrGrade;
  /** Softmax output per grade, index = grade. Model confidence, NOT disease probability. */
  scores: [number, number, number, number, number];
  topConfidence: number;
  isLowConfidence: boolean;
  modelVersion: string;
}
