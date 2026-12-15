# EyeLens AI — Academic Project Report

**Title:** EyeLens AI: Deep Learning-Based Detection and Severity Classification of Diabetic Retinopathy Using Retinal Fundus Images  
**Live Prototype:** https://eyelens-ai.vercel.app  
**Classification Scope:** Five-grade International Clinical Diabetic Retinopathy (DR) Severity Scale (Grades 0–4)  
**Status:** Academic Research Prototype (Not a Clinically Validated Diagnostic Tool)

---

## Abstract
Diabetic retinopathy (DR) is a microvascular complication of diabetes mellitus and a leading cause of preventable vision loss worldwide. Because early stages are frequently asymptomatic, automated retinal fundus image grading using deep learning is an active area of medical AI research. This project presents **EyeLens AI**, an end-to-end, full-stack web application that integrates a custom-trained **EfficientNetB0** convolutional neural network (CNN) with a secure **Next.js**, **FastAPI**, and **MongoDB Atlas** platform. The model was trained via two-stage transfer learning on the public, de-identified **Indian Diabetic Retinopathy Image Dataset (IDRiD)** and exported to **ONNX** with numerical parity of `0.000009` against Keras. On the untouched 103-image official IDRiD testing set, the model achieved **62.14% accuracy**, **0.6658 Quadratic Weighted Kappa (QWK)**, and **0.8095 macro ROC-AUC**, while transparently highlighting class-imbalance limitations on rare grades (Grade 1). The deployed Vercel multi-service system enforces strict input validation, retinal fundus screening heuristics, low-confidence **Inconclusive** warnings (`< 55%`), per-user daily limits, and owner-scoped scan history management.

---

## 1. Introduction & Problem Statement
Prolonged hyperglycemia damages retinal capillaries, producing microaneurysms, hemorrhages, hard exudates, cotton-wool spots, and neovascularization. Grading retinal fundus photographs across five clinical severity levels is time-intensive and requires specialist training. **EyeLens AI** investigates how a lightweight pretrained CNN (**EfficientNetB0**) can be trained, evaluated honestly, converted to ONNX, and deployed inside a responsive, security-hardened web platform for educational research.

### Five Diabetic Retinopathy Severity Grades
- **Grade 0 — No Diabetic Retinopathy:** No visible DR lesions.
- **Grade 1 — Mild Non-Proliferative DR:** Microaneurysms only.
- **Grade 2 — Moderate Non-Proliferative DR:** More than microaneurysms (hemorrhages, exudates), less than severe NPDR.
- **Grade 3 — Severe Non-Proliferative DR:** Extensive intraretinal hemorrhages or venous beading with high progression risk.
- **Grade 4 — Proliferative DR:** Neovascularization and/or vitreous/preretinal hemorrhage requiring urgent specialist care.

---

## 2. System Architecture

### 2.1 Production Multi-Service Architecture (Vercel Hobby)
```mermaid
flowchart LR
  U[User Browser] -->|HTTPS| W[Next.js 16 Public Web Service]
  W --> P[proxy.ts Route Guard]
  W --> API[Next.js API Route Handlers]
  API --> DB[(MongoDB Atlas - eyelens)]
  API -->|Private Vercel Service Binding + Bearer Key| F[Private FastAPI Inference Service]
  F --> ONNX[ONNX Runtime CPU + EfficientNetB0.onnx]
```

### 2.2 End-to-End Prediction Sequence
```mermaid
sequenceDiagram
  actor User
  participant Web as Next.js (/api/predict)
  participant DB as MongoDB Atlas
  participant Inf as Private FastAPI (/predict)

  User->>Web: POST multipart fundus image + HttpOnly session cookie
  Web->>Web: Verify JWT cookie, size <= 4 MB, JPEG/PNG magic bytes, fundus heuristic
  Web->>DB: Check DailyUsage quota (<= 10/day UTC)
  Web->>Inf: Forward image via INFERENCE_SERVICE_URL + Bearer INFERENCE_API_KEY
  Inf->>Inf: TF2-parity 224x224 RGB bilinear resize + ONNX Runtime inference
  Inf-->>Web: 5-class softmax scores
  Web->>Web: Flag Inconclusive if topConfidence < 0.55
  Web->>DB: Save Scan record (no raw image stored) + increment DailyUsage
  Web-->>User: Grade, 5 scores, confidence caveat & disclaimer
```

### 2.3 Database Entity-Relationship Model (`eyelens`)
```mermaid
erDiagram
  USER ||--o{ SCAN : owns
  USER ||--o{ DAILY_USAGE : tracks
  SCAN ||--o| FEEDBACK : receives
```

---

## 3. Dataset Preparation & Deep Learning Methodology
- **Dataset:** Public, de-identified **IDRiD Disease Grading** dataset (CC BY 4.0) containing **516** color retinal fundus images: **413** official training images and **103** official testing images.
- **Integrity Verification:** Verified all 516 files exist, match CSV labels, contain zero missing values or duplicate IDs, and pass `PIL.Image.verify()`.
- **Data Splitting:** Kept all **103** official testing images completely untouched for final evaluation. Split the 413 training images using a stratified 80/20 split (`SEED = 42`): **330 Train / 83 Validation / 103 Test**.
- **Preprocessing Parity:** Resized to `224 × 224` RGB `float32` in `[0, 255]` using exact TensorFlow 2 half-pixel-center bilinear interpolation (`antialias=False`), leveraging EfficientNetB0's built-in rescaling without double normalization.
- **Imbalance Mitigation & Augmentation:** Applied balanced inverse-frequency class weights (`compute_class_weight("balanced")`) and training-only augmentations (horizontal flip, small rotation, zoom, contrast).
- **Two-Stage Transfer Learning:**
  - *Stage 1 (Feature Extraction):* Frozen ImageNet `EfficientNetB0` backbone + `GlobalAveragePooling2D` → `BatchNormalization` → `Dropout(0.35)` → `Dense(5, softmax)`, Adam `lr=1e-3`, `EarlyStopping`, `ReduceLROnPlateau`, Google Drive `ModelCheckpoint`.
  - *Stage 2 (Fine-Tuning):* Unfroze top 30 backbone layers (keeping `BatchNormalization` frozen for small-dataset stability), Adam `lr=1e-5`.
