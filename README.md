# DevOps Lab – Student Project (Node.js + Jira/GitHub + CI/CD)

This repository is a **teaching template** for a 4-student DevOps mini-project.
It demonstrates a realistic workflow: **PLAN (Jira) → CODE (Git/VS Code) → BUILD/TEST (GitHub Actions) → REVIEW (PRs) → DEPLOY (optional)**.

> **What you get here**
> - Minimal **Express** API with auto-mounted routes
> - **Vitest + Supertest** for integration & unit tests
> - Coverage thresholds enforced in CI
> - **GitHub Actions** workflow for lint + tests + coverage artifact
> - Clear file layout for a team of 4

---

## Quickstart

The project has two folders: `backend/` (Express API) and `frontend/` (React app made with Vite).

Backend:

```bash
cd backend
npm ci              # Node.js >=20.19.0 (CI uses Node 20)
cp .env.example .env # then put your MongoDB Atlas URI in MONGO_URI
npm run seed         # optional: inserts the default categories
npm run dev          # http://localhost:3000
npm test -- --coverage
```

Frontend (in a second terminal, with the backend running):

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Vite forwards every `/api` call to `http://localhost:3000` (proxy in `frontend/vite.config.js`).

On start the terminal shows:

```
Connected to MongoDB: peopleram
API running at http://localhost:3000
```

---

## Database (Lab 7)

The API uses **MongoDB Atlas** through **Mongoose**. `src/db/mongo.js` opens the connection from `MONGO_URI` (in `.env`, never committed; see `.env.example`), and `src/index.js` only starts listening once the database is connected.

To inspect the cloud database:

```bash
mongosh "<your_full_connection_uri>"
```

```
show collections
db.Categories.find().pretty()
db.Categories.countDocuments()
```

Entities migrated to MongoDB follow the MVC layout: `src/models/<entity>.model.js` (Mongoose schema), `src/controllers/<entity>.controller.js` (logic), `src/routes/auto/<entity>.route.js` (endpoints only).

| Entity | Collection | Middleware / query helpers |
|---|---|---|
| Categories | `Categories` | `pre('validate')` trims `name` and stores a lower-case `name_key` (unique among active categories); `.active()`, `.byUsage(usage)` |

Open `coverage/index.html` for a visual coverage report (locally).

---

## Routes

### Base routes (Lab 4)

- `GET /` – basic JSON greeting
- `GET /health` – health check (200 OK)
- `GET /version` – returns `{ version }` from `package.json`
- `GET /info` – returns `{ name, version, node, uptime }`
- `GET /boom` – triggers a 500 error; the global error handler returns `{ error: true, message }`

### Example routes (Lab 5)

| Method | Route | Description |
|---|---|---|
| GET | `/api/doctors` | List doctors (200) |
| POST | `/api/doctors` | Add a doctor `{ name, specialty }` (201, 400 if a field is missing) |
| GET | `/api/patients` | List patients (200) |
| POST | `/api/patients` | Add a patient `{ name, age }` (201, 400 if a field is missing or invalid) |
| GET | `/api/appointments` | List appointments (200) |
| POST | `/api/appointments` | Add an appointment `{ doctor, patient, date }` (201, 400 if a field is missing) |
| GET | `/api/metrics` | System uptime, memory usage, status and hospital totals `{ doctors, patients, appointments }` (200) |

### PeopleRam CRUD (Lab 6)

Each entity exposes the five CRUD routes below. Categories are stored in MongoDB (Lab 7); the other entities are still kept in memory and reset when the server restarts.

| Action | Method | Route |
|---|---|---|
| List all | GET | `/api/<entity>` |
| Retrieve by ID | GET | `/api/<entity>/:id` |
| Create | POST | `/api/<entity>` |
| Update | PUT | `/api/<entity>/:id` |
| Delete | DELETE | `/api/<entity>/:id` |

