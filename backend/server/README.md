# C.Campus API server

Install dependencies with `npm install`, copy `.env.example` to `.env`, configure MongoDB and JWT secret, then run `npm run dev`.

- API: `http://localhost:5000/api`
- Health: `GET /api/health`
- Swagger UI: `http://localhost:5000/api/docs`
- OpenAPI JSON: `GET /api/openapi.json`
- EJS operations report: `http://localhost:5000/admin/report` (requires authenticated session and an email in `ADMIN_EMAILS`)

The API uses a signed JWT stored in an HttpOnly cookie. React Axios requests use `withCredentials`. The API can optionally use Redis via `REDIS_URL`; it continues without Redis if unavailable.

Node examples:

```bash
node examples/node-core-demo.js
node examples/http-server-demo.js
node examples/event-loop-demo.js
node examples/commonjs-demo.cjs
```

See the root README and `docs/SYLLABUS-MAPPING.md` for the complete setup and course mapping.
