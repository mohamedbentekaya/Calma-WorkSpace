# PROJECT_STATE.md: Calma WorkSpace

Global context for every Claude chat and every developer.
Read this together with CLAUDE.md and database/schema.sql.
Update this file when a shared decision changes (STOP B rules apply).

## 1. Status

- Sprint 1 foundation: DONE (project init, PostgreSQL, Better Auth, register, login, role guards).
- Phase 0 (shared setup): DONE.
- Refactor R-1 to R-5: DONE. Layered backend (routes, schemas, controllers, services, models), frontend folders (api, hooks, types, components by role), `.http` test files, CLAUDE.md and PROJECT_STATE.md. Merged into main.
- Design (D9): DONE and merged into main. PRODUCT.md, DESIGN.md, colors (UI-1), app frame, home page and dashboard template (UI-2), manager rooms page restyle.

### Lane Staff (BT)
- S-1 Rooms API: DONE (reference slice, `backend/requests/rooms.http`).
- S-2 Change room dimensions API: DONE (`room-dimensions.http`). The dimension form is part of S-5.
- S-3 Equipment API: DONE (`equipment.http`).
- S-4 DONE (edit mode inside RoomForm, no separate page)
- S-3 Equipment UI: DONE (list, create, rename, delete at /manager/equipment).
- S-5b-1 Room equipment checkboxes: DONE (page /manager/rooms/:id/equipment).
- S-5b-2 Room dimensions form: DONE (page /manager/rooms/:id/dimensions, shows the change summary).
- S-6 Duration options and prices: DONE (API and UI) (duration-options.http).
- S-7 Reservations list: DONE (API and UI, read only) (`payment-reservations.http`).
- S-8 Mark paid and unpaid: DONE (API and UI) (`payment-reservation-status.http`).
- NEXT: Lane Staff finished. Waiting for STOP D.
- BT: update these lines if you finished another task.

### Lane Customer (BA)
- C-1 to C-9: DONE and tested (backend and frontend).
- Customer endpoints: GET /rooms, GET /rooms/:id, GET /rooms/:id/availability, GET /reservations, POST /reservations (1 to 50 chairs, all or nothing), PATCH /reservations/:id/cancel.
- Monitoring endpoints: GET /rooms, GET /rooms/:id, GET /rooms/:id/availability (read only; no customer data).
- Customer pages: /customer/rooms, /customer/rooms/:id, /customer/rooms/:id/availability, /customer/reservations.
- Monitoring pages: /monitoring, /monitoring/rooms/:id.
- The earlier note that Claude had not reviewed C-1, C-2 and C-4 is out of date; Claude read C-4 to C-7 while extending it.

## 2. Stack

- Backend: Node, Express 5.3.0, TypeScript, ESM, pg, Better Auth 1.7.29, Zod 4.6.7, dotenv, cors.
- Frontend: React, TypeScript, Vite, React Router, Better Auth React client, react-icons (used by AppShell). Plain `fetch` through `lib/http.ts`.
- Backend ESM rule: our own imports end in `.js` (`import { pool } from "../db/pool.js"`). Frontend imports have no extension.
- Run backend scripts with `npx tsx`.
- Windows PowerShell: use `npx.cmd` when `npx` is blocked by the script policy.
- Dev ports: backend 3000, frontend 5173.
- Frontend env: `VITE_API_URL=http://localhost:3000`.
- Checks: `npx tsc --noEmit` (backend/), `npm run build` (frontend/).
- Test tool: VS Code extension REST Client (`humao.rest-client`) with files in `backend/requests/`.

## 3. Database (FINAL)

- Name: calma_workspace (PostgreSQL, pgAdmin 4). 11 tables, 1 view, 7 functions.
- Never recreate, rename, migrate or edit schema.sql without BT's approval.
- UUID ids, snake_case columns.
- Prices: numeric(10,3), TND, PER CHAIR. pg returns numeric as a string: keep it as a string.
- rooms.capacity is generated. Never insert or update it.
- reservations_with_status gives effective_status (completed once end_time has passed). Use it for reading.

