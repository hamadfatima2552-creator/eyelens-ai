# Phase 7 — Security Hardening, Testing & Performance Summary

## 1. Security Controls Implemented

| Control | Implementation |
|---|---|
| HTTP Security Headers (`next.config.ts`) | `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`), `poweredByHeader: false` |
| Private API Cache Prevention | `Cache-Control: no-store, max-age=0` applied to all `/api/*` responses |
| Password Storage | `bcryptjs` with 12 salt rounds; `passwordHash` excluded by default (`select: false`) |
| Session Cookies | Signed HS256 JWT (`jose`) in `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookies |
| Input Validation | Zod schemas on all auth, profile, settings, scan, and feedback endpoints |
| Rate Limiting | Sliding-window login limit (5 failed attempts / 15 min per IP+email → `429`); registration limit (10 / hour per IP → `429`); per-user daily prediction quota (`DailyUsage` collection → `429`) |
| Access Control | Next.js 16 `proxy.ts` redirects unauthenticated users from personal pages; every API route verifies session cookie and enforces `userId` ownership (`401`/`404`) |
| Image Upload Safety | Server-side file size limit (8 MB → `413`), JPEG/PNG magic-byte verification, corruption/dimension check, RGB check, contrast check, and retinal fundus color/border heuristic; original image bytes are not persisted |
| Secret Hygiene | `.env.local` and `ml/model/*.onnx`/`*.keras` excluded via `.gitignore`; `.env.example` contains placeholders only |

## 2. Automated Test Suite

Run all automated tests locally with:
```bash
npm.cmd test
```

- `tests/unit.test.mjs`: verifies `.gitignore` secret/model rules, `.env.example` placeholder hygiene, `model_spec.json` integrity, `evaluation_metrics.json` 103-image consistency, and presence of all 5 exported Colab evaluation figures.
- `tests/api-security.test.mjs`: verifies live HTTP security headers, removal of `X-Powered-By`, `Cache-Control: no-store` on `/api/*`, `401` on unauthenticated private APIs, `307` redirects on protected pages, and `200` on public/educational routes.
