# EyeLens AI – Project Roadmap

**EyeLens AI** is an educational research prototype that grades **diabetic retinopathy (DR) severity** from **retinal fundus images** into 5 classes. It is *not* a clinically validated diagnostic tool.

## AI specification

| Item | Value |
|---|---|
| Task | 5-class image classification (DR severity) |
| Classes | 0 No DR · 1 Mild · 2 Moderate · 3 Severe · 4 Proliferative DR |
| Input | Retinal **fundus** photographs only |
| Model | EfficientNetB0 (transfer learning, TensorFlow/Keras) |
| Dataset | IDRiD (Indian Diabetic Retinopathy Image Dataset), disease grading subset – public, de-identified, CC BY 4.0 |
| Training | Google Colab (separate from the web app) |
| Export | ONNX (preferred) for Node.js inference |
| Preprocessing | To be supplied after training (input size, normalization, class order) |

Known limitations to document honestly: IDRiD is small (~516 images), so results must be reported with a held-out test set, per-class metrics and a confusion matrix; the model has not been externally validated. No accuracy figure is shown anywhere until it is measured.

## Phases

| # | Phase | Main deliverables | Status |
|---|---|---|---|
| 1 | Planning & setup | Next.js + TS + Tailwind + ESLint, folder structure, landing page, docs, `.env.example`, Git | **Done** |
| 2 | Landing page & UI components | shadcn/ui, polished landing, privacy & disclaimer pages, app layouts | **Done** |
| 3 | Auth & database | Signed HTTP-only cookie auth, bcryptjs, Zod, rate limiting, MongoDB Atlas (`eyelens`), protected routes, CRUD APIs | **Done** |
| 4 | Model training (Colab) | IDRiD prep, EfficientNetB0 training, evaluation, ONNX export (`ml/notebooks/EyeLens_DR_EfficientNetB0_IDRiD.ipynb`) | **Done** |
| 5 | Model integration | ONNX Runtime in Node, fundus validation, real predictions, real Model Performance page & graphs | **Done** |
| 6 | Prediction workflow & dashboard | Upload/preview, result UI, low-confidence handling, scan CRUD, detail view, search/filter, charts, report, feedback, daily limits | **Done** |
| 7 | Security, testing, performance | Security headers, registration/login rate limiting, `no-store` API cache policy, automated `npm test` suite | **Done** |
| 8 | Deployment | GitHub private repo + live Vercel Hobby multi-service deployment (`https://eyelens-ai.vercel.app`), verified live MongoDB + remote FastAPI ONNX inference | **Done** |
| 9 | Documentation & submission | Polished `README.md`, complete academic report (`docs/09-academic-project-report.md`), and 12-slide defense & demo guide (`docs/10-defense-presentation-guide.md`) | **Done** |

## Safety principles (apply to every phase)
- Never display simulated predictions, accuracy, or patient data.
- Confidence score ≠ probability of disease; always show uncertainty warnings.
- Handle low-confidence results as "inconclusive".
- Recommend professional assessment; show the medical disclaimer.
- Use only public, de-identified images for demos.
