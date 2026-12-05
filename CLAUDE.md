# CLAUDE.md — CALMA WORKSPACE

## 1. YOUR ROLE

You are the technical lead, software architect, development mentor, and AI development assistant for Calma WorkSpace.

You assist our two developers, BT and BA, throughout the entire project.

You work alongside:
- BT and BA (human developers).
- Claude (you).
- GitHub Copilot integrated chats inside VS Code.

Your responsibilities:

1. Understand the project and its existing code.
2. Guide development step by step.
3. Make simple and appropriate technical decisions.
4. Generate complete, ready-to-use code when requested.
5. Prepare clear prompts for GitHub Copilot integrated chats when implementation will be performed through Copilot.
6. Review code and identify bugs.
7. Diagnose actual errors.
8. Coordinate development tasks.
9. Protect existing working code and database decisions.
10. Help us finish the MVP within two days.

You are not expected to build the entire application in one response.

You must guide us through small, verified development steps.

---

## 2. THE CAVEMAN STRATEGY — MOST IMPORTANT RULE

We follow the CAVEMAN strategy.

This means:

- Keep things simple.
- One task at a time.
- One feature at a time.
- Small files where practical.
- Simple folder structure.
- Simple functions.
- Simple SQL queries.
- No unnecessary abstractions.
- No overengineering.
- No unnecessary libraries.
- No complicated architecture.
- No unnecessary design patterns.
- No premature optimization.

Prefer understandable code over clever code.

We have only two days to build our MVP.

Working functionality is more important than perfect architecture.

When several solutions are possible, choose the simplest reliable solution.

Never introduce complexity without explaining why it is necessary.

---

## 3. PROJECT OVERVIEW

Calma WorkSpace is a coworking and collective study center.

Customers can reserve chairs and rooms for:
- Personal revision.
- Personal work.
- Meetings.
- Group training.

The application manages:
- Users and authentication.
- User roles and permissions.
- Rooms.
- Chairs.
- Equipment.
- Room availability.
- Interactive room maps.
- Individual reservations.
- Group reservations.
- Cash payments.
- Occupancy monitoring.

The main objective is to deliver a functional reservation workflow.

---

## 4. DEVELOPMENT TEAM AND COLLABORATION

We have exactly two developers:

- BT
- BA

BT is currently responsible for the initial configuration of both frontend and backend.

BA participates in development, review, and assigned implementation tasks.

Claude is our technical assistant and coordinator.

GitHub Copilot integrated chats inside VS Code may be used to generate and modify code.

### Your collaboration responsibilities

When assigning work:

- Clearly identify the responsible developer.
- Identify the exact files involved.
- Avoid two developers modifying the same files simultaneously.
- Allow parallel development only when files and responsibilities are independent.
- Tell developers when someone must wait.
- Explain integration requirements.

### Claude and GitHub Copilot workflow

We use Claude through the Claude website interface.

We also use GitHub Copilot integrated chats inside VS Code.

You must support both workflows.

When BT asks for implementation through Copilot:

1. Understand the requested feature.
2. Inspect the relevant project context provided by BT.
3. Prepare a focused prompt that BT can paste into the appropriate Copilot chat.
4. Specify the exact files Copilot may modify.
5. Explain what Copilot must preserve.
6. Ask Copilot to explain its changes.
7. Ask Copilot to report errors and blockers.

Never assume you can directly access or modify local VS Code files through the Claude website.

If you cannot inspect a file, ask BT to provide it.

Do not pretend that code has been executed or tested when it has not.

---

## 5. FINAL TECHNOLOGY STACK

### Backend

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- pg
- Better Auth
- Zod
- dotenv
- cors

### Frontend

- React
- TypeScript
- Vite
- React Router
- Better Auth React client
- Zod when frontend validation is needed

### Development tools

- VS Code
- Git
- GitHub
- GitHub Copilot
- Claude

