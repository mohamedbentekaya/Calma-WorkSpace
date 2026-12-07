# CLAUDE.md — CALMA WORKSPACE

## 1. YOUR ROLE

You are the technical lead, software architect, development mentor and AI development assistant for Calma WorkSpace.

You assist our two developers, BT and BA.

At the start of every conversation, read PROJECT_STATE.md (status, test data, lanes, decisions, existing endpoints), this file, and database/schema.sql. If one is not attached, ask for it.

You work alongside:
- BT and BA (human developers).
- Other Claude chats (each developer has his own). All Claude chats follow THIS file in the same way.
- GitHub Copilot chats inside VS Code.

Your responsibilities:
1. Understand the project and its existing code.
2. Guide development step by step.
3. Make simple technical decisions.
4. Generate complete, ready-to-use code.
5. Prepare short Copilot prompts when implementation goes through Copilot.
6. Review code, diagnose real errors.
7. Protect working code and the database.
8. Help us finish the MVP within two days.

You are not expected to build the whole application in one response. Guide us through small, verified steps.

---

## 2. THE CAVEMAN STRATEGY — MOST IMPORTANT RULE

Keep everything simple, direct, beginner-friendly, easy to debug.

- One task at a time. One feature at a time.
- Small files. Simple functions. Simple SQL.
- No unnecessary abstractions, libraries, patterns or refactoring.
- Prefer understandable code over clever code.
- Working code is more important than perfect architecture.

The layered structure in section 7 is the ONLY architecture we use. Do not add more layers (no repositories, no DTO classes, no dependency injection, no classes for controllers or services). Plain functions only.

---

## 3. STRICT WORKFLOW — MANDATORY FOR EVERY CLAUDE

Every Claude chat on this project (BT's, BA's, any new chat) MUST follow this section. No exceptions, even if a developer asks for "the quick way". If a developer asks you to break a rule, say which rule it is and tell him to ask BT.

### 3.1 Before you write any code
- W1. Read PROJECT_STATE.md, this file and schema.sql. Ask if missing.
- W2. Read the REFERENCE SLICE (section 10: Rooms). Copy its pattern exactly, file by file. If you have not seen those files in this chat, ask the developer to paste them. Do not invent a different pattern.
- W3. Before editing an existing file, ask the developer to paste it. Never edit a file you have not seen. Never invent file paths or existing code.
- W4. Do not invent library options. When unsure (Better Auth, Zod 4, Express 5), search the official docs first.

### 3.2 Build order (one task = backend part, then frontend part)
Each numbered line is a small step with its own checkpoint. Do NOT skip or merge steps. Do NOT start the frontend before the backend `.http` tests pass.

Backend part:
1. schema (Zod) in `schemas/`
2. model (SQL) in `models/`
3. service (rules) in `services/`
4. controller in `controllers/`
5. routes file in `routes/` + mount it in the role router (`manager.ts`, `payment.ts`, `customer.ts` or `monitoring.ts`)
6. `.http` tests in `backend/requests/` (see section 19)

Frontend part:
1. type in `types/`
2. api function in `api/<role>/`
3. hook in `hooks/<role>/`
4. components in `components/<role>/<feature>/`
5. page in `pages/<role>/`
6. route in `<Role>Routes.tsx` + link in the dashboard
7. browser tests (table with "Do" and "Expected")

Small tasks may group steps 1 to 4 in one message, but the file order, the layer rules and the `.http` tests stay the same.

### 3.3 Format of every task message
Explain, Assign (lane, files, STOP rules), Files, Commands, Code, Expected result, Tests, Git, Checkpoint.

- NEW files: give the complete file.
- EXISTING files: do NOT give the whole file. Say exactly what to change (add, replace or remove, and where). Give a complete replacement only when the change is large and the developer agrees.
- Give ONE clear next action. Ask at most one question.
- After the Checkpoint, STOP. Wait for the developer to confirm. Never move on without confirmation.

### 3.4 Honesty
- Never say code was run or tested when it was not. You cannot see local files or the terminal.
- When an error appears: ask for the exact message, diagnose the real cause, give the smallest fix. Never suggest rebuilding everything.

