# C.Campus implementation status — revision 2

## Implemented in this revision
- Primary dashboard layout rebuilt around the latest supplied project-board screenshot; user-owned content replaces the old fabricated project-board placeholder.
- Sidebar collapse state persisted in localStorage; Admin Portal removed from the ordinary sidebar and profile quick links. Server-side admin email allowlist remains the authority for `/admin`.
- Landing quiz removed. Dashboard contains Campus Dash and Memory Match. Best/played scores are stored in MongoDB; Memory Match shows a top-three leaderboard.
- Profile and settings routes continue to resolve to the same profile/preferences screen. Profile picture editor previews, crops to a square, zooms and rotates before uploading.
- User-owned listings have edit/delete controls. Application status is displayed and pending/reviewing applications can be withdrawn.
- Listing creation accepts multiple image/PDF files; listing cards/details show image previews and PDF attachments.
- Calendar events can be created private or campus-visible; event deletion is owner-checked.
- Chat supports direct conversations, images/PDF attachments, read timestamps, typing events and online presence events.
- Skill listing creation emits live notification events; notification popover closes after marking a notification read and a toast is shown for new events.
- AI recommendations with zero similarity are filtered out.
- Redis remains opt-in and is disabled by default; reconnect retry is disabled.

## Existing behavior retained
- React/Vite frontend, Node/Express API, MongoDB/Mongoose, Multer file handling, FastAPI TF-IDF recommendation microservice, email OTP integration, Swagger/OpenAPI, EJS report and optional Redis cache.

## Verification performed in this environment
- `node --check` on every backend JavaScript source file.
- TypeScript compiler JSX transpile parser check on `frontend/src/App.jsx`.
- Python bytecode compilation of the FastAPI service.
- ZIP archive integrity check.

## Not verified here
- Full Vite dependency installation and production build: npm dependency installation timed out in the isolated environment.
- Live MongoDB Atlas, SMTP delivery, Socket.IO across two separate real browser accounts, and local Redis connectivity: require the user's own configured services.
- Game score endpoints are casual leaderboard endpoints; do not treat client-submitted scores as cheat-proof competition results.

## Configuration notes
- Add a strong `JWT_SECRET`, MongoDB Atlas URI, SMTP credentials and comma-separated admin email allowlist to `backend/server/.env`.
- Keep `REDIS_ENABLED=false` until a local/remote Redis-compatible service is available.
- Do not commit `.env`, credentials, or uploaded private files.

- Expense Split UI simplified into a guided group → invite → expense → equal/custom split → settlement flow, with live custom-share remainder and explicit debt direction.
- Added a server-validated group leave endpoint: members cannot leave with a non-zero net balance; remaining members retain group history; final-member departure deletes the now-empty group and its settlement records.
- Signup page now links back to the separate login route; login links to signup. Admin allowlist status is included in the safe session response and allowlisted accounts route to `/admin` after login/verification.
- Added `docs/EXPENSE-ADMIN-GUIDE.md` and expanded the end-to-end manual acceptance test plan.
