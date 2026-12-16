# EyeLens AI — Diabetic Retinopathy Detection & Severity Grading System

**Live Production Deployment:** https://eyelens-ai.vercel.app

**EyeLens AI** is a full-stack university semester research prototype that grades **diabetic retinopathy (DR) severity** from **color retinal fundus photographs** into five international clinical categories using a custom-trained **EfficientNetB0** convolutional neural network exported to **ONNX**.

> **Medical Disclaimer:** EyeLens AI is an **academic research prototype**, not a clinically validated medical device. It must **not** be used for medical diagnosis, screening, or treatment decisions. Model confidence scores are **not** the probability that a patient has a disease. Always consult a qualified eye-care professional.

---

## Supported Severity Categories (IDRiD Scale)

| Grade | Category |
|---|---|
| **0** | No Diabetic Retinopathy |
| **1** | Mild Non-Proliferative DR |
| **2** | Moderate Non-Proliferative DR |
| **3** | Severe Non-Proliferative DR |
| **4** | Proliferative DR |

---

## Key Features
- **Custom-Trained AI Model:** EfficientNetB0 transfer learning (ImageNet weights, two-stage fine-tuning) trained in Google Colab on the public, de-identified **IDRiD Disease Grading** dataset (516 images) and exported to ONNX (`max_abs_diff = 0.000009` vs Keras).
- **Multi-Service Vercel Architecture:** Next.js 16 public web service (`web`) securely communicating via Vercel Service Binding (`INFERENCE_SERVICE_URL`) + Bearer token with a private internal Python FastAPI ONNX backend (`ml/inference-api`).
- **Safety & Image Validation:** Server-side file-size cap (4 MB), JPEG/PNG magic-byte checks, corruption/resolution/RGB checks, retinal fundus heuristic validation (103/103 IDRiD pass rate; blocks ordinary eye photos, blank images, and non-fundus uploads), low-confidence **Inconclusive** handling (`< 55%`), and zero retention of uploaded image files.
- **Secure Auth & Database:** MongoDB Atlas (`eyelens`) with Mongoose, `bcryptjs` (12 rounds), signed `HttpOnly` JWT cookies (`jose`), Zod validation, login/registration rate limiting, per-user daily prediction limits, and strict owner-only CRUD access.
- **Full Clinical-Style Research Dashboard:** Real-time statistics, Recharts severity charts, searchable/filterable Scan History, individual analysis details, editable notes, user feedback, downloadable educational reports, and a verified **Model Performance** dashboard with exported Colab figures.

---

## Verified Model Evaluation (Held-Out IDRiD Official Test Set — 103 Images)

| Metric | Value (Colab Held-Out Test) |
|---|---|
| Test Accuracy | **62.14%** (64/103) |
| Quadratic Weighted Kappa (QWK) | **0.6658** |
| Macro ROC-AUC | **0.8095** |
| Weighted F1-Score | **60.06%** |
| Macro Precision / Recall / F1 | **50.93% / 47.83% / 47.89%** |

*Honest limitation:* IDRiD is small and imbalanced (Grade 1 has only 16 training / 5 test images, resulting in 0% Grade 1 recall). All metrics are reported transparently without fabrication.

---

## Technology Stack
- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Lucide Icons, Recharts
- **Backend & Database:** Next.js Route Handlers, MongoDB Atlas, Mongoose, Zod, `bcryptjs`, `jose`
- **Machine Learning & Inference:** Python, TensorFlow/Keras (Google Colab), EfficientNetB0, `tf2onnx`, FastAPI + `onnxruntime` (production), `onnxruntime-node` + `sharp` (local dev)
- **Deployment:** GitHub + Vercel Hobby Multi-Service (`vercel.json`)

---

## Run Locally
```bash
cp .env.example .env.local   # Add your private MONGODB_URI and AUTH_SECRET
npm install
npm run dev                  # http://localhost:3000
npm run lint                 # ESLint check
npx tsc --noEmit             # TypeScript check
npm run build                # Production build check
npm test                     # Automated unit & security test suite (9 tests)
```

---

## Evaluator Test Account (Live Site)
*(Before final submission, create a demo account on https://eyelens-ai.vercel.app, run 3–5 public IDRiD test images so Dashboard & History contain sample records, and fill in the demo credentials below for your instructor.)*

- **Live URL:** https://eyelens-ai.vercel.app/login
- **Demo Email:** `demo@eyelens.edu` *(replace with your created demo account)*
- **Demo Password:** `*(add your demo account password here before submission)*`

---

## Evaluation Visuals (Exported from Google Colab)
- Training & Validation Curves: `public/images/model-evaluation/training_curves.png`
- Confusion Matrix (103 IDRiD Test Images): `public/images/model-evaluation/confusion_matrix.png`
- One-vs-Rest ROC Curves: `public/images/model-evaluation/roc_curves.png`
- Dataset Distribution: `public/images/model-evaluation/dataset_distribution.png`
- Held-Out Test Sample Predictions: `public/images/model-evaluation/sample_predictions.png`

---

## Project Documentation
- [01-roadmap.md](docs/01-roadmap.md) — Project phases and AI specification
- [02-architecture.md](docs/02-architecture.md) — System architecture & folder structure
- [03-database-schema.md](docs/03-database-schema.md) — MongoDB Atlas collections & indexes
- [04-api-endpoints.md](docs/04-api-endpoints.md) — REST API specification
- [05-phase4-colab-training-guide.md](docs/05-phase4-colab-training-guide.md) — Google Colab training guide
- [06-phase6-verification-report.md](docs/06-phase6-verification-report.md) — Full 103-image IDRiD & E2E verification report
- [07-security-and-testing.md](docs/07-security-and-testing.md) — Security controls & automated tests
- [08-deployment-guide.md](docs/08-deployment-guide.md) — GitHub & Vercel deployment guide
- [09-academic-project-report.md](docs/09-academic-project-report.md) — Complete university semester project report
- [10-defense-presentation-guide.md](docs/10-defense-presentation-guide.md) — 12-slide defense deck, live demo script & examiner Q&A
- [11-user-stories-and-test-cases.md](docs/11-user-stories-and-test-cases.md) — User stories, formal `TC-01`–`TC-15` test-case table & user-testing template
- [12-ai-tool-usage-declaration.md](docs/12-ai-tool-usage-declaration.md) — AI-tool usage declaration & open-source credits
- [13-submission-checklist.md](docs/13-submission-checklist.md) — Final submission checklist (Appendix B)