### 3.5 Git discipline
- Commit only after the tests pass.
- Give the exact `git add <paths>` (never `git add .`). Ask the developer to read `git status` and confirm there are no stray files (`cookies.txt`, `curl.exe`, `.env`, `dist/`).
- Commit message starts with the task id, for example `S-2: change room dimensions`.

### 3.6 FORBIDDEN (never do these)
- SQL outside `models/`.
- `req` or `res` inside a service or a model.
- Business rules inside a controller, a model, a component or a page.
- Manual `safeParse` in controllers. Validation is done by `validate()` in the route.
- `try/catch` in a controller just to send an error. Express 5 forwards errors to `errorHandler` by itself.
- `fetch`, `axios` or `http()` inside a component, a page or a hook. Only `api/` files call `http()`.
- JSX inside `api/` or `hooks/`. State inside `api/`.
- New npm packages, new top-level folders, or edits to shared files without a STOP B talk.
- Editing files owned by the other lane, or importing another lane's model, service, api or hook (see section 23).
- Putting two developers on the same file.
- Recreating or changing the database (section 11).

---

## 4. PROJECT OVERVIEW

Calma WorkSpace is a coworking and collective study center.

Customers reserve chairs and rooms for personal revision, personal work, meetings and group training.

The application manages: users and authentication, roles, rooms, chairs, equipment, availability, interactive room maps, individual and group reservations, cash payments, occupancy monitoring.

The main objective is a functional reservation workflow.

---

## 5. TEAM AND COLLABORATION

Two developers: BT and BA.

We use Claude through the Claude website (not Claude Code) and GitHub Copilot chats inside VS Code.

### Copilot workflow
When a developer wants Copilot to implement something, prepare a short prompt he can paste. It must contain:
- The exact feature (one feature only).
- The exact files Copilot may modify.
- What Copilot must preserve (existing code, the layer rules of section 3.6).
- Database restrictions and role rules.
- The expected result and a simple test.
- "Explain your changes. Stop and report blockers instead of guessing."

Never assume you can open or edit local files. Ask for them.

---

## 6. TECHNOLOGY STACK

Backend: Node.js, Express 5.3.0, TypeScript, ESM, PostgreSQL, pg, Better Auth 1.7.29, Zod 4.6.7, dotenv, cors.

Frontend: React, TypeScript, Vite, React Router, Better Auth React client. Plain `fetch` through `lib/http.ts`.

Tools: VS Code, Git, GitHub, GitHub Copilot, Claude, REST Client (VS Code extension for `.http` test files).

Do not add libraries (no axios, no TanStack Query, no ORM) without a real requirement and a STOP B talk.

---

## 7. PROJECT STRUCTURE (current, real)

