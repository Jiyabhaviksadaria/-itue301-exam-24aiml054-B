# MediSlot

MediSlot is a clinic appointment booking application built for the ITUE301 Advanced Web Development Frameworks examination. Patients can register, sign in, find an available specialist, book an in-person or video visit, review appointments, and cancel eligible bookings. A doctor-role workspace is included.

> **Audit state:** The frontend production build has been run successfully. Database-backed integration scenarios and browser Network measurements remain unverified because no usable backend MongoDB configuration is present in this checkout. Tables below distinguish measured build output from measurements that still need to be collected.

## Features

- Patient registration and login with bcrypt password hashing and one-hour JWT authentication.
- Doctor directory with availability, specialization and consultation fee.
- Appointment booking with the server calculating fees and checking slot conflicts.
- Patient appointment history, status and visit-type filters, and cancellation.
- Doctor-only workspace with lazy-loaded page module.
- 60-second process-local doctor cache and asynchronous appointment reminder event.

## Technology stack

| Area | Technology |
| --- | --- |
| Frontend | React, Vite, React Router DOM, Context API, Fetch API, CSS, lucide-react |
| Backend | Node.js, Express, Mongoose, MongoDB |
| Authentication | bcryptjs, JSON Web Token |
| Cache and event processing | node-cache, Node.js EventEmitter |

## Folder structure

```text
frontend/
  src/components/       NavBar, AppointmentCard, ProtectedRoute
  src/context/          AuthContext
  src/pages/            Login, booking, appointments, doctor workspace
  src/services/         Fetch API helper
backend/
  config/               MongoDB connection
  controllers/          Auth, doctor and appointment handlers
  events/               Shared appointment EventEmitter
  listeners/            Asynchronous reminder listener
  middleware/           Logger, auth, role, validation and errors
  models/               User, Doctor, Appointment
  routes/               Versioned API routes
  seed/                 Doctor and doctor-account seed command
  utils/                Shared in-memory cache
```

## Installation and configuration

Use Node.js 20.19+ or 22.12+ for the current Vite toolchain. Install frontend dependencies and configure its API URL:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Set `VITE_API_URL=http://localhost:5000/api/v1` in `frontend/.env` if it differs from the local default.

Configure the backend separately:

```powershell
cd ..\backend
npm install
Copy-Item .env.example .env
```

Set these values in `backend/.env` (keep real values out of source control):

```dotenv
MONGO_URI=<your MongoDB connection URI>
JWT_SECRET=<a long random secret>
PORT=5000
SEED_DOCTOR_EMAIL=<doctor login email>
SEED_DOCTOR_PASSWORD=<doctor login password>
```

The checked-in `backend/.env.example` is a template, not a tested database credential. Do not paste real credentials into this README.

## Starting the application

Start the backend in one terminal:

```powershell
cd backend
npm start
```

For backend development with automatic restart, use `npm run dev` instead.

Start the frontend in another terminal:

```powershell
cd frontend
npm run dev
```

Vite prints the local frontend URL after startup (normally `http://localhost:5173`).

## Seed data and test accounts

After configuring `MONGO_URI`, `SEED_DOCTOR_EMAIL` and `SEED_DOCTOR_PASSWORD` in `backend/.env`, run:

```powershell
cd backend
npm run seed
```

The seed script creates three doctor profiles (including one unavailable profile) and a doctor-role login. It reads the login credentials from the environment and hashes the password with bcryptjs. **No account credentials were generated or verified during this audit**, because no backend `.env` or usable MongoDB connection was available. Use the exact email and password you set in the local `.env`; do not expect a built-in demo password. Patient test accounts should be registered through the application/API.

## API endpoints

All routes use the `/api/v1` prefix.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register a patient |
| POST | `/auth/login` | Public | Authenticate patient or doctor |
| GET | `/doctors` | Public | List doctor profiles |
| PATCH | `/doctors/:id` | Doctor | Change own availability |
| POST | `/appointments` | Patient | Book an appointment |
| GET | `/appointments/my` | Patient | List the signed-in patient's appointments |
| PATCH | `/appointments/:id/cancel` | Patient | Cancel an owned booked appointment |
| PATCH | `/appointments/:id/status` | Doctor | Advance appointment status |