- **ONNX Export:** Converted via `tf2onnx` (`opset=17`) to `eyelens_dr_efficientnetb0.onnx` (15.37 MB) with verified `max_abs_diff = 0.000009` vs Keras.

---

## 4. Genuine Evaluation Results (Held-Out IDRiD Official Test Set)

### 4.1 Summary Metrics (`evaluation_metrics.json`)
- **Test Accuracy:** `62.14%` (64 / 103)
- **Quadratic Weighted Kappa (QWK):** `0.6658`
- **Macro ROC-AUC:** `0.8095`
- **Weighted F1-Score:** `60.06%`
- **Macro Precision / Recall / F1:** `50.93%` / `47.83%` / `47.89%`

### 4.2 Per-Class Performance

| Grade | Precision | Recall / Sensitivity | Specificity | F1-Score | ROC-AUC | Test Support |
|---|---:|---:|---:|---:|---:|---:|
| Grade 0 (No DR) | 68.4% | 76.5% | 82.6% | 72.2% | 0.8900 | 34 |
| Grade 1 (Mild NPDR) | 0.0% | 0.0% | 99.0% | 0.0% | 0.7347 | 5 |
| Grade 2 (Moderate NPDR) | 56.4% | 68.8% | 76.1% | 62.0% | 0.7724 | 32 |
| Grade 3 (Severe NPDR) | 63.2% | 63.2% | 91.7% | 63.2% | 0.8246 | 19 |
| Grade 4 (Proliferative DR) | 66.7% | 30.8% | 97.8% | 42.1% | 0.8256 | 13 |

### 4.3 Production vs. Local Numerical Parity (`IDRiD_018.jpg`)
- Official Groundtruth: **Grade 3**
- Production Vercel FastAPI (`IDRiD_018.jpg`): **Grade 2 (44.1%)**, Grade 3 (40.1%), Grade 4 (14.9%), Grade 0 (0.7%), Grade 1 (0.3%) → **Inconclusive** (`< 55%`)
- Local Node.js ONNX (TF-parity bilinear): **identical** scores (`0.7%, 0.3%, 44.1%, 40.1%, 14.9%`).

---

## 5. Security, Privacy & Engineering Verification
- **Authentication & Authorization:** `bcryptjs` (12 salt rounds), signed HS256 `HttpOnly` cookies (`SameSite=Lax`, `Secure` in production), Next.js 16 `proxy.ts` route protection, strict `userId` ownership checks on all `/api/scans/*` routes (verified `404` cross-user isolation).
- **HTTP Security Headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Content-Security-Policy`, `Cache-Control: no-store` on `/api/*`, `X-Powered-By` disabled.
- **Rate Limiting & Quotas:** Login rate limit (5 failed attempts/15 min → `429`), registration rate limit (10/hr → `429`), and MongoDB-backed per-user daily prediction quota (10/day UTC → `429`).
- **Image Safety & Privacy:** 4 MB upload cap (compatible with Vercel Hobby's 4.5 MB limit), JPEG/PNG magic-byte verification, corruption/dimension/RGB/contrast checks, fundus hue & corner-darkness heuristic (103/103 IDRiD pass; rejects fake, corrupt, oversized, blank, and ordinary eye photos), and zero persistence of uploaded raw images.
- **Automated Verification:** `eslint` (0 errors), `tsc --noEmit` (0 errors), `next build` (27/27 routes), and `npm test` (9/9 passed).

---

## 6. Limitations, Ethics & Future Work
1. **Small & Imbalanced Dataset:** With only 516 total IDRiD images (16 train / 5 test for Grade 1), fine-grained Mild NPDR detection remains challenging; combining larger public datasets (e.g., EyePACS, APTOS 2019, Messidor-2) and ordinal regression / focal loss would improve Grade 1 & Grade 4 sensitivity.
2. **Not Clinically Validated:** EyeLens AI has not undergone external clinical trials or regulatory review and must remain strictly an educational prototype.
3. **Fundus Validator:** A dedicated binary CNN classifier for fundus-vs-non-fundus and image-gradability assessment would strengthen open-world robustness beyond color/geometry heuristics.
4. **Explainability:** Adding Grad-CAM heatmaps over retinal lesions would improve educational interpretability for students and researchers.

---

## 7. References
1. Porwal, P., et al. (2018). *Indian Diabetic Retinopathy Image Dataset (IDRiD)*. IEEE DataPort. https://doi.org/10.21227/H25W98
2. Tan, M., & Le, Q. V. (2019). *EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks*. ICML.
3. Wilkinson, C. P., et al. (2003). *Proposed International Clinical Diabetic Retinopathy and Diabetic Macular Edema Disease Severity Scales*. Ophthalmology, 110(9), 1677–1682.
4. ONNX Runtime & Next.js / FastAPI Official Documentation.
