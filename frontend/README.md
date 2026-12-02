# Frontend (React + Vite)

```bash
npm install
npm run dev     # http://localhost:5173
```

The backend must run on http://localhost:3000 (`cd ../backend && npm start`). Vite forwards every `/api` call to it (see `vite.config.js`).

| Path | Page |
|---|---|
| `/` | Home: message from `GET /api` |
| `/categories` | Categories list |
| `/categories/new` | Form to create a category |
| `/doctors` | Doctors list |
