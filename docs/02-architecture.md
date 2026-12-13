# Architecture

```mermaid
flowchart LR
  U[User browser] -->|HTTPS| N[Next.js on Vercel]
  N --> UI[React + Tailwind UI]
  N --> API[Route handlers /api/*]
  API --> AUTH[Auth.js sessions]
  API --> DB[(MongoDB Atlas via Mongoose)]
  API --> INF{Inference}
  INF -->|Option A| ONNX[onnxruntime-node in route handler]
  INF -->|Option B| PY[Separate Python inference API]
  COLAB[Google Colab training] -->|ONNX export| ONNX
  COLAB -->|SavedModel / weights| PY
```

## Layers
- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Recharts, lucide icons.
- **Backend**: Next.js route handlers (Node runtime) with server-side validation (Zod, Phase 3+).
- **Database**: MongoDB Atlas + Mongoose (users, scans, feedback, usage).
- **Auth**: Auth.js (credentials, hashed passwords, secure cookies).
- **ML**: Python/TensorFlow-Keras in Colab; EfficientNetB0 trained on IDRiD; exported to ONNX.

## Inference decision (made in Phase 5)
- **Option A (preferred)**: `onnxruntime-node` inside a Next.js route handler. Caveat: Vercel serverless size (250 MB unzipped) and cold starts; EfficientNetB0 (~20 MB) is likely fine but must be tested.
- **Option B (fallback)**: Small FastAPI service hosted separately (e.g. Render/Hugging Face Spaces), called with an API key from the route handler.

## Prediction request flow
1. Authenticated user uploads an image (type/size validated server-side).
2. Daily limit checked per user.
3. Image preprocessed to the model spec; inference runs.
4. Result (softmax scores, predicted grade, low-confidence flag) stored in `scans`.
5. UI shows result with uncertainty warnings and disclaimer.

## Folder structure
```
eyelens-ai/
├─ docs/                  project documentation
├─ ml/                    Colab notebooks + exported model (large files git-ignored)
├─ public/                static assets
└─ src/
   ├─ app/                routes: pages, layouts, api/
   │  ├─ (auth)/          login, register (Phase 3)
   │  ├─ (dashboard)/     protected app pages (Phase 6)
   │  └─ api/             route handlers
   ├─ components/
   │  ├─ ui/              shadcn/ui primitives
   │  ├─ layout/          header, footer, sidebar
   │  ├─ landing/         landing sections
   │  └─ dashboard/       charts, tables, cards
   ├─ lib/                constants, db, auth, inference helpers
   ├─ models/             Mongoose models
   ├─ hooks/              React hooks
   └─ types/              shared TypeScript types
```
