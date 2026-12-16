# EyeLens AI — Diabetic Retinopathy Detection & Severity Grading System

**Live Production Deployment:** https://eyelens-ai.vercel.app  
**Demo Video:** [EyeLens AI Demo Video (MP4)](docs/submission/EyeLens_AI_Demo_Video.mp4) | **Final Report:** [PDF](docs/submission/EyeLens_AI_Final_Project_Report.pdf) | **Slides:** [PDF](docs/submission/EyeLens_AI_Presentation_Slides.pdf)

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
Pre-populated with 4 real ONNX analyses of public, de-identified IDRiD test fundus images (demonstrating Grade 0, Grade 2, Grade 4, and Inconclusive handling):

- **Live URL:** https://eyelens-ai.vercel.app/login
- **Demo Email:** `evaluator@eyelens-demo.edu`
- **Demo Password:** `EyeLensDemo!2026`

---

## Application Screenshots (Live Production Site)

### Dashboard
![EyeLens AI Dashboard](public/images/screenshots/dashboard.png)

### Scan History
![EyeLens AI Scan History](public/images/screenshots/history.png)

### Model Performance
![EyeLens AI Model Performance](public/images/screenshots/model-performance.png)

### Landing Page
![EyeLens AI Landing Page](public/images/screenshots/landing.png)

---

## Evaluation Visuals (Exported from Google Colab)

### Training & Validation Curves
![Training and Validation Curves](public/images/model-evaluation/training_curves.png)

### Confusion Matrix (103 Held-Out IDRiD Test Images)
![Confusion Matrix](public/images/model-evaluation/confusion_matrix.png)

### One-vs-Rest ROC Curves
![One-vs-Rest ROC Curves](public/images/model-evaluation/roc_curves.png)

### Dataset Distribution
![IDRiD Dataset Distribution](public/images/model-evaluation/dataset_distribution.png)

### Held-Out Test Sample Predictions
![Held-Out Test Sample Predictions](public/images/model-evaluation/sample_predictions.png)

---
