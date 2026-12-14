# Phase 8 — GitHub & Vercel Deployment Guide

This guide walks you step by step through publishing **EyeLens AI** to **GitHub** and deploying it live on **Vercel**.

---

## Step 1 — Push to GitHub safely
Your `.gitignore` already excludes `.env.local`, `node_modules/`, `.next/`, and `ml/model/*.onnx`/`*.keras`.

1. Go to https://github.com/new and create a new repository named **`eyelens-ai`** (do **not** initialize with a README — your project already has one).
2. In PowerShell inside `C:\Users\mypc\Desktop\EyeLens-AI\eyelens-ai`, run:
   ```powershell
   git remote add origin https://github.com/<your-username>/eyelens-ai.git
   git push -u origin main
   ```
3. Verify on GitHub that `.env.local` is **NOT** in the repository (only `.env.example` should be visible).

---

## Step 2 — Allow Vercel in MongoDB Atlas Network Access
Vercel serverless functions use dynamic IP addresses.
1. In **MongoDB Atlas**, open **Security → Network Access**.
2. Click **Add IP Address** → **Allow Access From Anywhere (`0.0.0.0/0`)** → **Confirm**.
   *(Your database remains protected by your strong database username/password and TLS encryption.)*

---

## Step 3 — Deploy to Vercel
1. Go to https://vercel.com/new and import your `eyelens-ai` GitHub repository.
2. Under **Environment Variables**, add the following (copy your real values from your local `.env.local` — never commit them):
   - `NEXT_PUBLIC_APP_URL` = `https://<your-project>.vercel.app`
   - `MONGODB_URI` = your MongoDB Atlas connection string (database `/eyelens`)
   - `AUTH_SECRET` = your strong random secret from `.env.local`
   - `DAILY_PREDICTION_LIMIT` = `10`
   - `MAX_UPLOAD_MB` = `8`
   - `INFERENCE_MODE` = `remote` *(recommended for Vercel)* or `onnx` *(see Step 4 below)*
3. Click **Deploy**.

---

## Step 4 — Hosting the ONNX Model in Production (Two Options)

Because `ml/model/eyelens_dr_efficientnetb0.onnx` (15.4 MB) is git-ignored by default and `onnxruntime-node`'s Linux binary is large for Vercel's 250 MB serverless limit, choose one of these options:

### Option A (Recommended for Vercel): Free Python FastAPI Inference Service (`ml/inference-api/`)
We included a ready-to-deploy FastAPI service in `ml/inference-api/` (`main.py`, `requirements.txt`, `Dockerfile`):
1. Create a free Docker Space on **Hugging Face Spaces** (or a free Web Service on **Render**).
2. Upload `ml/inference-api/main.py`, `requirements.txt`, `Dockerfile`, and your `eyelens_dr_efficientnetb0.onnx` file.
3. Set an environment variable `INFERENCE_API_KEY=<strong-random-key>` on that service.
4. In **Vercel → Project Settings → Environment Variables**, set:
   - `INFERENCE_MODE=remote`
   - `INFERENCE_API_URL=https://<your-space-or-render-url>/predict`
   - `INFERENCE_API_KEY=<same-strong-random-key>`
5. Redeploy Vercel — `/api/predict` will automatically route validated fundus images to your Python ONNX service!

### Option B: Direct In-Process ONNX on Vercel (if bundle size fits)
If you prefer in-process ONNX without a separate service:
1. Force-add the 15.4 MB model to Git (`git add -f ml/model/eyelens_dr_efficientnetb0.onnx`) and push.
2. Set `INFERENCE_MODE=onnx` in Vercel.
3. `next.config.ts` already includes `outputFileTracingIncludes` for `ml/model/**/*`. If Vercel reports a serverless function size > 250 MB due to `onnxruntime-node`, switch cleanly to **Option A**.

---

## Step 5 — Post-Deployment Smoke Checklist
After Vercel finishes deploying, visit your live URL and verify:
- [ ] `GET https://<your-app>.vercel.app/api/health` returns `database: "connected"` and `modelAvailable: true`.
- [ ] `/model-performance` shows your real EfficientNetB0 metrics and all 5 Colab graphs.
- [ ] Register a new account, log out, and log back in.
- [ ] Upload a public IDRiD test fundus image on `/analysis/new` and verify real prediction + Dashboard/History updates.
- [ ] Verify non-fundus images are rejected with HTTP 400.
