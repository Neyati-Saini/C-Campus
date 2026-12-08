# C.Campus upgrade notes

## Changes in this revision

- Split the root project into `frontend/` and `backend/` directories.
- Added persistent MongoDB-backed bookmarks (`Bookmark` model and `/api/bookmarks` endpoints).
- Added mark-all-read notifications and popup actions that mark notifications as read; the header dot refreshes from the unread count.
- Added real-time `notification:new` delivery for newly published Skill Exchange listings.
- Persisted uploaded file metadata onto listings and rendered image previews / PDF attachment links in listing cards and detail pages.
- Added profile image upload using Multer and avatar URL persistence.
- Added an admin JSON stats endpoint and an admin portal screen; access remains enforced by `ADMIN_EMAILS`.
- Combined Profile and Settings routes into one profile/preferences screen.
- Expanded the public landing page and added a no-login campus quiz mini-game.
- Added optional Redis behavior: disabled by default, no infinite reconnect loop, and a single warning if explicitly enabled but unavailable.
- Added Axios to the backend dependencies because `src/services/aiClient.js` imports it.

## Reference-inspired UI

The landing experience uses the reference website's strong hero, section hierarchy, interactive cards, statistics and small motion cues as inspiration. C.Campus retains its own student-community identity and purple/night visual language; it does not reproduce the reference site.

## Remaining environment-dependent checks

A full live end-to-end test requires the user's own MongoDB Atlas URI, SMTP relay credentials, and (if desired) a running Redis server. Admin access also requires an exact email allowlist entry. These are intentionally not included in the ZIP.