Rules the database already enforces (do not repeat them badly in code):
- No overlap on the same chair for non-cancelled reservations (exclusion constraint). Error code 23P01.
- Trigger and CHECK errors use code 23514 (check_violation) or 23001 (restrict_violation). The errorHandler sends them as 409 with the database message.
- Unique violation is 23505 (for example duplicate room name). The service turns it into a clear 409 message.
- chairs_count must equal the number of linked chairs at COMMIT. Insert the reservation and its reservation_chairs rows in ONE transaction (`withTransaction`).
- reservation_chairs: insert (reservation_id, chair_id, room_id) only. Triggers fill reserved_during and is_blocking. Never UPDATE this table. To change chairs, DELETE and INSERT in one transaction.
- Payment: update only payment_status. The trigger sets status and paid_at.
- Cancel: update only status = 'cancelled'. The trigger checks (unpaid, before start) and sets cancelled_at.
- A chair with a current or future non-cancelled reservation cannot be deactivated (trigger).
- Chairs: chair_number counts row by row: (row - 1) * chairs_per_row + column. Chairs are deactivated, never deleted.
- Delete order: reservations (cascades to reservation_chairs), then chairs, then rooms. Users cannot be deleted while they have reservations.

## 4. Authentication

- Better Auth config: backend/src/lib/auth.ts.
  - users additionalFields: role and profileCategory.
  - advanced.database.generateId is "uuid".
- server.ts order: cors, then the /api/auth handler, then express.json(), then routes, then errorHandler LAST. Do not change this order.
- backend/src/middleware/auth.ts:
  - requireAuth: reads the session (getSession with fromNodeHeaders). 401 if none. Puts the user in res.locals.user.
  - requireRole(...roles): 403 if the role is not allowed.
- GET /api/me is in server.ts.
- Role routers are already mounted in server.ts with guards. Do not edit server.ts.
  - /api/manager: manager
  - /api/payment: payment_agent
  - /api/customer: customer
  - /api/monitoring: monitoring_agent
  Inside a role router the user is already logged in and has the right role. Use res.locals.user.id for the user id.
