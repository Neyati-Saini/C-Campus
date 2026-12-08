# Back End Engineering (24CAI0303) — C.Campus coverage map

This map distinguishes implemented project evidence from topics intentionally excluded at the user's request. It is not a claim that every lecture topic has a separate teaching page.

| CLO / syllabus area | C.Campus implementation evidence | Status |
|---|---|---|
| CLO01 — backend engineering, client/server, HTTP, Node setup, NPM, core modules | React client communicates with Express REST API; Node ESM server; package scripts; `server/examples/http-server-demo.js`; `server/examples/node-core-demo.js` demonstrates path, OS, fs, Buffer, streams and EventEmitter | Implemented in app/examples |
| JavaScript foundations | React components use variables, functions, arrow functions, scope, arrays, objects, destructuring, template strings, map/filter, promises, async/await and Fetch/Axios-style API requests | Used throughout project; no separate Developer Lab |
| DOM, events and forms | React event handlers, controlled forms, validation and conditional rendering | Covered through React UI patterns; no standalone DOM lesson page |
| CLO02 — Node and Express | Express application, modular routers/controllers, request/response lifecycle, middleware, error handling, async controllers, REST endpoints, pagination/filter/search, Postman collection | Implemented |
| Native HTTP / URL / debugging / Nodemon | Native HTTP and URL demo; Nodemon dev script; Node syntax check script | Implemented in examples/config |
| CLO03 — MongoDB and security | MongoDB connection, Mongoose models/refs/indexes/populate, CRUD, bcrypt, JWT HttpOnly cookie, OTP, protected routes, ownership checks, rate limiting, Helmet, CORS | Implemented baseline; production review still required |
| CLO04 — advanced backend | Socket.IO authenticated messaging events; EJS admin report; Git-ready `.gitignore`; OpenAPI + Swagger UI; pagination/filtering; optional Redis cache | Implemented baseline |
| CLO05 — AI model serving | Separate FastAPI service; scikit-learn TF-IDF recommender; training script; saved joblib model; health/model-info/recommendation endpoints; Express-to-FastAPI integration | Implemented baseline |
| Docker and Kubernetes | Excluded at user's request | Not included |
| Monitoring and MLOps | Excluded at user's request | Not included |

## Lab evidence mapping

1. Environment: Vite/React and Node package scripts.
2. Arrays, objects, HOF and ES6: used in frontend data rendering and API response transformations.
3. DOM/events/forms/storage: React controlled forms and event handlers; no standalone DOM demo.
4. Async/Fetch/API: Axios service and async form submissions.
5–8. React components, JSX, props, state, conditional rendering, forms, effects and routing: `src/App.jsx`, `src/context/AuthContext.jsx`.
9. Node core modules: `server/examples/node-core-demo.js`.
10. Native HTTP server and query parameters: `server/examples/http-server-demo.js`.
11. Express routes, middleware, CRUD: `server/src/app.js` and route/controller files.
12. Validation, errors, Multer, JWT and bcrypt: server middleware/controllers.
13. MongoDB/Mongoose: `server/src/models` and `server/src/config/db.js`.
14. React–Express–MongoDB integration: `src/services/api.js` and backend API.
15. Complete MERN + AI application: complete repository and `ai-service`.

## Explicit exclusions

No `/developer-lab` route/page. No Docker, Kubernetes, monitoring stack or MLOps pipeline. Because these topics appear in the source syllabus, their exclusion means the repository cannot be described as demonstrating every single syllabus topic without exception. CLO05 is represented by FastAPI and model serving only.