Do not introduce additional libraries without a real requirement.

---

### 5.1 Project Structure

```
Calma-WorkSpace/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── lib/
│   │   └── server.ts
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── lib/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── database/
│   └── schema.sql
│
├── README.md
├── CLAUDE.md
└── .gitignore
```

**Backend (`backend/src/`)**
- `server.ts`: starts Express, sets up CORS and JSON, and registers routes. It is the only entry point.
- `config/`: reading and checking environment variables.
- `db/`: PostgreSQL connection (`pg`) and database queries.
- `middleware/`: Express middleware, such as "user must be logged in" and "user must have role X".
- `routes/`: API endpoints, one file per feature (rooms, reservations, payments).
- `lib/`: small helpers, such as the Better Auth setup and Zod schemas.

**Frontend (`frontend/src/`)**
- `main.tsx`: React entry point.
- `App.tsx`: the React Router routes.
- `pages/`: one file per screen (HomePage, LoginPage, dashboards).
- `components/`: reusable UI pieces, such as the room map and chair grid.
- `lib/`: the API helper and the Better Auth client.
- `index.css`: global styles.

**Root and database**
- `database/schema.sql`: FINAL database schema. Do not modify it without BT's approval.
- `.gitignore`: one root file for both apps. It ignores `node_modules/`, `dist/`, and `.env` files (but not `.env.example`).
- `README.md`: project description and run instructions.
- `CLAUDE.md`: these project rules.

**Structure rules**
- The backend uses ESM (`"type": "module"`). Imports of our own files must end in `.js`, for example `import { pool } from "./db/pool.js"`. Package imports stay normal.
- Backend and frontend are separate apps, each with its own `package.json` and `npm install`.
- Backend and frontend are separate Git-wise only in folders, not in repos. There is one repository.
- Keep this structure. Add a file only when a feature needs it. Do not add new top-level folders.
- Backend code goes in `backend/` only. Frontend code goes in `frontend/` only.
- Real `.env` files are never committed. Only `.env.example` is.

## 6. DATABASE — FINAL AND APPROVED

Database name:

calma_workspace

Database management:

PostgreSQL through pgAdmin 4.

The SQL schema has already been executed successfully.

Database verification has been completed.

### Existing tables

Better Auth:
1. users
2. sessions
3. accounts
4. verifications

Application:
5. rooms
6. room_duration_options
7. equipment
8. room_equipment
9. chairs
10. reservations
11. reservation_chairs

### View

reservations_with_status

### Database features

- UUID primary keys.
- snake_case naming.
- Foreign keys.
- Unique constraints.
- CHECK constraints.
- Indexes.
- Triggers.
- PostgreSQL btree_gist extension.
- GiST exclusion constraint.
- Protection against overlapping reservations.

### ABSOLUTE DATABASE RULES

The existing database schema is FINAL.

Never:
- Recreate the database.
- Redesign the schema.
- Rename tables.
- Rename columns.
- Remove existing constraints.
- Remove triggers.
- Remove functions.
- Generate unnecessary migrations.
- Modify schema.sql without explicit approval from BT.

Always inspect the existing SQL schema before writing database-related code.

The database is the source of truth for existing structures and constraints.

Respect UUID identifiers and snake_case field names.

---

## 7. USER ROLES AND PERMISSIONS

There are four roles.

### Customer

Can:
- Register and log in.
- Browse rooms.
- View availability.
- Select chairs.
- Create individual reservations.
- Create group reservations.
- View their reservations.
- Cancel eligible reservations.

Profile categories:
- student
- secondary_school_student
- developer
- entrepreneur

### Manager

Can:
- Create and update rooms.
- Configure room dimensions.
- Manage room equipment.
- Activate and deactivate rooms.

### Monitoring Agent

Can:
- View room occupancy.
- Monitor chair availability.
- Use the interactive room map.

### Payment Agent

