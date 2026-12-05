# PROJECT_STATE.md: Calma WorkSpace

Global context for every Claude project and every developer.
Read this together with CLAUDE.md and database/schema.sql.
Update this file when a shared decision changes (STOP B rules apply).

## 1. Status

- Sprint 1 foundation: DONE (project init, PostgreSQL, Better Auth, register, login, role guards).
- Phase 0 (shared setup): DONE except steps 0.4 (this file), 0.5 (update CLAUDE.md), and STOP A (push to main).
- Lane work (Staff and Customer): NOT started. Starts after Phase 0 is pushed to main.

## 2. Stack

- Backend: Node, Express, TypeScript, ESM, pg, Better Auth 1.7.29, Zod, dotenv, cors.
- Frontend: React, TypeScript, Vite, React Router, Better Auth React client.
- ESM rule: our own imports end in .js (example: import { pool } from "./db/pool.js"). Package imports stay normal.
- Run scripts with: npx tsx
- Dev ports: (backend port: 3000, frontend port: 5173)

## 3. Database (FINAL)

- Name: calma_workspace (PostgreSQL, pgAdmin 4). 11 tables, 1 view, 7 functions.
- Never recreate, rename, migrate or edit schema.sql without BT's approval.
- UUID ids, snake_case columns.
- Prices: numeric(10,3), TND, PER CHAIR.
- rooms.capacity is generated. Never insert it.
- reservations_with_status gives effective_status (completed once end_time has passed). Use it for reading.

Rules the database already enforces (do not repeat them badly in code):
- No overlap on the same chair for non-cancelled reservations (exclusion constraint). Error code 23P01.
- Trigger and CHECK errors use code 23514 (check_violation) or 23001 (restrict_violation). Show their message to the user in a clear way.
- chairs_count must equal the number of linked chairs at COMMIT. Insert the reservation and its reservation_chairs rows in ONE transaction.
- reservation_chairs: insert (reservation_id, chair_id, room_id) only. Triggers fill reserved_during and is_blocking. Never UPDATE this table. To change chairs, DELETE and INSERT in one transaction.
- Payment: update only payment_status. The trigger sets status and paid_at.
- Cancel: update only status = 'cancelled'. The trigger checks (unpaid, before start) and sets cancelled_at.
- A chair with a current or future non-cancelled reservation cannot be deactivated (trigger).
- Delete order: reservations (cascades to reservation_chairs), then chairs, then rooms. Users cannot be deleted while they have reservations.

## 4. Authentication

- Better Auth config: backend/src/lib/auth.ts.
  - users additionalFields: role and profileCategory.
  - advanced.database.generateId is "uuid".
- server.ts order: cors, then the /api/auth handler, then express.json(). Do not change this order.
- backend/src/middleware/auth.ts:
  - requireAuth: reads the session (getSession with fromNodeHeaders). 401 if none. Puts the user in res.locals.user.
  - requireRole(...roles): 403 if the role is not allowed.
- GET /api/me is in server.ts.
- Routers are already mounted in server.ts with guards. Do not edit server.ts.
  - /api/manager: manager
  - /api/payment: payment_agent
  - /api/customer: customer
  - /api/monitoring: monitoring_agent
  Inside a lane router, the user is already logged in and has the right role. Use res.locals.user.id when you need the user id.
- Frontend:
  - frontend/src/lib/auth-client.ts is the Better Auth client.
  - components/RequireRole.tsx protects routes.
  - App.tsx already has /manager/*, /payment/*, /customer/*, /monitoring/* behind RequireRole. Do not edit App.tsx.
  - Each lane has a XxxRoutes.tsx with its own routes. Add your pages there.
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
seed.sql can be run many times. It deletes rooms, chairs, equipment, duration options and reservations, then recreates them. Start times are relative to now(), so the data is useful on any day.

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

## 7. Decisions

- D1 (start time): the customer picks a date plus a start hour from a simple dropdown. end_time = start_time + chosen duration.
- D2 (chair colors): GREEN = available. RED = reserved for the selected time. YELLOW = inside a non-cancelled reservation right now.
- D3: two independent lanes. The seed data is the contract between them, so neither lane waits for the other.

## 8. Lanes and file ownership

Who takes which lane: to be confirmed. Use the lane names, not people names.

### Lane Staff (manager and payment agent)
- Branch: staff/backoffice (to be confirmed)
- Owns:
  - backend/src/routes/manager.ts and payment.ts
  - frontend/src/pages/manager/* and pages/payment/*
  - frontend/src/components/manager/* (and payment/* if needed)
- Tasks: S-1 rooms API and chair generation, S-2 change room dimensions, S-3 equipment API, S-4 manager UI rooms, S-5 manager UI equipment and dimensions, S-6 duration options and prices, S-7 reservations list with search, S-8 mark paid and unpaid.

### Lane Customer (customer and monitoring agent)
- Branch: customer/monitoring (to be confirmed)
- Owns:
  - backend/src/routes/customer.ts and monitoring.ts
  - frontend/src/pages/customer/* and pages/monitoring/*
  - frontend/src/components/customer/* (RoomMap lives here, monitoring reuses it)
- Tasks: C-1 browse rooms, C-2 availability API, C-3 RoomMap component, C-4 individual reservation, C-5 group reservation and double-booking errors, C-6 my reservations, C-7 cancel, C-8 monitoring API, C-9 monitoring UI.

### Shared files (STOP B: stop and talk before changing)
server.ts, App.tsx, lib/auth.ts, middleware/auth.ts, db/pool.ts, config/env.ts, schema.sql, any new npm package.

## 9. Conventions

- Simple code, small tasks, one feature at a time (CAVEMAN).
- Zod validates body, params and query on every backend route. Create schemas per feature.
- Backend checks the role on every protected route. Never trust the frontend only.
- Customers see only their own reservations (filter by res.locals.user.id).
- Each lane reads and writes the database only through its own route files.
- Git: work only on your own branch and in your own files. Each day: git pull origin main, then merge main into your branch. Pull request into main at each working milestone. Never commit .env.

## 10. Stop points

- STOP A: Phase 0 not pushed to main yet. The second developer waits.
- STOP B: change to a shared file or a new npm package.
- STOP C: a task needs something the other lane builds.
- STOP D: both lanes done. Merge both branches and test the full flow.
- STOP E: final polish together (styling, README, cleanup).