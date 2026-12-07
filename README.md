# Calma WorkSpace

## 1. About

Calma WorkSpace is an application for a coworking and collective study center. Customers can reserve chairs for personal revision, personal work, meetings, or group training.

## 2. Roles

- Customer: browse rooms and manage personal reservations.
- Manager: manage rooms, chairs, room dimensions, and equipment.
- Monitoring agent: view occupancy and chair availability.
- Payment agent: manage duration prices and record cash payments.

## 3. Tech stack

Versions below are the package declarations in `backend/package.json` and `frontend/package.json`.

- Backend: Node.js (version not pinned; see TODO below), Express ^5.3.0, TypeScript ^7.0.2, PostgreSQL 13+, pg ^8.23.1, Better Auth ^1.7.29, Zod ^4.6.7, dotenv ^18.0.10, cors ^2.8.6.
- Frontend: React ^19.3.1, React DOM ^19.3.1, Vite ^8.4.1, TypeScript ^7.0.2, React Router ^7.18.7, Better Auth ^1.7.29, react-icons ^5.7.0.
- TODO: document the supported Node.js version; the package files do not pin one.

## 4. Project structure

```text
Calma-WorkSpace/
├── backend/
│   ├── requests/
│   ├── src/
│   ├── .env.example, package.json, package-lock.json, tsconfig.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── frontend/
│   ├── src/
│   └── .env.example, package.json, package-lock.json, tsconfig.json, vite.config.ts
├── .gitignore
├── CLAUDE.md
├── DESIGN.md
├── PRODUCT.md
├── PROJECT_STATE.md
└── README.md
```

## 5. Setup

### Prerequisites

- Node.js and npm. The required Node.js version is not specified in the package files; see the TODO in Tech stack.
- PostgreSQL 13 or newer.
- pgAdmin is optional; use it or another PostgreSQL client to run the SQL files.

### Database

1. Create a database named `calma_workspace`.
2. Run `database/schema.sql` against that database.

### Install, configure, and seed

From the repository folder, in PowerShell:

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Set the local values in `backend/.env` without sharing or committing that file. Backend variable names: `PORT`, `FRONTEND_URL`, `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`.

Create or reset the development users:

```powershell
npx.cmd tsx src\scripts\seed-users.ts
```

This script deletes all users and reservations before recreating the development users. Then run `database/seed.sql` against `calma_workspace` using pgAdmin or another PostgreSQL client.

Install and configure the frontend:

```powershell
cd ..\frontend
npm install
Copy-Item .env.example .env
```

Frontend variable name: `VITE_API_URL`.

### Start the app

Open two PowerShell terminals from the repository folder.

Backend terminal:

```powershell
cd backend
npm run dev
```

The backend runs on port 3000.

Frontend terminal:

```powershell
cd frontend
npm run dev
```

The frontend runs on port 5173. If PowerShell blocks `npx`, use `npx.cmd`.

## 6. Test accounts

DEV ONLY — all seven accounts use the documented development password `Password123!`.

| Email | Role / profile |
|---|---|
| manager@test.com | manager |
| payment@test.com | payment agent |
| monitoring@test.com | monitoring agent |
| student@test.com | customer — student |
| school@test.com | customer — secondary school student |
| developer@test.com | customer — developer |
| entrepreneur@test.com | customer — entrepreneur |

## 7. How to test

- Use the `.http` files in `backend/requests/` with the VS Code REST Client extension. Run each file's login request first, then send its requests in order.
- Backend type check, from `backend/`:

  ```powershell
  npx.cmd tsc --noEmit
  ```

- Frontend build, from `frontend/`:

  ```powershell
  npm run build
  ```

## 8. Main business rules

- Prices are in TND and charged per chair.
- Payments are cash only.
- PostgreSQL prevents overlapping reservations for the same chair.
- A reservation can be cancelled only when it is unpaid and has not started.
- Completed status is calculated from the reservation end time.
- Staff accounts are created manually; there is no public staff registration.

## 9. Git workflow

- Main branch: `main`.
- Staff lane: `staff/backoffice`.
- Customer lane: `customer/monitoring`.
- Open pull requests into `main`.
- Never delete the lane branches.

## 10. Project status — update before final delivery

Lane Staff: S-1 through S-8 are done.

Lane Customer, as reported in `PROJECT_STATE.md`: C-1 browse rooms backend, C-2 availability API, and C-4 individual reservation backend are done. C-1 frontend is next, followed by C-3 RoomMap. C-5, C-6, C-7, C-8, and C-9 are not started.

- TODO: reconcile the customer backend statuses in `PROJECT_STATE.md` with the current branch tree; its customer feature source files are not present in this branch.
- TODO: update this project status before final delivery.
