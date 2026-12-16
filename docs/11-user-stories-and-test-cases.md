# User Stories, Acceptance Criteria & Formal Test-Case Table

*(Aligned with Semester Project Guide Sections 9.1 and 14)*

---

## 1. User Stories & Acceptance Criteria (Section 9.1)

### US-01 — Retinal Fundus Grading
> As a healthcare student / diabetes researcher, I want to upload a de-identified retinal fundus photograph so that I can see an AI-estimated diabetic retinopathy severity grade (0–4) with confidence scores and educational context.

**Acceptance criteria:**
- Accepts genuine JPG, JPEG, or PNG files up to 4 MB; rejects non-images, corrupt files, oversized files, and ordinary non-fundus photographs with a clear message.
- Requires confirmation that the image is public or de-identified before analysis.
- Displays a clear loading indicator while running server-side inference.
- Shows predicted grade (0–4), all five class confidence scores, model version, timestamp, educational reference text, and medical disclaimer.
- Flags predictions with top confidence `< 55%` as **Inconclusive** with an uncertainty warning.
- Saves the analysis record to MongoDB Atlas without retaining the raw uploaded image bytes.

### US-02 — Secure Account & Session Management
> As a user, I want to register, log in, stay signed in across refreshes, and log out securely so that my scan history remains private.

**Acceptance criteria:**
- Rejects invalid emails, weak passwords, and duplicate emails with clear error messages (`400` / `409`).
- Hashes passwords with `bcryptjs` (12 rounds) and stores sessions in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies.
- Redirects unauthenticated users away from protected routes (`/dashboard`, `/analysis/new`, `/history`, `/profile`, `/settings`).
- Enforces login attempt rate limiting (`429`) and registration rate limiting (`429`).

### US-03 — Scan History, Detail View, Notes, Feedback & Deletion
> As a user, I want to search, filter, annotate, give feedback on, export reports for, and delete my own past analyses without anyone else seeing them.

**Acceptance criteria:**
- Search by title/notes and filter by DR grade (0–4) or status (`pending`, `classified`, `inconclusive`).
- View individual record details (`/history/[id]`), edit title/notes, submit Helpful / Needs Improvement feedback, download a text educational report, and delete records.
- Attempting to view, edit, or delete another user's record ID returns `404 Not Found`.

### US-04 — Dashboard Insights & Usage Quotas
> As a user, I want a dashboard showing my real scan counts, severity distribution chart, and daily prediction allowance.

**Acceptance criteria:**
- New accounts show real `0` counts and clean empty states (no fabricated records).
- Dashboard counts and Recharts severity bar chart update immediately after creating or deleting analyses.
- Enforces a per-user daily prediction limit (10/day UTC → `429` when exhausted).

### US-05 — Honest Model Transparency
> As an evaluator or researcher, I want to view genuine evaluation metrics and graphs from the held-out IDRiD test set so that I understand the model's strengths and limitations.

**Acceptance criteria:**
- `/model-performance` loads real values from `evaluation_metrics.json` (accuracy, precision, recall, F1, sensitivity, specificity, ROC-AUC, QWK, confusion matrix) and displays all 5 exported Colab graphs.
- Clearly states that the system is an academic prototype, not a clinically validated diagnostic tool.

---

## 2. Formal Functional, API & Security Test-Case Table (Section 14)

