# C.Campus verification checklist

Run the app with a test MongoDB database and two verified `@chitkara.edu.in` accounts. Do not use real student data in test fixtures.

## Automated checks completed in this workspace

- JavaScript server files: `node --check` syntax checks.
- React JSX: parsed with Babel's JSX parser.
- Python AI service: `compileall`.
- AI service: FastAPI TestClient verified `/ai/health`, `/ai/model-info` and `/ai/recommend` (200 responses with the trained sample artifact).
- JSON source files: parse checks on application JSON and OpenAPI.

## Integration checks to run with your own services/credentials

- [ ] MongoDB Atlas/local connection and indexes initialize successfully.
- [ ] Signup rejects non-`@chitkara.edu.in` addresses and weak passwords.
- [ ] Signup sends a six-digit OTP; wrong/expired OTP and sixth attempt are rejected.
- [ ] Correct OTP creates a verified account and HttpOnly session cookie.
- [ ] Login, `/auth/me`, logout and session expiry behave correctly.
- [ ] Forgot/reset password OTP and attempt limits work with SMTP configured.
- [ ] Student A creates, edits and deletes a listing; Student B sees the same listing.
- [ ] Student B applies to Student A's opportunity; duplicate and owner self-application are rejected; Student A updates status.
- [ ] Student B requests Student A's rental; Student A confirms/declines; duplicate booking is rejected.
- [ ] Student B requests Student A's skill/project; owner accepts/rejects; notifications are created.
- [ ] Expense group owner invites verified Student B; equal and custom splits validate; balances and settlements recalculate.
- [ ] Student A sends Student B a message; Student B receives a Socket.IO event.
- [ ] Notifications list, unread count and mark-read work.
- [ ] Multer single/multiple file upload, unsupported extension/MIME, oversized file, metadata and delete behavior work.
- [ ] Redis cache is used when configured and API remains functional without Redis.
- [ ] Swagger UI and EJS report authorization work.
- [ ] React frontend production build succeeds after `npm install` in an environment with registry access.

## Verification boundary

The original archive did not include a usable Linux Rollup optional binary, and package installation could not complete in this environment. Therefore the full Vite production build and Node/MongoDB integration suite were not verified here. Do not label the project production-ready until the integration checklist is run with configured MongoDB, SMTP and optional Redis.


## Expense Split and Admin verification
- [ ] Create an expense group as Student A.
- [ ] Invite Student B with their registered college email.
- [ ] Add a ₹1,000 expense shared equally by both; verify each share is ₹500.
- [ ] Add a custom split (₹700 and ₹300); verify saving is blocked unless shares total ₹1,000.
- [ ] Confirm Who owes whom and Member balances update after adding an expense.
- [ ] Record a settlement and confirm balances recalculate.
- [ ] Attempt to leave while a balance is outstanding; expect HTTP 409 and a clear message.
- [ ] Settle the balance and leave; confirm group history remains for other members.
- [ ] Have the final member leave after settlement; confirm the empty group and settlement records are deleted.
- [ ] Confirm a non-allowlisted user cannot access `/admin` API.
- [ ] Add a verified account email to `ADMIN_EMAILS`, restart backend, log in through `/login`, and confirm redirect to `/admin`.
- [ ] Confirm non-admin users land on `/dashboard`.


# End-to-end manual acceptance run (two student accounts + one admin)

## A. Start and configure services
1. Copy `backend/server/.env.example` to `backend/server/.env`; set `MONGODB_URI`, a long random `JWT_SECRET`, `CLIENT_ORIGIN=http://localhost:5173`, `AI_SERVICE_URL=http://127.0.0.1:8000`, and `REDIS_ENABLED=false`. Keep real credentials private.
2. Start MongoDB Atlas/local MongoDB and confirm Atlas Network Access allows the developer's current public IP (or a temporary development-only rule).
3. In `backend/server`, run `npm install` then `npm run dev`; check `http://localhost:5000/api/health` returns `status: ok`.
4. In `frontend`, run `npm install` then `npm run dev`; open the Vite URL.
5. In `backend/ai-service`, create/activate `.venv`, install `requirements.txt`, train with `python training/train.py`, then run Uvicorn on port 8000. Confirm `/health` and `/ai/health` according to the service README.
6. For real OTP email, configure an approved SMTP provider in backend `.env`; without SMTP, development mode exposes a test OTP and does not deliver a real email.