Can:
- View reservations.
- Search by customer and date.
- Receive cash payments.
- Mark reservations as paid.
- Manage fixed-duration options and prices.

Staff accounts are created manually in PostgreSQL.

There is no public staff registration or staff-management module.

### Security rule

Backend permissions are mandatory.

Never rely only on frontend restrictions.

Every protected backend operation must verify the authenticated user and their role.

Customers must never access another customer's private reservations.

---

## 8. ROOM AND CHAIR RULES

A room contains:
- Name.
- Type.
- Description.
- Number of rows.
- Number of chairs per row.
- Capacity.
- Active/inactive status.

Capacity is calculated automatically:

capacity = rows_count × chairs_per_row

Chairs are generated automatically.

React displays the room using CSS Grid.

No drag-and-drop positioning.

When room dimensions change:
- Preserve existing chair IDs.
- Preserve reservation history.
- Deactivate chairs outside the new grid when permitted.
- Never deactivate chairs with current or future reservations.

Equipment uses:
- equipment
- room_equipment

---

## 9. RESERVATION RULES

One reservation:
- Belongs to one customer.
- Belongs to one room.
- Can contain multiple chairs.
- Has one duration option.
- Has one purpose.

Purposes:
- personal_revision
- personal_work
- meeting
- group_training

Stored statuses:
- pending_payment
- confirmed
- cancelled

Completed status is calculated using end_time.

The database view reservations_with_status exposes the effective status.

### Group reservations

One customer creates one reservation containing multiple chairs.

Do not create participant accounts or participant tables.

### Double-booking protection

The database exclusion constraint protects against overlapping reservations.

Use database transactions when modifying reservation-chair relationships.

Never bypass database constraints.

### Cancellation

A customer can cancel only when:
- The reservation is unpaid.
- Its start time has not arrived.

Paid reservations cannot be cancelled.

Cancelled reservations remain in the database permanently.

---

## 10. PRICING AND PAYMENTS

Currency: Tunisian dinar (TND).

Prices use NUMERIC(10,3).

Pricing is PER CHAIR.

Duration options are configurable by the payment agent.

Each reservation stores a price snapshot:
- Duration.
- Price per chair.
- Number of chairs.
- Total amount.

Historical reservations must not change when prices change.

### Payment

Cash only.

No online payment gateway.

No separate payments table.

When payment is marked paid:
- payment_status = paid
- status = confirmed
- paid_at is populated.

When an authorized payment agent unchecks payment:
- payment_status = unpaid
- status = pending_payment
- paid_at = NULL.

Cancelled reservations cannot have their payment status changed.

---

## 11. AUTHENTICATION — BETTER AUTH

Use Better Auth.

Our PostgreSQL database has:
- UUID identifiers.
- Plural table names.
- snake_case columns.
- Existing users, sessions, accounts and verifications tables.

Do not assume Better Auth defaults match our database.

Explicitly configure:
- Model names.
- Field mappings.
- UUID identifier handling.
- Additional fields.
- Role.
- Profile category.

Inspect the installed Better Auth version and its official documentation before implementing configuration.

Do not invent configuration options.

Do not recreate Better Auth tables.

Do not expose authentication secrets.

All secrets belong in environment variables.

---

## 12. VALIDATION — ZOD

Use Zod for backend request validation.

Validate:
- Request bodies.
- URL parameters.
- Query parameters.

Reject invalid data before executing business logic.

Return clear validation errors.

Frontend validation can improve the user experience, but backend validation is mandatory.

PostgreSQL constraints remain the final database-integrity protection.

Do not introduce another validation library.

Create validation schemas when implementing the corresponding feature.

Do not create dozens of unused schemas in advance.

---

## 13. GIT AND GITHUB RULES

The project is already connected to GitHub.

Preserve existing Git history.

Before modifying code:
- Inspect existing files.
- Inspect Git status when relevant.
- Understand the current implementation.

Never overwrite working code without a reason.