| ID | Test Case | Steps | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-01 | Register with valid data | Open `/register`, enter valid name, email, strong password + confirm, submit | `201`, account created in `eyelens`, `HttpOnly` cookie set, redirected to `/dashboard` | As expected (verified locally & on Vercel) | **Pass** |
| TC-02 | Register with existing email | Submit `/register` with an already registered email | `409`, clear error "An account with this email already exists." | As expected | **Pass** |
| TC-03 | Register with weak password | Submit `/register` with password `weak` | `400`, Zod validation message listing password requirements | As expected | **Pass** |
| TC-04 | Login with wrong password & rate limit | Submit wrong password 6 times to `/api/auth/login` | Attempts 1–5 return `401`; 6th returns `429 Too Many Requests` with `Retry-After` | As expected | **Pass** |
| TC-05 | Login, refresh & logout | Log in on `/login`, refresh `/dashboard`, click Log out, visit `/dashboard` | Session persists on refresh; after logout cookie clears (`Max-Age=0`) and `/dashboard` redirects (`307`) to `/login` | As expected | **Pass** |
| TC-06 | Protected API unauthorized access | Call `GET /api/profile`, `/api/stats`, `/api/scans`, `/api/usage`, `POST /api/predict` without cookie | All return `401 Unauthorized` | As expected | **Pass** |
| TC-07 | Upload non-image / fake file | Upload text file renamed `.jpg` on `/analysis/new` | `400`, rejected by magic-byte check before inference | As expected | **Pass** |
| TC-08 | Upload corrupted JPEG | Upload truncated/corrupted JPEG header | `400`, rejected cleanly without crashing | As expected | **Pass** |
| TC-09 | Upload oversized image (> 4 MB) | Upload file larger than 4 MB | `413 Payload Too Large`, clear size-limit error | As expected | **Pass** |
| TC-10 | Upload ordinary eye photo / unrelated image | Upload simulated external eye photo, blank white image, or blue sky photo | `400`, rejected by `validateFundusImage` heuristic | As expected | **Pass** |
| TC-11 | Real AI inference on official IDRiD images (Grades 0–4) | Upload official IDRiD test images including `IDRiD_029.jpg` (G0) and `IDRiD_018.jpg` (G3) on live Vercel URL | `200`, real ONNX scores matching local TF-parity inference (`IDRiD_018.jpg`: G2 44.1% / G3 40.1% → `inconclusive`), saved to MongoDB | As expected (exact match local vs Vercel) | **Pass** |
| TC-12 | Cross-user authorization isolation | Log in as User B, request `GET` and `DELETE /api/scans/<UserA_scanId>` | `404 Not Found` on both; User A's record untouched | As expected | **Pass** |
| TC-13 | Scan CRUD, notes, feedback & report | Edit title/notes (`PATCH`), submit feedback (`POST`), download report, delete scan (`DELETE`) | All succeed (`200`/`201`); Dashboard stats decrement cleanly after deletion | As expected | **Pass** |
| TC-14 | Profile & Settings persistence | Update display name and notification preferences (`PATCH /api/profile`), reload page | Changes persist in MongoDB Atlas | As expected | **Pass** |
| TC-15 | HTTP security headers & automated suite | Run `npm test` (`tests/unit.test.mjs` + `tests/api-security.test.mjs`) | All 9 automated checks pass (CSP, `X-Frame-Options: DENY`, `nosniff`, `no-store`, no secrets in Git) | 9/9 passed | **Pass** |

---

## 3. Manual User Testing Notes (Complete with 5 Real Users — Section 14)
*(Per Section 19 Academic Integrity, conduct genuine silent observation sessions with 5 real users on https://eyelens-ai.vercel.app and fill in their real feedback below before exporting your final PDF report.)*

| User # | Device / Browser | Task Completed | Confusion / Observations | Change Made (if any) |
|---|---|---|---|---|
| User 1 | *(e.g., Android Chrome)* | | | |
| User 2 | *(e.g., Laptop Edge)* | | | |
| User 3 | | | | |
| User 4 | | | | |
| User 5 | | | | |

---

## 4. Device & Browser Testing Matrix (Section 14)

| Environment | Tested? | Notes / Screenshots |
|---|---|---|
| Desktop — Chrome (Wi-Fi) | `[ ]` | |
| Desktop — Edge / Firefox | `[ ]` | |
| Mobile (~360 px width) — Mobile Data | `[ ]` | |
| Slow 3G Throttling (Chrome DevTools) | `[ ]` | |