## B. Account creation and login
1. Open `/signup`; confirm it is the registration form and includes full name, department, year, optional phone, college email, password and confirmation.
2. Try a non-`@chitkara.edu.in` address; it must be rejected. Try a weak password and mismatched confirmation; both must be rejected.
3. Register Student A and verify the six-digit OTP. Confirm the account enters the dashboard.
4. Repeat for Student B in a separate browser/incognito session.
5. Log out and use `/login`; confirm only email/password are requested. Use Forgot password and test the reset OTP if SMTP/dev OTP is configured.
6. Confirm `/login` links to `/signup` and `/signup` links back to `/login`.

## C. Listings, files and applications
1. As Student A, create an opportunity with type, description and (if applicable) attachments. Confirm image previews and PDF attachment links appear in the listing detail.
2. Create a marketplace listing and a rental listing with a rupee price; confirm `₹` is visible.
3. Create a skill offer and a project listing.
4. Open your own listing from the dashboard; confirm Edit/Delete controls are available. Edit it, save, refresh, and confirm the change persists. Delete a disposable test listing and confirm it disappears.
5. As Student A, try applying/booking on your own listing; the app should block the action.
6. As Student B, apply to Student A's opportunity. As Student A, open Activity and accept/reject the received application. As Student B, verify status appears and withdraw while it is still in an eligible pending/reviewing state.
7. As Student B, request a skill exchange/project collaboration. Verify it appears under sent requests for B and received requests for A; accept/reject as A.
8. Test bookmark add/remove as Student B and confirm saved items appear on `/bookmarks` after refresh.

## D. Expense Split
1. As Student A, create a group and invite Student B. Confirm B appears in members.
2. Add a ₹1,000 expense shared equally by both; verify the equal preview and resulting balance are ₹500 each.
3. Add a custom split of ₹700/₹300. Confirm Add expense is disabled until shares total exactly ₹1,000.
4. Confirm **Who owes whom?** and **Member balances** show the resulting direction and amount.
5. Record a payment only after making the real transfer outside the app; verify the balances recalculate.
6. Attempt to leave with an outstanding balance; expect a clear HTTP 409 response. Settle to zero and leave; confirm remaining members retain group history.
7. Have the final member leave only after their balance is zero; confirm the empty group and its settlement records are deleted.

## E. Calendar, chat and notifications
1. Select a calendar date; create an event with title, description, time and location. Refresh and confirm it persists. Edit and delete an event you own.
2. Create a campus-visible event and confirm another student can see it; private events should remain private.
3. As Student A and B, open Messages in two browsers, exchange text messages, send an image/PDF, verify timestamps/read state and test typing/online presence.
4. Trigger a notification (for example, B applies to A's opportunity). Confirm the bell dot appears. Open it, mark one read, then Mark all read; the popover must close and the dot/count clear.

## F. Games, AI and profile
1. Play Campus Dash; verify controls, score and best score. Play Memory Match; verify a card briefly reveals, turns back, and matched pairs remain visible.
2. Confirm leaderboard entries load from the API. Scores are casual client-submitted scores, not cheat-proof competitive rankings.
3. Open AI Match with the FastAPI service running; confirm relevant recommendations display and zero-similarity results are hidden. If FastAPI is offline, verify a clear error/empty state rather than fake matches.
4. Update profile fields and profile photo; test crop, zoom and rotate before saving. Confirm profile and settings routes resolve to the combined page.

## G. Admin
1. Create/verify a normal account for the intended admin email first. Add the exact address to `ADMIN_EMAILS` in backend `.env` and restart Express.
2. Sign in through the ordinary `/login` page using that account's email/password; it should route to `/admin`.
3. Sign in as a non-admin and manually visit `/admin`; admin API data must be denied by the backend.

## H. Regression/security checks
- [ ] Upload a file with an unsupported extension/type and an oversized file; expect rejection.
- [ ] Try editing/deleting another user's listing; expect denial.
- [ ] Try applying to own listing via UI and API; expect denial.
- [ ] Try using a private event/listing resource as another account; ensure authorization rules are respected.
- [ ] Verify Redis disabled mode starts without repeated Redis connection errors.
- [ ] Restart backend and confirm MongoDB-backed data persists.
- [ ] Check browser console and backend terminal for unhandled errors.