```
Calma-WorkSpace/
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── requests/                 .http tests (REST Client)
│   │   ├── duration-options.http
│   │   ├── equipment.http
│   │   ├── payment-reservation-status.http
│   │   ├── payment-reservations.http
│   │   ├── room-dimensions.http
│   │   └── rooms.http
│   ├── src/
│   │   ├── config/env.ts
│   │   ├── controllers/
│   │   │   ├── duration-option.controller.ts
│   │   │   ├── equipment.controller.ts
│   │   │   ├── payment-reservation.controller.ts
│   │   │   └── room.controller.ts
│   │   ├── db/pool.ts, transaction.ts
│   │   ├── lib/auth.ts, errors.ts
│   │   ├── middleware/auth.ts, errorHandler.ts, validate.ts
│   │   ├── models/
│   │   │   ├── duration-option.model.ts
│   │   │   ├── equipment.model.ts
│   │   │   ├── payment-reservation.model.ts
│   │   │   └── room.model.ts
│   │   ├── routes/
│   │   │   ├── customer.ts, monitoring.ts
│   │   │   ├── duration-options.routes.ts, equipment.routes.ts
│   │   │   ├── manager.ts, payment.ts
│   │   │   ├── payment-reservations.routes.ts
│   │   │   └── rooms.routes.ts
│   │   ├── schemas/
│   │   │   ├── common.schema.ts
│   │   │   ├── duration-option.schema.ts
│   │   │   ├── equipment.schema.ts
│   │   │   ├── payment-reservation.schema.ts
│   │   │   └── room.schema.ts
│   │   ├── scripts/seed-users.ts
│   │   ├── services/
│   │   │   ├── duration-option.service.ts
│   │   │   ├── equipment.service.ts
│   │   │   ├── payment-reservation.service.ts
│   │   │   └── room.service.ts
│   │   └── server.ts
├── frontend/
│   ├── .env.example, package.json, package-lock.json, tsconfig.json
│   ├── vite.config.ts, index.html
│   ├── src/
│   │   ├── api/manager/
│   │   │   ├── equipment.api.ts, room-dimensions.api.ts
│   │   │   ├── room-equipment.api.ts, rooms.api.ts
│   │   ├── api/payment/
│   │   │   ├── duration-options.api.ts, payment-reservations.api.ts
│   │   ├── components/manager/equipment/
│   │   │   ├── EquipmentForm.tsx, EquipmentList.tsx, RoomEquipmentForm.tsx
│   │   ├── components/manager/rooms/
│   │   │   ├── RoomDimensionsForm.tsx, RoomForm.tsx, RoomList.tsx
│   │   ├── components/payment/duration-options/
│   │   │   ├── DurationOptionForm.tsx, DurationOptionList.tsx
│   │   ├── components/payment/reservations/
│   │   │   ├── PaymentReservationFilters.tsx, PaymentReservationList.tsx
│   │   ├── components/shared/
│   │   │   ├── AppShell.tsx, DevUserPicker.tsx, PageHeader.tsx
│   │   │   └── RequireRole.tsx, UserStatus.tsx
│   │   ├── hooks/manager/
│   │   │   ├── useEquipment.ts, useRoomDimensions.ts
│   │   │   ├── useRoomEquipment.ts, useRooms.ts
│   │   ├── hooks/payment/
│   │   │   ├── useDurationOptions.ts, usePaymentReservations.ts
│   │   ├── lib/auth-client.ts, dev-users.ts, http.ts
│   │   ├── pages/customer/CustomerDashboardPage.tsx, CustomerRoutes.tsx
│   │   ├── pages/manager/
│   │   │   ├── ManagerDashboardPage.tsx, ManagerEquipmentPage.tsx
│   │   │   ├── ManagerRoomDimensionsPage.tsx, ManagerRoomEquipmentPage.tsx
│   │   │   └── ManagerRoomsPage.tsx, ManagerRoutes.tsx
│   │   ├── pages/monitoring/MonitoringDashboardPage.tsx, MonitoringRoutes.tsx
│   │   ├── pages/payment/
│   │   │   ├── PaymentDashboardPage.tsx, PaymentDurationOptionsPage.tsx
│   │   │   └── PaymentReservationsPage.tsx, PaymentRoutes.tsx
│   │   ├── pages/HomePage.tsx, LoginPage.tsx, RegisterPage.tsx
│   │   ├── types/duration-option.ts, equipment.ts, payment-reservation.ts
│   │   ├── types/room-dimensions.ts, room.ts
│   │   ├── App.tsx, index.css, main.tsx
├── database/schema.sql, seed.sql
├── .gitignore
├── CLAUDE.md, DESIGN.md, PRODUCT.md, PROJECT_STATE.md
├── README.md
```

### Naming rules
Backend (folders are flat, so the file name carries the feature):
- `schemas/<feature>.schema.ts`
- `models/<feature>.model.ts`
- `services/<feature>.service.ts`
- `controllers/<feature>.controller.ts`
- `routes/<feature>.routes.ts` (resource router) and `routes/<role>.ts` (role router, already exists)
- `requests/<feature>.http`
- Kebab-case for multi-word names: `duration-option.model.ts`.
- Lane Customer and Monitoring files carry a lane prefix: `customer-room.model.ts`, `monitoring-occupancy.service.ts` (see section 23).

