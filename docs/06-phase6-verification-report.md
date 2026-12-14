# Phase 6 — End-to-End Website & AI Model Verification Report

**Project:** EyeLens AI – Deep Learning-Based Detection and Severity Classification of Diabetic Retinopathy Using Retinal Fundus Images  
**Date:** December 14, 2026  
**Scope:** Academic research prototype (not a clinically validated diagnostic tool)

---

## 1. Executive Summary (PASS / FAIL)

| Area | Status | Notes |
|---|---|---|
| Real ONNX model inference (`onnxruntime-node`) | **PASS** | Loaded `eyelens_dr_efficientnetb0.onnx`; zero simulated/random predictions |
| Website API vs Direct ONNX numerical parity | **PASS** | `max_abs_diff = 0.000000` across tested IDRiD images |
| Preprocessing parity fix (`tf.image.resize` bilinear) | **PASS** | Replaced antialiased `sharp` resize with exact TF2 half-pixel-center bilinear resize (`antialias=False`), improving 103-image Node ONNX accuracy from 56.31% → 58.25% and Grade 3 recall from 6/19 → 10/19 |
| `IDRiD_018.jpg` verification & inconclusive handling | **PASS** | Groundtruth = Grade 3; predicted = Grade 2 (`44.1%` TF-parity / `53.2%` sharp), properly flagged `inconclusive` (< 55% threshold preserved) |
| 103-image official IDRiD test batch evaluation | **PASS** | 103/103 images evaluated cleanly; honest comparison documented below |
| Registration, Login, Logout & Persistent Sessions | **PASS** | `bcryptjs` hashing, `HttpOnly` signed JWT cookies, rate limiting (`429`) |
| Protected Routes & Cross-User Authorization | **PASS** | Unauthenticated pages → `307 /login`; APIs → `401`; cross-user scan access/delete → `404` |
| Dashboard Stats, Scan History, Detail, Notes, Delete | **PASS** | Real-time MongoDB (`eyelens`) persistence and updates verified |
| Safety & Fundus-Image Validation | **PASS** | 103/103 IDRiD fundus images passed; fake, corrupt, oversized (`413`), tiny, blank, ordinary eye, and unrelated photos rejected (`400`) |
| Model Performance Page & Exported Figures | **PASS** | Reads genuine `evaluation_metrics.json` + all 5 Colab PNG graphs |
| Usability & Obsolete Message Cleanup | **PASS** | Auto-suggested filename label, inference loading banner, live daily usage in Settings, obsolete "awaiting model" text removed |
| ESLint, TypeScript (`tsc --noEmit`) & Production Build | **PASS** | 0 lint errors, 0 TS errors, 27/27 routes built cleanly |

---

## 2. AI Model & Preprocessing Verification

### 2.1 `IDRiD_018.jpg` Groundtruth Comparison
- **Official IDRiD Testing CSV Groundtruth:** **Grade 3 (Severe Non-Proliferative DR)**
- **Before TF-parity resize (`sharp` antialiased bilinear):** Predicted Grade 2 (`53.2%`), Grade 3 (`37.2%`), Grade 4 (`7.7%`), Grade 1 (`1.5%`), Grade 0 (`0.6%`) → **Inconclusive** (matches your manual browser test).
- **After TF-parity resize (exact `tf.image.resize` bilinear, `antialias=False`):** Predicted Grade 2 (`44.1%`), Grade 3 (`40.1%`), Grade 4 (`14.9%`), Grade 0 (`0.7%`), Grade 1 (`0.3%`) → **Inconclusive** (closer to Grade 3 and still appropriately flagged inconclusive because top confidence `< 55%`).
- **Website API vs Direct ONNX difference:** `0.000000` (exact numerical match).

### 2.2 Full 103-Image Official IDRiD Test Set Comparison (No Retraining or Tuning)

