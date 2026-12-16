# AI-Tool Usage Declaration & Credits

*(Aligned with Semester Project Guide Sections 16.5 and 19 — Academic Integrity)*

---

## 1. Declaration of AI Coding Tools Used
In accordance with the course Academic Integrity policy (Section 19), I declare that AI coding assistants (Antigravity / Claude / Gemini) were used as learning, mentoring, and development productivity aids during this semester project for:

- Scaffolding Next.js 16 App Router pages, TypeScript types, Tailwind CSS / shadcn/ui components, and REST API route handlers.
- Structuring the Google Colab training notebook (`ml/notebooks/EyeLens_DR_EfficientNetB0_IDRiD.ipynb`) for EfficientNetB0 transfer learning and ONNX export on the IDRiD dataset.
- Configuring Mongoose models, Zod validation schemas, `bcryptjs` + `jose` session authentication, HTTP security headers, and `vercel.json` multi-service deployment.
- Writing automated Node test scripts (`tests/`) and drafting technical documentation outlines.

### Student Ownership & Verification
- I personally downloaded and prepared the official **IDRiD Disease Grading** dataset, ran the full training and evaluation in Google Colab on GPU, exported the genuine `.onnx` model and metrics, set up and managed **MongoDB Atlas (`EyeLensCluster`)**, configured **GitHub** and **Vercel** environment variables privately, and tested the live application end-to-end.
- No predictions, accuracy figures, confusion matrices, or patient records were fabricated.
- I understand the architecture, code, database schema, security controls, and ML evaluation results, and can explain and modify the codebase during the viva.

---

## 2. Open-Source Libraries, Datasets & Licenses Credited

| Resource | Purpose | License / Attribution |
|---|---|---|
| **IDRiD (Indian Diabetic Retinopathy Image Dataset)** | Public de-identified retinal fundus dataset (516 images) | CC BY 4.0 — Porwal et al., IEEE DataPort |
| **TensorFlow / Keras & EfficientNetB0** | Pretrained CNN backbone & transfer learning | Apache 2.0 (Google / Tan & Le, 2019) |
| **tf2onnx & ONNX Runtime** | Cross-platform ONNX export & CPU inference | MIT |
| **Next.js, React, Tailwind CSS, shadcn/ui, Lucide, Recharts** | Full-stack web framework & UI components | MIT |
| **FastAPI, Pillow, NumPy** | Private internal Python inference service on Vercel | MIT / HPND / BSD |
| **Mongoose, bcryptjs, jose, Zod, sharp** | Database ODM, auth hashing/JWT, validation, image processing | MIT / Apache 2.0 |
