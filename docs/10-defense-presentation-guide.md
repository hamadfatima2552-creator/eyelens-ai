# Phase 9 — Viva / Defense Presentation Guide & Live Demo Script

## 1. Recommended 12-Slide Presentation Structure

1. **Title Slide:** EyeLens AI — Deep Learning-Based Detection and Severity Classification of Diabetic Retinopathy Using Retinal Fundus Images (Your name, roll number, supervisor, department, live URL `https://eyelens-ai.vercel.app`).
2. **Motivation & Clinical Background:** Why diabetic retinopathy matters, asymptomatic early stages, and the 5-grade international clinical severity scale (Grades 0–4).
3. **Project Scope & AI Safety Principles:** Academic research prototype (not a clinical diagnostic tool); retinal fundus images only (no phone selfies); no fabricated metrics; confidence ≠ disease probability; inconclusive handling (`< 55%`).
4. **System Architecture:** Show the Mermaid diagram from `09-academic-project-report.md` — Next.js 16 public service + private internal FastAPI ONNX backend via Vercel Service Binding + MongoDB Atlas (`eyelens`).
5. **Dataset & Integrity Checks (IDRiD):** 516 public de-identified fundus images (413 official train → 330 train / 83 val; 103 untouched official test). Show `dataset_distribution.png` and explain class imbalance (Grade 1 has only 16 train / 5 test images).
6. **Deep Learning Pipeline (EfficientNetB0):** Two-stage ImageNet transfer learning (Stage 1 frozen head + Stage 2 top-30 layer fine-tuning, BatchNorm frozen), balanced class weights, training-only augmentation, and TF2-parity `224 × 224` RGB `[0, 255]` preprocessing.
7. **Training Curves & Honest Evaluation:** Show `training_curves.png`, `confusion_matrix.png`, and `roc_curves.png`. Highlight genuine held-out test metrics: **62.14% Accuracy**, **0.6658 QWK**, **0.8095 Macro ROC-AUC**, and per-class Sensitivity/Specificity.
8. **ONNX Export & Production Deployment Engineering:** Explain converting Keras → ONNX (`max_abs_diff = 0.000009`), why `onnxruntime-node` (293 MB) exceeds Vercel's 250 MB limit, and how we solved it cleanly with Vercel Multi-Service (`web` + private `inference` FastAPI) + 4 MB upload cap under Hobby's 4.5 MB limit.
9. **Security, Privacy & Safety Validation:** `bcryptjs`, `HttpOnly` JWT cookies, Zod validation, login/registration rate limiting, HTTP security headers, owner-only CRUD isolation, fundus-image heuristic validation (`103/103` IDRiD pass; blocks non-fundus/ordinary eye photos), and zero raw image retention.
10. **Live Website Demo:** Walk through the 3-minute script below on `https://eyelens-ai.vercel.app`.
11. **Verification Summary:** Automated tests (`9/9`), `eslint`/`tsc`/`next build` clean, 103-image batch evaluation, and exact `IDRiD_018.jpg` production-vs-local parity (`44.1%` Grade 2 / `40.1%` Grade 3 → Inconclusive).
12. **Limitations & Future Work:** Larger multi-center datasets (APTOS/EyePACS), Grad-CAM visual explainability, ordinal loss for Grade 1/4 sensitivity, and dedicated fundus-gradability CNN.

---

## 2. 3-Minute Live Demo Script (`https://eyelens-ai.vercel.app`)
1. **Landing Page (20s):** Show the navy/teal medical UI, 5 DR severity grades, and clear educational disclaimer.
2. **Model Performance Page (30s):** Open `/model-performance` to show real `evaluation_metrics.json` numbers, sensitivity/specificity table, interactive charts, and all 5 Colab PNG graphs.
3. **Authentication & Route Protection (20s):** Show `/dashboard` redirecting to `/login`, then log in to your account and show your personalized Dashboard.
4. **Real AI Analysis & Safety (70s):**
   - Open `/analysis/new`. First upload a **non-fundus image** (e.g., a screenshot) to show the server rejecting it with HTTP 400!
   - Next upload **`IDRiD_029.jpg`** (Grade 0 — conclusive) or **`IDRiD_018.jpg`** (Grade 3 groundtruth — flagged **Inconclusive** at 44.1% Grade 2 / 40.1% Grade 3), showing auto-filled filename label, live loading state, all 5 class scores, and medical disclaimer.
   - Click **Download educational report**.
5. **Scan History, Detail & CRUD (40s):** Open **Scan History**, search by filename, open the record detail page, add a study note, submit feedback, and return to **Dashboard** to show live updated statistics.

---

## 3. Likely Examiner Questions & Strong Answers

1. **Q: Why is Grade 1 (Mild NPDR) recall 0% on the test set?**
   *A:* IDRiD is a small dataset (516 images) with severe class imbalance — Grade 1 has only 16 training images and 5 test images, and mild microaneurysms are tiny pixels at `224 × 224` resolution. Rather than fabricating metrics or leaking test data into training, we documented this honestly and recommended higher resolution + larger datasets (APTOS/EyePACS) for future work.
2. **Q: Why did you use a private FastAPI service instead of running `onnxruntime-node` inside Next.js on Vercel?**
   *A:* `onnxruntime-node` unpacks to ~293 MB, exceeding Vercel Hobby's 250 MB unzipped serverless function limit. Splitting inference into a private internal Python FastAPI service via `vercel.json` Service Bindings keeps both bundles under 250 MB while preserving local `onnxruntime-node` support.
3. **Q: Why is the upload limit 4 MB instead of 8 MB?**
   *A:* Vercel Hobby enforces a hard 4.5 MB request body limit (`413 FUNCTION_PAYLOAD_TOO_LARGE`). Lowering the cap to 4 MB leaves 0.5 MB for `multipart/form-data` overhead while still accepting 100% of IDRiD test images (maximum 0.81 MB).
4. **Q: Does a 90% confidence score mean the patient has a 90% chance of having that grade?**
   *A:* No. Softmax outputs are uncalibrated network scores, not calibrated clinical probabilities. Our UI explicitly warns users about this and flags any prediction below 55% as **Inconclusive**.
5. **Q: How do you protect patient privacy?**
   *A:* Demonstrations use only public, de-identified IDRiD images; users must confirm de-identification before upload; raw uploaded images are processed in memory and **never** saved to disk or MongoDB; and every scan record is strictly scoped to `userId` (verified with 404 cross-user isolation tests).
6. **Q: How did you guarantee preprocessing parity between Colab training and production?**
   *A:* During Phase 6 batch testing on all 103 IDRiD images, we noticed antialiased resizing slightly lowered accuracy (56.31%). We implemented exact TensorFlow 2 half-pixel-center bilinear interpolation (`antialias=False`) in both Node.js and Python FastAPI, restoring parity and achieving bit-for-bit identical scores between local and Vercel production (`IDRiD_018.jpg`: 44.1% / 40.1% / 14.9%).
