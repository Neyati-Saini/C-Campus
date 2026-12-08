# C.Campus architecture

```text
React + Vite browser
  | HTTPS/JSON + HttpOnly session cookie
  v
Node.js + Express API ------------------ Socket.IO
  |             |           |                |
  |             |           +-- EJS admin report
  |             +-- optional Redis cache    +-- live message events
  |
  +-- MongoDB Atlas / Mongoose
  |     Users, Listings, Applications, Bookings, ExpenseGroups,
  |     SkillRequests, ProjectRequests, Messages, Notifications,
  |     Uploads, PasswordResets, Verifications, Settlements
  |
  +-- Multer local upload directory (replace with object storage for production)
  |
  +-- FastAPI AI microservice
        TF-IDF vectorizer + cosine similarity model artifact
        /ai/health, /ai/model-info, /ai/recommend
```

The browser does not use localStorage as the source of truth for listings, applications, bookings, expenses or notifications. The session is stored in an HttpOnly cookie; the UI only stores the current profile in React state. Theme preference is a non-sensitive UI preference.