| Metric | Colab (`tf.image.decode_jpeg` + `tf.image.resize`) | Node.js ONNX (TF-parity bilinear) |
|---|---|---|
| Test Images Evaluated | 103 | 103 |
| Overall Test Accuracy | **62.14%** (64/103) | **58.25%** (60/103) |
| Quadratic Weighted Kappa (QWK) | **0.6658** | **0.6071** |
| Macro ROC-AUC | **0.8095** | — (from Colab JSON) |
| Weighted F1-Score | **60.06%** | — (from Colab JSON) |
| Macro Precision / Recall / F1 | **50.93% / 47.83% / 47.89%** | — (from Colab JSON) |
| Conclusive (≥ 55%) / Inconclusive (< 55%) | Threshold = 0.55 | **69 conclusive / 34 inconclusive** |

**Colab Per-Class Test Metrics (`evaluation_metrics.json`):**

| Grade | Precision | Recall / Sensitivity | Specificity | F1-Score | ROC-AUC | Support |
|---|---|---|---|---|---|---|
| Grade 0 (No DR) | 68.4% | 76.5% | 82.6% | 72.2% | 0.8900 | 34 |
| Grade 1 (Mild NPDR) | 0.0% | 0.0% | 99.0% | 0.0% | 0.7347 | 5 |
| Grade 2 (Moderate NPDR) | 56.4% | 68.8% | 76.1% | 62.0% | 0.7724 | 32 |
| Grade 3 (Severe NPDR) | 63.2% | 63.2% | 91.7% | 63.2% | 0.8246 | 19 |
| Grade 4 (Proliferative DR) | 66.7% | 30.8% | 97.8% | 42.1% | 0.8256 | 13 |

**Why there is a small (4-image) difference between Colab and Node.js:**
- Keras → ONNX export parity on identical tensors was verified in Colab at `max_abs_diff = 0.000009`.
- In Node.js, `sharp` uses `libjpeg-turbo` while TensorFlow uses `libjpeg` (`tf.image.decode_jpeg`), which can differ by ±1 intensity level on JPEG chroma upsampling for 4288×2848 images, flipping 4 borderline predictions near the decision boundary.

---

## 3. Safety, Privacy & Authorization Verification

| Test Case | Expected | Observed | Result |
|---|---|---|---|
| Non-image text file renamed `.jpg` | `400` | `400` | **PASS** |
| Corrupted JPEG header | `400` | `400` | **PASS** |
| Oversized file (> 8 MB) | `413` | `413` | **PASS** |
| Tiny image (< 224×224) | `400` | `400` | **PASS** |
| Blank white image | `400` | `400` | **PASS** |
| Simulated ordinary external eye photograph | `400` | `400` | **PASS** |
| Unrelated blue photo | `400` | `400` | **PASS** |
| All 103 official IDRiD fundus images | Pass validation | `103/103` passed | **PASS** |
| Unauthenticated `/api/predict`, `/api/profile`, `/api/stats`, `/api/scans`, `/api/usage` | `401` | `401` | **PASS** |
| Unauthenticated `/dashboard`, `/analysis/new`, `/history`, `/profile`, `/settings` | `307 → /login` | `307 → /login` | **PASS** |
| Cross-user scan detail (`GET`) and delete (`DELETE`) | `404 / 404` | `404 / 404` | **PASS** |
| Original image retention | Not stored | Processed in memory only | **PASS** |
| Secrets protection (`.env.local`, `*.onnx`) | Git-ignored | Verified via `.gitignore` | **PASS** |

---

## 4. Remaining Limitations (Documented Honestly)
1. **Small & imbalanced training dataset:** IDRiD contains 516 images total (only 16 training / 5 testing images for Grade 1 Mild NPDR), leading to 0% Grade 1 recall and moderate overall 5-class accuracy (62.14% Colab / 58.25% Node).
2. **Not clinically validated:** No external multi-center clinical validation has been performed; EyeLens AI is strictly an educational research prototype.
3. **Heuristic fundus validation:** `validateFundusImage` checks resolution, RGB channels, contrast, dark outer corners, and warm retinal hue. While it passes 103/103 IDRiD images and rejects typical non-fundus photos, a dedicated binary fundus-vs-non-fundus classifier would be required for unrestricted real-world use; demonstrations should use verified public de-identified retinal fundus datasets.
4. **Model confidence ≠ disease probability:** Softmax outputs are uncalibrated network scores; results below 55% are intentionally marked **Inconclusive**.