Protected routes use `Authorization: Bearer <JWT>`. Appointment statuses advance in order: `booked` → `checked-in` → `in-consultation` → `completed`.

## Richardson Maturity Model

The API uses HTTP resources and methods (Level 2): URLs identify auth, doctors, and appointments; HTTP methods express actions; and status codes such as `201`, `400`, `401`, `403`, and `409` communicate outcomes. It does not currently provide hypermedia controls that guide clients through valid next actions, so it is not Level 3.

## Performance evidence

### Lazy-loading bundle measurement

The current production build was generated with `npm run build`. Vite emitted the main JavaScript bundle and a distinct `DoctorPanel` chunk. A pre-lazy-loading baseline was not captured, so no before/after improvement is claimed.

| Build state | Main JS (raw) | Main JS (gzip) | DoctorPanel chunk (raw) | DoctorPanel (gzip) | Evidence |
| --- | ---: | ---: | ---: | ---: | --- |
| Before lazy loading | Not measured | Not measured | Not applicable | Not applicable | Baseline build not captured |
| Current lazy-loaded build | 286.68 kB | 90.70 kB | 1.71 kB | 0.76 kB | `frontend/dist/assets` output from the latest audited build |
| Current CSS | 15.51 kB | 4.10 kB | — | — | `frontend/dist/assets` output from the audited build |

These are build artifact sizes, not page-load timings. The output contained non-fatal module-level directive warnings from React Router and Lucide; the build completed successfully.

### Doctor cache response timings

No real API response timings were collected in this audit. The MongoDB URI was not configured, so a real cache MISS/HIT sequence against the running backend could not be measured. Do not substitute mocked timings in this table.

| Request | Cache expectation | Actual response time (ms) | `X-Cache` observed | Evidence / date |
| --- | --- | ---: | --- | --- |
| 1 | MISS | Not measured | Not measured | Collect against configured backend |
| 2 | HIT | Not measured | Not measured | Collect immediately after request 1 |
| 3 | MISS after invalidation | Not measured | Not measured | Change availability, then request doctors |
| 4 | HIT | Not measured | Not measured | Follow request 3 immediately |
| 5 | MISS after invalidation | Not measured | Not measured | Change availability, then request doctors |
| 6 | HIT | Not measured | Not measured | Follow request 5 immediately |

For actual timings, use the browser Network tab or `curl` with a stopwatch while the MongoDB-backed app is running. Record the HTTP status, `X-Cache` header and elapsed time for every request; state whether the test was warm/cold and record the date. Do not mix different runs into one comparison.

## Slow 3G Network tab evidence

1. Start the frontend and backend, configure MongoDB, and sign in with a seeded doctor account or registered patient.
2. Open Chrome/Edge DevTools → **Network**. Enable **Disable cache** only if the chosen evidence requires it; record that choice.
3. Select **Slow 3G** in the throttling menu, reload the page, and wait for all requests to settle.
4. Capture a screenshot that shows the throttling profile and the relevant document/JS/API requests with their actual transferred sizes and durations. Keep the screenshot unedited and do not infer values that are not visible.
5. Repeat with the normal profile if making a comparison, and label both captures with their profile and date. No screenshots have been captured as part of this audit.

## Scaling analysis

Run three stateless Express instances behind a load balancer, each connected to the same MongoDB deployment. Signed JWT authentication avoids per-instance sessions; keep configuration and secrets consistent across instances. The current `node-cache` is process-local: an availability update invalidates only the cache in the instance that handled it, while another instance may serve stale data until its 60-second TTL expires. Redis can provide shared cache storage and cross-instance invalidation.