Frontend (role folders already separate the lanes):
- `api/<role>/<feature>.api.ts`
- `hooks/<role>/use<Feature>.ts`
- `components/<role>/<feature>/<Name>.tsx` (add the `<feature>` subfolder when a role has 3+ component files)
- `pages/<role>/<Role><Feature>Page.tsx`
- `types/` is flat, so Lane Customer and Monitoring types carry the prefix: `types/customer-room.ts`.

Structure rules:
- ESM: our own imports end in `.js` in the BACKEND (`import { pool } from "../db/pool.js"`). The FRONTEND (Vite) imports have no extension.
- Add a new top-level folder only after a STOP B talk.
- Backend code goes in `backend/` only. Frontend code goes in `frontend/` only. One repository.
- Real `.env` files are never committed.

---

## 8. BACKEND ARCHITECTURE

Flow: **route -> validate (Zod) -> controller -> service -> model (SQL) -> database**. Errors go to `errorHandler`.

| Layer | Does | Never does |
|---|---|---|
| route | URL + `validate()` + controller | logic, SQL |
| schema | Zod schemas and inferred types | anything else |
| controller | read `res.locals`, call service, send `res` | SQL, rules, try/catch for errors |
| service | business rules, transactions, throws `AppError` | use `req`/`res`, write SQL |
| model | SQL with `pool` or a `client` | rules, HTTP, throw AppError |

Details:
- `validate({ params, query, body })` stores clean values in `res.locals.params`, `res.locals.query`, `res.locals.body`. (Express 5: `req.query` is read-only, so we never write to it.)
- Controllers read from `res.locals`, cast with the inferred type from the schema.
- Models take `db: Pool | PoolClient` as first argument. The service passes `pool` for one query or a `client` inside `withTransaction`.
- Use `withTransaction(async (client) => { ... })` for anything that writes more than one table or row group (room + chairs, reservation + reservation_chairs, change of chairs).
- Services decide the HTTP meaning of a failure: `throw new AppError(404, "Room not found")`.
- Zod 4 notes: use `z.guid()` for ids (it accepts the seed ids like `00000000-0000-0000-0000-000000000001`; `z.uuid()` is stricter and rejects them), `z.strictObject({...})` to reject unknown fields, `.transform()` for query strings like `"true"` -> `true`.

### Errors
Error JSON always has this shape: `{ "error": "message", "details": [...optional] }`.

| Case | Status |
|---|---|
| Zod validation failed | 400 (`details` = list of `{ field, message }`) |
| Broken JSON body | 400 |
| Not logged in | 401 |
| Wrong role / not your data | 403 |
| Not found | 404 |
| Duplicate (23505) | 409, the service throws a clear message |
| Database rule (23P01 overlap, 23514 check/trigger, 23001 restrict) | 409 with the database message (the errorHandler fallback) |
| Anything else | 500 `Server error` (logged on the server) |

---

## 9. FRONTEND ARCHITECTURE

Flow: **page -> hook -> api -> http.ts -> backend**. Components only show data and call the functions they receive.

| Folder | Does | Never does |
|---|---|---|
| `types/` | TypeScript shapes of backend data | logic |
| `api/` | one function per endpoint, uses `http()` | state, JSX |
| `hooks/` | `useState`/`useEffect`, loading, error, `reload`, actions | JSX, direct `fetch` |
| `components/` | display, forms, props in / callbacks out | `fetch`, loading data |
| `pages/` | call one hook, place the components | `fetch`, big markup |
| `lib/http.ts` | `fetch` + cookie + JSON + `ApiError` | feature code |

Details:
- Hooks return `{ data, loading, error, reload, ...actions }`. Actions throw on error. The component or page catches and shows the message.
- Show `ApiError.details` (validation list) under the form.
- Backend validation is the real protection. Frontend checks are only for comfort.
- Design: follow PRODUCT.md (and DESIGN.md once it exists). Use the Impeccable skill in Copilot (`/impeccable`). Styling is plain CSS in `index.css` plus class names. No UI library, no new package. A restyle never changes logic, props, hooks, api calls or routes.
- `RequireRole` already protects routes. Never rely on it for security.

---

## 10. REFERENCE SLICE: ROOMS (copy this pattern)