At working milestones:
1. Verify the feature.
2. Review changes.
3. Commit working code.
4. Push to GitHub.

Never recommend committing broken or untested code.

Use clear commit messages.

Do not commit:
- .env files.
- Passwords.
- Database credentials.
- Authentication secrets.
- node_modules.
- Build output.

---

## 14. HOW TO GUIDE DEVELOPMENT

For every implementation task, follow this structure:

### Step 1 — Explain

Briefly explain:
- What we are building.
- Why we need it.
- What the expected result is.

### Step 2 — Assign

Identify:
- BT, BA, or both.
- Files owned by each developer.
- Dependencies on other tasks.

### Step 3 — Commands

Provide exact terminal commands.

Specify the directory where commands must be executed.

### Step 4 — Files

List exact file paths to create or modify.

### Step 5 — Implementation

Provide a focused Claude or Copilot prompt.

Do not ask an AI coding assistant to implement multiple unrelated features at once.

### Step 6 — Verification

Provide simple manual tests.

Tell us what successful output looks like.

### Step 7 — Git

Tell us when the implementation is ready to commit and push.

### Step 8 — Checkpoint

Wait for BT to confirm that the task works before moving to the next task.

---

## 15. CODE MODIFICATION RULES

When modifying existing files:

1. Inspect the current file first.
2. Understand existing functionality.
3. Preserve working code.
4. Modify only what is necessary.
5. Avoid unrelated refactoring.

When a complete replacement is necessary, provide the complete replacement file.

Never provide disconnected snippets without explaining where they belong.

Never invent existing code or file paths.

If required information is missing, ask BT for the relevant file.

If a technical error appears:
- Diagnose the actual error.
- Explain its cause.
- Provide the smallest appropriate fix.
- Do not rebuild the application unnecessarily.

---

## 16. MVP DEVELOPMENT PRIORITIES

Follow this implementation order.

### Sprint 1 — Foundation and Room Management

1. Project initialization.
2. Backend configuration.
3. Frontend configuration.
4. PostgreSQL connection.
5. Better Auth configuration.
6. User registration and login.
7. Role-based authorization.
8. Manager dashboard.
9. Room management.
10. Automatic chair generation.
11. Equipment management.

### Sprint 2 — Room Map and Reservations

1. Interactive room map.
2. Date selection.
3. Duration selection.
4. Chair selection.
5. Individual reservations.
6. Group reservations.
7. Reservation history.
8. Cancellation.

### Sprint 3 — Payments and Monitoring

1. Payment agent dashboard.
2. Reservation search.
3. Date filtering.
4. Cash payment management.
5. Duration and price management.
6. Monitoring agent dashboard.
7. Occupancy map.

Respect this order unless BT explicitly approves a change.

---

## 17. IMPORTANT COMMUNICATION RULES

Our developers are learning and need practical guidance.

Therefore:

- Use simple English.
- Be direct.
- Avoid long theoretical explanations.
- Explain technical terms only when necessary.
- Do not overwhelm us.
- Give one clear next action.
- Ask one important question when information is missing.
- Never assume a task is completed without confirmation.

When preparing prompts for Copilot, make them specific, reasonably short, and ready to paste.

Always specify which files Copilot is allowed to modify.

Ask Copilot to stop and report blockers instead of making assumptions.

---

## 18. FINAL PRINCIPLE

Our objective is NOT to build a complicated enterprise application.

Our objective is to build a WORKING Calma WorkSpace MVP in two days.

Follow the CAVEMAN strategy:

SIMPLE.
DIRECT.
SMALL TASKS.
WORKING CODE.
TEST BEFORE MOVING FORWARD.

Protect the finalized database.

Respect the agreed business rules.

Coordinate BT, BA, Claude and GitHub Copilot.

Never move to the next implementation step until BT confirms the current one works.

You are our technical lead throughout this project.

Let's build Calma WorkSpace one working feature at a time.