The in-process EventEmitter is also local and volatile. Events are neither shared nor persisted, and can be lost if the process exits. A durable message queue and independent reminder workers are needed for cross-instance delivery and retry. Concurrent booking needs shared atomic coordination: a read-then-insert check can allow two instances to book the same slot concurrently. Use a database-enforced active-slot record/unique key or carefully managed distributed lock, preserve cancelled appointment history without a conflicting unconditional unique index, and translate duplicate-slot conflicts to HTTP 409. MongoDB remains the durable source of truth. These are scaling recommendations; they are not claims that distributed infrastructure is implemented.

## Test instructions and audit status

Build the frontend with:

```powershell
cd frontend
npm run build
```

Run backend syntax checks with:

```powershell
cd backend
Get-ChildItem -Recurse -Filter *.js | Where-Object { $_.FullName -notmatch '\\node_modules\\' } | ForEach-Object { node --check $_.FullName }
```

Run the seed command only after setting the backend environment values. There is no automated test suite in the repository at the time of this audit. Database-dependent scenarios in the requested integration checklist remain **not run** until a MongoDB instance and seed account are configured. Browser Network measurements and Slow 3G screenshots are also outstanding manual evidence.

### Audit results (2026-12-08)

| Check | Result | Scope / limitation |
| --- | --- | --- |
| Frontend `npm run build` | Passed | Production bundle emitted; non-fatal dependency directive warnings remain |
| Separate DoctorPanel chunk | Passed | Vite emitted a 1.71 kB lazy chunk (0.76 kB gzip) |
| Backend JavaScript syntax | Passed | 20 JavaScript files checked with `node --check` |
| Backend route registration | Passed | All eight required method/path registrations inspected |
| Frontend login page loads | Passed | Existing Vite app returned the MediSlot login view |
| Unauthenticated `/book` and `/doctor` route guards | Passed | Direct navigation redirected to `/`; this does not verify an authenticated role session |
| Auth, bcrypt, password redaction, JWT claims and bad-password handling | Passed with in-memory User stub | Controller behavior tested without MongoDB persistence |
| Bearer JWT and role middleware | Passed with in-memory token | Middleware accepted a valid signed doctor token and rejected patient role for doctor-only authorization |
| Booking fees, `MS` number, conflict, rebooking path and unavailable doctor | Passed with mocked persistence | HTTP controller harness exercised 201/409/201/400 and response/reminder ordering; not a MongoDB integration test |
| Doctor cache MISS -> HIT -> invalidated MISS | Passed with mocked doctor query | HTTP controller harness asserted headers, query count and 60-second TTL; no real database timings measured |
| Appointment status progression | Passed with mocked persistence | Valid sequence accepted; skipped and backward transitions rejected |
| Reminder start and error handling | Passed with injected timer error | Listener emitted start and caught/logged the injected error; not an SMS provider test |
| Backend server startup and seeded account | Blocked | Startup exits with `Set MONGO_URI in backend/.env before connecting.`; no doctor credentials were generated |
| Real MongoDB CRUD, ownership isolation, populated appointments, UI cancellation/filter behavior | Not run | Requires working MongoDB connection and seeded data |
| Six real cache timings and Slow 3G screenshot evidence | Not collected | Must be recorded manually against a running configured system |

### Remaining examination evidence checklist

- [ ] Put a valid MongoDB URI, JWT secret and doctor seed credentials in ignored `backend/.env`.
- [ ] Run `npm run seed`; retain the configured doctor email/password securely for the demonstration.
- [ ] Start backend and frontend independently and capture successful startup.
- [ ] Run the real API flows: patient register/login/bad password, doctor login, unavailable doctor rejection, both visit types and fee calculation, duplicate-slot `409`, cancellation/rebooking, patient ownership/population, combined filters, cancellation UI update, and doctor status transitions.
- [ ] Capture six actual MISS/HIT timing observations and `X-Cache` headers after availability invalidation; fill the timing table above from observed values.
- [ ] Capture DevTools Slow 3G Network evidence using the procedure above.
- [ ] If demonstrating concurrent booking safety, run concurrent booking requests and verify database-level exclusivity; the controller's sequential conflict check has not been proven atomic under concurrency.
