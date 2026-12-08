# C.Campus — Student Community Platform

C.Campus is a React + Node/Express + MongoDB platform with a separate FastAPI recommendation service.

## Project layout

```text
C.Campus/
├── frontend/              # React + Vite UI
├── backend/
│   ├── server/             # Node.js + Express + MongoDB API
│   └── ai-service/         # FastAPI model-serving service
├── docs/                   # Architecture, syllabus mapping, testing
├── .env.example
└── README.md
```

## Requirements

- Node.js 20+ (Node 24 is also supported by the project dependencies)
- MongoDB Atlas or local MongoDB
- Python 3.10+
- SMTP credentials for real OTP email delivery
- Redis is optional and disabled by default

## 1. Configure the backend

```powershell
cd backend/server
npm install
Copy-Item .env.example .env
```

Edit `backend/server/.env`:

- `MONGODB_URI`: your MongoDB Atlas connection string
- `JWT_SECRET`: a random secret of at least 32 characters
- `CLIENT_ORIGIN=http://localhost:5173`
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`: your college-approved SMTP provider settings
- `ADMIN_EMAILS`: comma-separated verified `@chitkara.edu.in` admin email addresses
- Keep `REDIS_ENABLED=false` unless a Redis server is running.

Start the API:

```powershell
npm run dev
```

API health: http://localhost:5000/api/health
API documentation: http://localhost:5000/api/docs
Admin report: http://localhost:5000/admin/report (admin allowlist only)

## 2. Configure the frontend

Open a second terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal (normally http://localhost:5173).

## 3. Configure the AI recommendation service

Open a third terminal:

```powershell
cd backend/ai-service
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python training/train.py
uvicorn app.main:app --reload --port 8000
```

Set `AI_SERVICE_URL=http://127.0.0.1:8000` in `backend/server/.env`.

## MongoDB Atlas IP allowlist

For local development only, Atlas Network Access can temporarily use `0.0.0.0/0` so changing home IP addresses do not block the developer. This permits connections from any public IP, so use a strong database user password, never commit `.env`, and remove the broad rule before production. For production, use a hosting provider with a static outbound IP or a private network connection.

## Email OTP

The application sends real email only when valid SMTP settings are configured. Ask your college IT team whether students can use an approved SMTP relay or transactional email provider. Do not use personal or college credentials in source code. Without SMTP, development mode exposes the test OTP for local testing only; it does not send a real email.

## Redis

Redis is an optional cache. By default `REDIS_ENABLED=false`, so the Express API will not try connecting to `127.0.0.1:6379`. To enable it, start a Redis-compatible server and set `REDIS_ENABLED=true` and `REDIS_URL=redis://127.0.0.1:6379`. If the service is not running, leave it disabled; core MongoDB-backed features do not require Redis.

## File uploads

Multer stores accepted JPG, PNG, WEBP and PDF files in `backend/server/uploads`. The listing creation workflow stores attachment metadata and shows image previews or PDF links on listing cards and details. Configure `MAX_FILE_SIZE_MB` in the server environment as needed.

## Admin access

Add the verified admin's exact college email to `ADMIN_EMAILS` in `backend/server/.env`, restart the API, and log in with that account. The admin page and report endpoints are protected server-side; the frontend link alone does not grant access.

## Important security note

Never commit `.env`, database passwords, JWT secrets, SMTP passwords or API keys. `.env.example` contains placeholders only. Use HTTPS and a restricted database/network policy before public deployment.

## UI / product features in this revision

- Public landing page with a longer feature story, student use-cases, and dashboard-only Campus Dash and Memory Match games.
- Distinct `/login` and `/signup` routes with mode-specific headings and visual treatment.
- A single Profile & Settings destination (both `/profile` and `/settings` open the same screen).
- Persistent bookmarks at `/bookmarks`.
- Notification popup supports individual and bulk read actions, closes after an action, and shows live Socket.IO toast notifications.
- New Skill Exchange listings generate in-app notifications for other registered users and real-time socket events.
- Listing images and PDFs support multi-file Multer uploads and previews/attachments; profile photos support square crop, zoom and 90-degree rotation.
- User-owned listings can be edited/deleted; submitted applications show status and can be withdrawn while still pending/reviewing.
- Dashboard follows the supplied dark project-board reference with collapsible sidebar, live campus feed, personal listings, application tracker, calendar, activity insights and two playable mini-games.
- Calendar events can be created privately or shared with campus users.
- Chat includes conversation selection, image/PDF attachments, message read timestamps, typing indicators and Socket.IO presence events.
- Game scores are stored per user and game; Memory Match displays a campus leaderboard.


See `docs/EXPENSE-ADMIN-GUIDE.md` for Expense Split usage, group-leave rules and admin login steps. See `docs/TESTING-CHECKLIST.md` for the verification sequence.