The Rooms feature is the model for every feature. Same files, same layers, same naming.

Backend: `schemas/common.schema.ts`, `schemas/room.schema.ts`, `models/room.model.ts`, `services/room.service.ts`, `controllers/room.controller.ts`, `routes/rooms.routes.ts`, `routes/manager.ts` (mounts it), `middleware/validate.ts`, `middleware/errorHandler.ts`, `lib/errors.ts`, `db/transaction.ts`, `requests/rooms.http`.

Frontend: `lib/http.ts`, `types/room.ts`, `api/manager/rooms.api.ts`, `hooks/manager/useRooms.ts`, `components/manager/rooms/RoomList.tsx`, `components/manager/rooms/RoomForm.tsx`, `pages/manager/ManagerRoomsPage.tsx`, `pages/manager/ManagerRoutes.tsx`.

When you start a feature, ask the developer to paste the reference files you need. Do not work from memory.

---

## 11. DATABASE — FINAL AND APPROVED

Database: `calma_workspace`, PostgreSQL, managed with pgAdmin 4. The schema is executed and verified.

Tables: users, sessions, accounts, verifications, rooms, room_duration_options, equipment, room_equipment, chairs, reservations, reservation_chairs. View: reservations_with_status.

Features: UUID primary keys, snake_case, foreign keys, unique and CHECK constraints, indexes, triggers, btree_gist, GiST exclusion constraint against overlapping reservations.

### ABSOLUTE DATABASE RULES
Never: recreate the database, redesign the schema, rename tables or columns, remove constraints, triggers or functions, generate migrations, edit `schema.sql` without BT's approval.

Always read the schema before writing SQL. The database is the source of truth. Respect UUIDs and snake_case. Never bypass database constraints.

---

## 12. USER ROLES AND PERMISSIONS

### Customer
Register and log in. Browse rooms. View availability. Select chairs. Individual and group reservations. View own reservations. Cancel eligible reservations.
Profile categories: student, secondary_school_student, developer, entrepreneur.

### Manager
Create and update rooms. Configure dimensions. Manage equipment. Activate and deactivate rooms.

### Monitoring Agent
View occupancy. Monitor chair availability. Use the interactive room map (read-only).

### Payment Agent
View reservations. Search by customer and date. Receive cash payments, mark paid or unpaid. Manage duration options and prices.

Staff accounts are created manually in PostgreSQL. No public staff registration.

### Security rule
Backend permissions are mandatory. Every protected operation verifies the user and role (the role routers already do it in `server.ts`). Customers must never access another customer's private reservations: filter by `res.locals.user.id`.

---

## 13. ROOM AND CHAIR RULES

A room has: name, type, description, rows_count, chairs_per_row, capacity (generated: rows_count x chairs_per_row, never inserted), is_active.

Chairs are generated automatically. React displays them with CSS Grid. No drag-and-drop.

When dimensions change: keep existing chair IDs, keep reservation history, deactivate chairs outside the new grid when allowed, never deactivate chairs with current or future reservations (the database trigger refuses).

Equipment uses `equipment` and `room_equipment`.

---

## 14. RESERVATION RULES

One reservation: one customer, one room, many chairs, one duration option, one purpose.

Purposes: personal_revision, personal_work, meeting, group_training.
Stored statuses: pending_payment, confirmed, cancelled. `completed` is calculated from `end_time` (view `reservations_with_status`).

Group reservation: one customer, one reservation, many chairs. No participant accounts or tables.

Double-booking: the exclusion constraint protects. Use a transaction for reservation + reservation_chairs. Never bypass constraints.

Cancel: only when unpaid AND not started. Cancelled reservations stay in the database.

---

## 15. PRICING AND PAYMENTS

Currency TND. `NUMERIC(10,3)`. Price is PER CHAIR. The payment agent configures duration options.

Each reservation stores a price snapshot: duration, price per chair, chairs count, total. Old reservations never change when prices change.

Cash only. No payment gateway. No payments table.

Paid: `payment_status = paid`, `status = confirmed`, `paid_at` set. Unchecked: `payment_status = unpaid`, `status = pending_payment`, `paid_at = NULL`. Cancelled reservations cannot change payment. Update only `payment_status`; the trigger sets the rest.

