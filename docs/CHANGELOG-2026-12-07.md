# C.Campus corrective revision — 7 December 2026

## Implemented in this revision

- Notification mark-all-read now closes the notification popover in a `finally` path and updates the unread state optimistically before reloading.
- Listing detail pages now expose owner-only edit/delete controls; server ownership checks remain authoritative.
- A listing owner is shown a clear warning instead of an apply/book/request action for their own post. Express already rejects self-applications, self-bookings and self-skill requests.
- Activity now shows applications sent by the signed-in student, supports withdrawal while status is `submitted` or `reviewing`, and displays both sent and received skill/project requests.
- Opportunity creation/edit labels the category field as `Opportunity type` and offers common opportunity types.
- Marketplace and rental prices display the rupee symbol; listing-card category, price and descriptive text have stronger contrast in light mode.
- Expense split no longer requires raw JSON/member IDs. Members are selected with checkboxes; custom amounts are entered by name; custom amounts are checked against the total. Net balances explain who should receive/owes, and a settlement guide derives who pays whom.
- Calendar date selection pre-fills a 9 AM event time; event forms include descriptions and edits use a proper form rather than `window.prompt`.
- Signup asks for department, year and optional phone; department/year/phone are persisted through email verification and included in the user's profile data.
- Campus Dash now has keyboard controls and clearer instructions/visual lane styling. Memory Match keeps unmatched cards visible longer before turning them back.
- AI match UI defensively filters zero-score recommendations.
- Added a PowerShell setup helper for the FastAPI virtual environment and model training.

## FastAPI installation

From `backend/ai-service` on Windows:

```powershell
.\setup.ps1
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Or install manually:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python training/train.py
uvicorn app.main:app --reload --port 8000
```

If activation is blocked by PowerShell policy, call `.venv\Scripts\python.exe` directly for pip and uvicorn.

## Known issues / verification boundaries

- Full Vite production build and browser-based visual regression were not run in this environment because frontend dependencies are not installed and package installation is unavailable here.
- Live MongoDB Atlas, SMTP delivery, Socket.IO across two signed-in browsers, and Redis-on mode require the user's local credentials/services and must be tested locally.
- Signup now requires department and year; older frontend copies must be updated together with the backend because the API validates these fields.
- Expense settlement guidance is derived from current net balances. Recording a settlement still uses the existing backend settlement endpoint; test with at least two accounts before relying on it for real payments.
- Game leaderboard persistence requires authentication and a working MongoDB connection. Local Campus Dash best score remains browser-local.

## Follow-up: Expense Split and admin sign-in
- Replaced the raw custom split experience with a guided expense form, equal-share preview, per-member custom inputs, and a live remaining-total indicator.
- Added explicit debt direction and member balance labels; clarified that Record payment records an external payment and does not transfer money.
- Added `DELETE /api/expenses/:id/leave`: leaving is blocked while the user's net group balance is non-zero; remaining members retain the group's history; the final member leaving deletes the empty group and associated settlements.
- Signup and login pages link to each other while remaining separate routes. Allowlisted admins are identified in the session response and redirected to `/admin` after login or email verification.
- Added `docs/EXPENSE-ADMIN-GUIDE.md` and an expanded two-student/admin end-to-end test runbook.
