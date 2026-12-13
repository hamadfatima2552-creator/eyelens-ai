# Proposed API Endpoints (none implemented in Phase 1)

All endpoints return JSON, validate input server-side, and (except auth) require a session.

| Method | Path | Purpose | Phase |
|---|---|---|---|
| POST | `/api/auth/register` | Create account | 3 |
| * | `/api/auth/[...nextauth]` | Auth.js login/logout/session | 3 |
| GET | `/api/profile` | Current user profile | 3 |
| PATCH | `/api/profile` | Update name/settings | 3 |
| POST | `/api/predict` | Upload fundus image → run model → save scan (enforces daily limit) | 5–6 |
| GET | `/api/scans` | List own scans; query: `q`, `grade`, `status`, `from`, `to`, `page`, `limit` | 6 |
| GET | `/api/scans/:id` | Scan detail | 6 |
| PATCH | `/api/scans/:id` | Edit title/notes | 6 |
| DELETE | `/api/scans/:id` | Delete scan | 6 |
| GET | `/api/scans/:id/report` | Downloadable educational report (PDF) | 6 |
| POST | `/api/scans/:id/feedback` | Submit feedback on a result | 6 |
| GET | `/api/stats` | Dashboard statistics for charts | 6 |
| GET | `/api/usage` | Remaining predictions today | 6 |
| GET | `/api/health` | Health check (and model-loaded status) | 5 |

## `POST /api/predict` (sketch)
Request: `multipart/form-data` with `image` (JPEG/PNG, ≤ `MAX_UPLOAD_MB`).

Success `200`:
```json
{
  "scanId": "...",
  "status": "classified | inconclusive",
  "predictedGrade": 2,
  "scores": [0.0, 0.0, 0.0, 0.0, 0.0],
  "topConfidence": 0.0,
  "disclaimer": "Educational prototype; not a diagnosis."
}
```
(Values above are placeholders showing the shape only.)

Errors: `400` invalid file · `401` unauthenticated · `413` too large · `429` daily limit reached · `500` inference failure (friendly message, no stack traces).

Security: ownership checks on every `:id` route, Zod validation, file signature (magic-byte) checks, rate limiting, no secrets in responses.