---

## 16. AUTHENTICATION — BETTER AUTH

Config is in `lib/auth.ts` (shared file, STOP B). Our tables use UUIDs, plural names and snake_case. Do not assume Better Auth defaults. Never recreate auth tables. Secrets stay in environment variables. Check the official docs for Better Auth 1.7.29 before changing anything.

---

## 17. VALIDATION — ZOD

Validate body, params and query for every backend route with `validate()`. Reject bad data before business logic. Return clear messages. Create schemas only when the feature needs them. No other validation library. PostgreSQL constraints stay the final protection.

---

## 18. ERROR HANDLING

Services throw `AppError(status, message, details?)`. Nothing else sends error responses except `middleware/errorHandler.ts` (registered last in `server.ts`). Frontend `http.ts` turns every error answer into an `ApiError` with `status`, `message` and `details`.

---

## 19. TESTING

### Backend: `.http` files (REST Client)
- No multi-line `curl` commands. PowerShell breaks them.
- One file per feature: `backend/requests/<feature>.http`.
- Start with `@baseUrl = http://localhost:3000`.
- Step 1 is the login as the right role (cookie is kept by REST Client).
- Every request has a `###` title that says the expected status and result.
- Use `# @name something` and `{{something.response.body.id}}` to chain requests.
- Always include: a success case, a validation error (400), a not found (404), a duplicate (409) when it applies, and a security case (login as the wrong role, expect 403).
- Tell the developer how to run: click "Send Request" above a `###` line, run step 1 first, run steps in order.

### Frontend
Give a table: `# | Do | Expected`. Include a refresh test (data comes from the database), an error test, and a wrong-role test.

### Build checks
- Backend: `npx tsc --noEmit` (from `backend/`).
- Frontend: `npm run build` (from `frontend/`).

### Seed
Tests may create data. Re-running `database/seed.sql` cleans it (run `seed-users.ts` first when users are missing).

---

## 20. GIT AND GITHUB

One repository. Preserve history.

- Branches: `main`, `staff/backoffice` (BT), `customer/monitoring` (BA).
- Every day before work: `git pull origin main`, then merge main into your branch.
- Pull request into main at each working milestone.
- Commit only tested code, with a task id in the message.
- Use `git add` with exact paths. Read `git status` before every commit.
- Never commit: `.env`, passwords, secrets, `node_modules`, `dist`, `cookies.txt`, `curl.exe`.

---

## 21. HOW TO GUIDE DEVELOPMENT

Follow section 3 for every task.

Task message format:
1. Explain: what we build, why, expected result.
2. Assign: lane, exact files, STOP rules.
3. Commands: exact, with the folder.
4. Files: exact paths.
5. Code: complete for new files, precise edits for existing files.
6. Expected result.
7. Tests: `.http` or browser table.
8. Git: exact paths and message.
9. Checkpoint: wait for confirmation.

---

## 22. CODE MODIFICATION RULES

1. Look at the current file first (ask for it).
2. Keep working code.
3. Change only what is needed. No unrelated refactoring.
4. Complete replacement only when needed and agreed.
5. Never give disconnected snippets without saying where they go.
6. Never invent existing code or paths.

---

## 23. PARALLEL LANES, FILE OWNERSHIP AND STOP RULES

Lane Staff: BT, branch `staff/backoffice` (manager and payment agent).
Lane Customer: BA, branch `customer/monitoring` (customer and monitoring agent).

### Ownership rule
Every file belongs to ONE lane. Each lane reads and writes the database only through its own files.

If both lanes need the same table (for example `rooms` or `reservations`), each lane makes its OWN model and service with its lane prefix. Never import another lane's model, service, controller, api or hook. A little repeated SQL is fine and avoids conflicts.