| Entity | Route | Fields | Notes |
|---|---|---|---|
| Products | `/api/products` | `category_id`, `name`, `brand`, `description`, `sku`, `price`, `stock`, `low_stock_threshold`, `purchase_limit` | Filters `?category_id=&brand=&inStock=true`; computed `availability`; soft delete |
| Categories | `/api/categories` | `name` (unique, case-insensitive), `usage` (`desktop`, `laptop`, `gaming`), `description` | MongoDB `_id`; filter `?usage=`; 409 on duplicate name; soft delete |
| Orders | `/api/orders` | `status`, `deliveryMethod`, `items[]`, `total` | `status`: pending, processing, shipped, delivered, cancelled |
| Machine models | `/api/machine-models` | `brand`, `model`, `machine_type`, `ddr_generation`, `form_factor`, `slots`, `max_capacity_gb`, `max_speed_mhz` | Base for the RAM compatibility tool |

Status codes: `200` OK, `201` created, `204` deleted, `400` invalid body, `404` unknown id, `409` conflict.

Routes are **auto-mounted** from `src/routes/auto/*.route.js` so each student can add a file without touching `src/app.js` (fewer merge conflicts).

---

## Tests

- **Integration tests** (Supertest) target HTTP endpoints in `test/*.test.js`.
- **Unit tests** target internal logic in `test/unit/*.test.js`.
- **Database integration tests** in `test/integration/*.test.js` go through Express, the controller, the Mongoose model and a real MongoDB started in memory by `mongodb-memory-server`, so they run the same way locally and in CI without Atlas credentials.

Coverage thresholds are enforced by `vitest.config.js`: lines, functions and statements ≥80%, branches ≥70%, for every source file and for the aggregate. All `src/**/*.js` files are included, including the server entrypoint.

`npm run test:coverage` generates HTML, JSON, LCOV and console reports. Coverage below a threshold exits with a non-zero status and fails CI. Preventing merges with a failed check also requires a repository branch-protection rule configured by the owner.

See [TESTING.md](TESTING.md) for the Step 4 test matrix, boundary cases and reproduction commands.

---

## Branch & Commit Convention (Jira-friendly)

- Branch: `feature/<ISSUE-KEY>-<short-desc>` → e.g., `feature/DEVOPS-2-info-endpoint`
- Commit: `feat(<ISSUE-KEY>): <what>` → e.g., `feat(DEVOPS-2): implement /info endpoint`
- PR title: `<ISSUE-KEY> | <title>` → e.g., `DEVOPS-2 | Add /info endpoint`

If you install **GitHub for Jira**, issues will link automatically when the key appears in branch/commit/PR.

---

## CI (GitHub Actions)

A workflow is included at `.github/workflows/ci.yml` that runs on pushes and PRs to `main`:

- Backend (`backend/`): install deps, `npm run lint`, `npm test -- --coverage`, upload `coverage/` as an artifact
- Frontend (`frontend/`): install deps, `npm run lint`, `npm run build`

![CI](https://github.com/leochen260/LAB-4-Software-Ing-nieur/actions/workflows/ci.yml/badge.svg)

---

## Project layout

```
frontend/
  src/components/ # reusable React components (Header…)
  src/pages/      # one page per route (React Router)
  vite.config.js  # dev server + /api proxy
backend/          # Express API
  src/
    app.js          # Express app (auto-mount + global error handler)
    index.js        # server entry: connects to MongoDB, then listens
    db/             # MongoDB connection (mongo.js) and seed data
    models/         # Mongoose schemas and models
    controllers/    # business logic called by the routes
    routes/auto/    # students add *.route.js files here (endpoints only)
    utils/          # small testable helpers
  scripts/
    seed-categories.js  # npm run seed
  test/
    *.test.js              # HTTP tests
    integration/*.test.js  # API + MongoDB (in-memory server, no Atlas needed)
    unit/*.test.js         # pure unit tests
    helpers/, fixtures/    # test utilities
```

---

## Useful scripts

- `npm run dev` – start dev server with nodemon
- `npm test` – run all tests (Vitest)
- `npm test -- --coverage` – with coverage
- `npm run lint` – ESLint check
- `npm run seed` – insert the default categories into the database from `MONGO_URI`

Enjoy the lab!
