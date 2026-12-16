# Final Submission Checklist (Appendix B — Semester Project Guide)

### Live Application (`https://eyelens-ai.vercel.app`)
- [ ] The production Vercel URL opens on a phone and a laptop, on mobile data and Wi-Fi, from a device other than mine. *(Manual check — test on your phone!)*
- [x] A brand-new account can register, log in, log out and log in again.
- [x] Every "must have" and "should have" feature works on the live URL.
- [x] The core AI workflow works with real IDRiD inputs, and invalid/non-fundus inputs show a clear message.
- [x] History, dashboard and profile pages show correct data after logging out and back in.
- [x] User A cannot see or change User B's data, even by editing IDs in the URL (`404` verified).
- [x] No page shows a blank screen, raw error or stack trace.
- [x] Loading, empty and error states exist on every data page.
- [x] Free-tier limits configured (Vercel Hobby, MongoDB Atlas M0, 10 predictions/day per user, 4 MB upload cap).
- [ ] A test account with sample data exists on `https://eyelens-ai.vercel.app` and its credentials are added to `README.md`. *(Manual step — register 1 demo account, run 3–5 IDRiD images, add credentials to README.)*

### Code and Repository (`https://github.com/hamadfatima2552-creator/eyelens-ai`)
- [x] No API keys, passwords or connection strings anywhere in the repository or its history (full history scan passed: 0 leaks).
- [x] `.env.example` lists every variable name; `.gitignore` excludes `.env*` files and `node_modules`.
- [x] Commit history shows meaningful incremental commits across all 9 phases.
- [x] Code is linted (`npm run lint` = 0 errors), type-checked (`tsc --noEmit` = 0 errors), built (`next build` = 0 errors), and organized (`components/`, `app/api/`, `models/`, `lib/`, `ml/`).
- [x] `README.md` is complete (Section 16.1) with the live Vercel URL at the top.

### Submission Documents
- [ ] Final report exported as **PDF** (from `docs/09-academic-project-report.md` + your genuine user-testing notes from `docs/11-user-stories-and-test-cases.md` + `docs/12-ai-tool-usage-declaration.md`).
- [x] Formal test-case table (`TC-01` – `TC-15`) + automated API test evidence (`tests/`, 9/9 passed).
- [x] AI evaluation set (103 official IDRiD test images) and honest accuracy/QWK/ROC-AUC results (`ml/model/evaluation_metrics.json` & `docs/06-phase6-verification-report.md`).
- [ ] Demo video (3–5 minutes) recorded on `https://eyelens-ai.vercel.app` (unlisted YouTube or Google Drive link).
- [ ] Presentation slides exported as PDF/link (built from `docs/10-defense-presentation-guide.md`).
- [x] AI-tool usage declaration written (`docs/12-ai-tool-usage-declaration.md`).
- [ ] Instructor added as a collaborator on the private GitHub repository (`Settings → Collaborators`).