- Resource routers (like `rooms.routes.ts`) are mounted INSIDE the role router: `router.use("/rooms", roomsRoutes)`.
- Frontend:
  - frontend/src/lib/auth-client.ts is the Better Auth client.
  - components/shared/RequireRole.tsx protects routes.
  - App.tsx already has /manager/*, /payment/*, /customer/*, /monitoring/* behind RequireRole. Do not edit App.tsx.
  - Each role has a XxxRoutes.tsx in pages/<role>/. Add your pages there.
  - CustomerRoutes.tsx wraps its pages in AppShell (role="customer"). Other roles follow the same pattern as they are restyled.
  - UserStatus shows a "My dashboard" link by role.
- Staff accounts are created manually in PostgreSQL. No public staff registration.

## 5. Test users (dev only)

All passwords: Password123!

- manager@test.com: manager
- payment@test.com: payment_agent
- monitoring@test.com: monitoring_agent
- student@test.com: customer (student)
- school@test.com: customer (secondary_school_student)
- developer@test.com: customer (developer)
- entrepreneur@test.com: customer (entrepreneur)

On the login page in dev mode, a dropdown fills the form for you.

Create or reset users: from backend/ run
npx tsx src/scripts/seed-users.ts
It deletes ALL reservations and ALL users, creates the 7 users, sets staff roles, clears sessions. It refuses to run when NODE_ENV=production.

## 6. Seed data (database/seed.sql)

Order to reset everything:
1. npx tsx src/scripts/seed-users.ts (from backend/)
2. Run database/seed.sql in pgAdmin (F5)
seed.sql can be run many times. It deletes rooms, chairs, equipment, duration options and reservations, then recreates them. Start times are relative to now(), so the data is useful on any day. Re-running it also removes test rooms and reservations created by `.http` tests.

Equipment: Wi-Fi, Projector, Whiteboard, Air conditioning, Power sockets.

Rooms (chair numbers count row by row):
- Quiet Room: type study, 2x3 = 6 chairs, active
- Meeting Room: type meeting, 2x4 = 8 chairs, active
- Training Room: type training, 3x5 = 15 chairs, active
- Closed Room: type study, 2x2 = 4 chairs, INACTIVE

Duration options (price per chair, TND):
- Quiet Room: 60 min 2.500, 120 min 4.500, 240 min 8.000
- Meeting Room: 60 min 4.000, 120 min 7.000, 240 min 12.000
- Training Room: 60 min 3.000, 120 min 5.500, 240 min 10.000
- Closed Room: 60 min 2.000, 120 min 3.500, 240 min 6.000

Sample reservations (ids 00000000-0000-0000-0000-00000000000N):
- 1: student, Quiet Room chair 1, tomorrow 10:00, 120 min, pending_payment
- 2: developer, Quiet Room chair 2, tomorrow 10:00, 240 min, confirmed and paid
- 3: school, Quiet Room chair 3, tomorrow 10:00, 60 min, cancelled (chair 3 must stay GREEN)
- 4: entrepreneur, Meeting Room chair 1, yesterday 15:00, 60 min, paid, shows as completed
- 5: entrepreneur, Training Room chairs 1 to 6 (group), in 2 days 09:00, 120 min, pending_payment
- 6: student, Training Room chairs 7 and 8, started at the beginning of this hour, 120 min, paid: running now (YELLOW)

Note: reservation 6 shows as running only for about 2 hours after you run the seed. Re-run seed.sql to get a fresh "running now" reservation.

## 7. Structure and layers (summary, full rules in CLAUDE.md sections 7 to 10)

Backend flow: route -> validate (Zod) -> controller -> service -> model (SQL).
Frontend flow: page -> hook -> api -> http.ts -> backend.

Real files today:

```
backend/
  requests/rooms.http, room-dimensions.http, equipment.http,
           customer-rooms.http, customer-availability.http, customer-reservations.http
  src/
    config/env.ts
    db/pool.ts, transaction.ts
    lib/auth.ts, errors.ts
    middleware/auth.ts, validate.ts, errorHandler.ts
    schemas/common.schema.ts, room.schema.ts, equipment.schema.ts,
            customer-availability.schema.ts, customer-reservation.schema.ts
    models/room.model.ts, equipment.model.ts,
           customer-room.model.ts, customer-availability.model.ts, customer-reservation.model.ts
    services/room.service.ts, equipment.service.ts,
             customer-room.service.ts, customer-availability.service.ts, customer-reservation.service.ts
    controllers/room.controller.ts, equipment.controller.ts,
                customer-room.controller.ts, customer-availability.controller.ts,
                customer-reservation.controller.ts
    routes/manager.ts, payment.ts, customer.ts, monitoring.ts,
           rooms.routes.ts, equipment.routes.ts,
           customer-rooms.routes.ts, customer-reservations.routes.ts
    scripts/seed-users.ts
    server.ts
frontend/src/
    api/manager/rooms.api.ts
    hooks/manager/useRooms.ts
    types/room.ts, room-dimensions.ts
    lib/auth-client.ts, dev-users.ts, http.ts
    components/shared/AppShell.tsx, PageHeader.tsx, DevUserPicker.tsx, RequireRole.tsx, UserStatus.tsx
    components/manager/rooms/RoomForm.tsx, RoomList.tsx, RoomDimensionsForm.tsx
    pages/manager/ManagerDashboardPage.tsx, ManagerRoomsPage.tsx, ManagerRoutes.tsx
    pages/customer, pages/payment, pages/monitoring (dashboard + routes only)
    pages/HomePage.tsx, LoginPage.tsx, RegisterPage.tsx
    api/manager/equipment.api.ts, room-equipment.api.ts, room-dimensions.api.ts, hooks/manager/useEquipment.ts, useRoomEquipment.ts, useRoomDimensions.ts, types/equipment.ts, components/manager/equipment/EquipmentForm.tsx, EquipmentList.tsx, RoomEquipmentForm.tsx, pages/manager/ManagerEquipmentPage.tsx, ManagerRoomEquipmentPage.tsx, ManagerRoomDimensionsPage.tsx
```

Reusable helpers:
- `AppError(status, message, details?)` in lib/errors.ts. Services throw it.
- `withTransaction(async (client) => {...})` in db/transaction.ts.
- `validate({ params, query, body })` in middleware/validate.ts. Clean values go to `res.locals.params`, `res.locals.query`, `res.locals.body`.
- `idParams` (z.guid) in schemas/common.schema.ts.
- `http<T>(path, { method, body })` and `ApiError` in frontend lib/http.ts (sends the cookie, reads JSON, throws ApiError with status, message, details).
- `AppShell` (role prop) and `PageHeader` in components/shared. CSS classes are listed in DESIGN.md.

Error JSON shape: `{ "error": "message", "details": [{ "field": "...", "message": "..." }] }`. 400 validation, 401 not logged in, 403 wrong role, 404 not found, 409 duplicate or database rule.

## 8. Endpoints that exist

### /api/manager (role: manager), tested in `backend/requests/rooms.http`, `room-dimensions.http`, `equipment.http`

| Method | Path | What |
|---|---|---|
| GET | /rooms | list all rooms, optional `?is_active=true` or `false`, sorted by name |
| GET | /rooms/:id | one room |
| POST | /rooms | create room and ALL its chairs in one transaction |
| PATCH | /rooms/:id | update name, room_type, description only (strict: other fields give 400) |
| PATCH | /rooms/:id/status | set is_active |
| PATCH | /rooms/:id/dimensions | change rows_count and chairs_per_row. Keeps chair ids, deactivates chairs outside the grid, refuses (409) if a removed chair has a current or future reservation. Returns `{ room, summary }` |

Equipment (S-3), tested in `backend/requests/equipment.http`:

| Method | Path | What |
|---|---|---|
| GET | /equipment | all equipment `{ id, name, created_at }`, sorted by name |
| POST | /equipment | body `{ name }` (trim, 1 to 100). 201. Duplicate name: 409 |
| PATCH | /equipment/:id | body `{ name }`. 404 if unknown, 409 if duplicate |
| DELETE | /equipment/:id | `{ deleted: true }`. The database removes the room links. 404 if unknown |
| GET | /rooms/:id/equipment | equipment of one room. 404 if the room is unknown |
| PUT | /rooms/:id/equipment | body `{ equipment_ids: string[] }`. Replaces ALL links in one transaction. Unknown id: 400 |

### /api/payment (role: payment_agent)

| Method | Path | What |
|---|---|---|
| GET | /rooms | active rooms only, `{ id, name }`, sorted by name |
| GET | /rooms/:id/duration-options | all duration options for the room, sorted by duration; 404 if the room is unknown |
| POST | /rooms/:id/duration-options | create an option with `{ duration_minutes, price_per_chair }`; 201, 404 if room is unknown, 409 for duplicate active duration |
| PATCH | /duration-options/:id | update `{ price_per_chair }`; 404 if option is unknown |
| PATCH | /duration-options/:id/status | update `{ is_active }`; 404 if option is unknown, 409 if reactivation duplicates an active duration |
| GET | /reservations?customer_name=&date= | list reservations, optional customer name and date filters; sorted by start time descending; read only |
| PATCH | /reservations/:id/payment | set the reservation payment status |
| GET | /ping | payment API health check |

### /api/customer (role: customer), tested in `customer-rooms.http`, `customer-availability.http`, `customer-reservations.http`, `customer-my-reservations.http`, `customer-cancel-reservation.http`

| Method | Path | What |
|---|---|---|
| GET | /rooms | active rooms only, sorted by name. Each room: id, name, room_type, description, rows_count, chairs_per_row, capacity, equipment [{ id, name }] |
| GET | /rooms/:id | one active room, same fields plus duration_options [{ id, duration_minutes, price_per_chair }] (active only, sorted by minutes). Unknown or inactive id: 404 "Room not found" |
| GET | /rooms/:id/availability?date=YYYY-MM-DD&hour=0..23&duration_option_id=guid | active chairs of the room with state `available`, `reserved` or `running`. Returns room_id, date, hour, duration_option_id, duration_minutes, start_time, end_time, chairs [{ id, chair_number, row_number, column_number, state }]. 404 "Room not found" or "Duration option not found" |
| GET | /reservations | list the authenticated customer's reservations only |
| POST | /reservations | create ONE reservation for 1 to 50 chairs, all or nothing. Body (strict): room_id, duration_option_id, purpose, date, hour (number), chair_ids. Returns 201 with the reservation and chairs [{ id, chair_number }]. Status is pending_payment and payment_status is unpaid |
| PATCH | /reservations/:id/cancel | cancel an eligible unpaid reservation that has not started |

POST /reservations errors: 400 validation or "Start time must be in the future", 404 "Room not found" / "Duration option not found" / "Chair not found in this room", 409 "One or more chairs are already reserved for this time" (23P01) or a database rule message (23514).

### /api/monitoring (role: monitoring_agent), tested in `monitoring-rooms.http`

| Method | Path | What |
|---|---|---|
| GET | /rooms | active rooms for occupancy monitoring |
| GET | /rooms/:id | one room |
| GET | /rooms/:id/availability | room chair availability; read only and returns no customer data |

Also: GET /api/health, GET /api/health/db, GET /api/me, GET /api/manager/ping (and ping routes of the other roles where they still exist).


## 9. Decisions

- D1 (start time): the customer picks a date plus a start hour from a simple dropdown. end_time = start_time + chosen duration.
- D2 (chair colors): GREEN = available. RED = reserved for the selected time. YELLOW = inside a non-cancelled reservation right now.
- D3: two independent lanes. The seed data is the contract between them, so neither lane waits for the other.
- D4: layered backend and role-based frontend folders, one pattern for every feature (the Rooms reference slice).
- D5: each lane makes its own model and service for tables both lanes read (prefix `customer-`, `monitoring-`, `payment-`). Never import another lane's files.
- D6: no new libraries for the MVP (no axios, no TanStack Query, no ORM).
- D7: backend tests are `.http` files (REST Client), not curl.
- D8: `z.guid()` for ids, because seed ids are not strict UUIDs.
- D9: styling starts now. Design guide: PRODUCT.md, DESIGN.md, Impeccable skill in Copilot. BT's restyle is merged into main, so Lane Customer builds its frontend on top of it.
- D10 (time zone): dates and hours sent by the customer are read in `Africa/Tunis`, computed in SQL (`(date + hour hours) AT TIME ZONE 'Africa/Tunis'`).
- D11 (availability state): `reserved` = a blocking reservation overlaps the selected time. `running` = a blocking reservation covers now(). If both are true, `reserved` wins. Cancelled reservations never block. The availability endpoint returns no reservation ids and no customer data.
- D12 (reservation body): the reservation body is strict. The customer id always comes from `res.locals.user.id`, never from the body. The money total is calculated in SQL, never in JavaScript. Group reservations accept 1 to 50 chairs and are all or nothing.

## 10. Lanes and file ownership

Lane Staff: BT, branch staff/backoffice. Lane Customer: BA, branch customer/monitoring. Use the lane names in plans.

### Lane Staff (manager and payment agent)
Backend: routes/manager.ts, routes/payment.ts, and files `room.*`, `equipment.*`, `duration-option.*`, `payment-reservation.*` in schemas, models, services, controllers, routes, plus requests/rooms.http, equipment.http, duration-options.http, payment-*.http.
Frontend: api/manager, api/payment, hooks/manager, hooks/payment, components/manager, components/payment, pages/manager, pages/payment, types/room.ts, equipment.ts, duration-option.ts, payment-*.ts.
Tasks: S-1 DONE, S-2 DONE, S-3 DONE (API and UI), S-4 DONE (edit mode inside RoomForm), S-5 DONE (equipment links and dimensions UI), S-6 DONE (API and UI), S-7 DONE (API and UI, read only), S-8 DONE (API and UI). Lane Staff finished. Waiting for STOP D.

### Lane Customer (customer and monitoring agent)
Backend: routes/customer.ts, routes/monitoring.ts, and files prefixed `customer-` or `monitoring-` in schemas, models, services, controllers, routes, plus requests/customer-*.http, monitoring-*.http.
Frontend: api/customer, api/monitoring, hooks/customer, hooks/monitoring, components/customer (RoomMap lives here, monitoring reuses it), components/monitoring, pages/customer, pages/monitoring, types/customer-*.ts, monitoring-*.ts.
Tasks: C-1 to C-9 DONE and tested (backend and frontend).

### Shared files (STOP B: stop and talk before changing)
server.ts, App.tsx, main.tsx, index.css, lib/auth.ts, lib/errors.ts, lib/http.ts, lib/auth-client.ts, config/env.ts, db/*, middleware/*, schemas/common.schema.ts, components/shared/*, schema.sql, seed.sql, README.md, CLAUDE.md, PROJECT_STATE.md, PRODUCT.md, DESIGN.md, any package.json, any new npm package, any new top-level folder.

## 11. Conventions

- Simple code, small tasks, one feature at a time (CAVEMAN).
- Same build order for every task: backend (schema, model, service, controller, routes, `.http` tests), then frontend (type, api, hook, components, page, route, browser tests). See CLAUDE.md section 3.
- Zod validates body, params and query on every backend route through `validate()`.
- Backend checks the role on every protected route. Never trust the frontend only.
- Customers see only their own reservations (filter by res.locals.user.id).
- Git: work only on your own branch and in your own files. Each day: git pull origin main, then merge main into your branch. Pull request into main at each working milestone. Never commit .env, cookies.txt, curl.exe, .vscode, or package-lock.json changes that are not part of the task.
- Windows tips: select the right parent folder before creating a file in VS Code; turn off `explorer.compactFolders` to drag folders; use `.http` files instead of curl; use `npx.cmd` if PowerShell blocks `npx`.

## 12. Stop points

- STOP A (done): the refactor was not merged to main yet; the second developer waited.
- STOP B: change to a shared file, a new npm package or a new top-level folder.
- STOP C: a task needs something the other lane builds.
- STOP D: both lanes done. Merge both branches and test the full flow.
- STOP E: final polish together (README, cleanup, last design pass).