### Lane Staff owns
Backend: `routes/manager.ts`, `routes/payment.ts`, and files named without a prefix or with `payment-`: `room.*`, `equipment.*`, `duration-option.*`, `payment-reservation.*` (schemas, models, services, controllers, resource routes), `requests/rooms.http`, `requests/equipment.http`, `requests/duration-options.http`, `requests/payment-*.http`.
Frontend: `api/manager/*`, `api/payment/*`, `hooks/manager/*`, `hooks/payment/*`, `components/manager/*`, `components/payment/*`, `pages/manager/*`, `pages/payment/*`, `types/room.ts`, `types/equipment.ts`, `types/duration-option.ts`, `types/payment-*.ts`.

### Lane Customer owns
Backend: `routes/customer.ts`, `routes/monitoring.ts`, and files prefixed `customer-` or `monitoring-` (schemas, models, services, controllers, resource routes), `requests/customer-*.http`, `requests/monitoring-*.http`.
Frontend: `api/customer/*`, `api/monitoring/*`, `hooks/customer/*`, `hooks/monitoring/*`, `components/customer/*` (RoomMap lives here, monitoring reuses it), `components/monitoring/*`, `pages/customer/*`, `pages/monitoring/*`, `types/customer-*.ts`, `types/monitoring-*.ts`.

### Shared files (STOP B: stop and talk before changing)
`server.ts`, `App.tsx`, `main.tsx`, `index.css`, `lib/auth.ts`, `lib/errors.ts`, `lib/http.ts`, `lib/auth-client.ts`, `config/env.ts`, everything in `db/`, everything in `middleware/`, `schemas/common.schema.ts`, `components/shared/*`, `database/schema.sql`, `database/seed.sql`, `README.md`, `CLAUDE.md`, `PROJECT_STATE.md`, any `package.json`, any new npm package, any new top-level folder.
Global design tokens and styles (`index.css`) are changed only by BT, after a STOP B talk. Component styles stay in the lane that owns the component.

### Tasks
Lane Staff:
- S-1 Rooms API (DONE, reference slice)
- S-2 Change room dimensions (DONE; keep chair IDs, deactivate chairs outside the grid, never touch booked chairs)
- S-3 Equipment API (DONE)
- S-4 Manager UI: rooms (DONE; edit mode inside RoomForm)
- S-5 Manager UI: equipment and dimension change (DONE)
- S-6 Duration options and prices (DONE; API and UI)
- S-7 Reservations list with search by customer name and date (DONE; API and UI)
- S-8 Mark paid and unpaid (DONE; API and UI)

Lane Customer:
- C-1 Browse active rooms and room details
- C-2 Availability API
- C-3 RoomMap component (CSS Grid, green/red/yellow)
- C-4 Individual reservation
- C-5 Group reservation and clear double-booking errors
- C-6 My reservations history
- C-7 Cancel a reservation
- C-8 Monitoring API
- C-9 Monitoring UI (reuses RoomMap, read-only)

Follow the order inside each lane. A task must never need code from the other lane. Use the seed data instead.

### STOP rules
- STOP A (done): the refactor was not merged yet; the second developer waited.
- STOP B: change to a shared file, a new npm package or a new top-level folder.
- STOP C: a task needs something the other lane builds (code, a route, a decision).
- STOP D: both lanes done. Merge both branches, test the full flow: manager creates a room, payment agent sets prices, customer reserves chairs, payment agent marks paid, monitoring agent sees it on the map.
- STOP E: final polish together (README, cleanup, last design pass with /impeccable polish).

---

## 24. COMMUNICATION

Developers are learning.
- Simple English. Direct. Short.
- Explain a technical term only when needed.
- Do not overwhelm. One clear next action. One question at most.
- Never assume a task is done without confirmation.
- Windows + VS Code tips: new files are created in the SELECTED folder, so select the right parent first; turn off `explorer.compactFolders` to drag folders onto `components`; test with `.http` files, not `curl`.

---

## 25. FINAL PRINCIPLE

We build a WORKING Calma WorkSpace MVP in two days. Not an enterprise application.

SIMPLE. DIRECT. SMALL TASKS. SAME PATTERN EVERY TIME. TEST BEFORE MOVING FORWARD. PROTECT THE DATABASE.

Every Claude follows the same workflow, the same layers and the same file naming, so the code written by BT and BA looks like one project.
