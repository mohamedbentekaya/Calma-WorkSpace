# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Existing implementation: React, TypeScript, Vite, React Router, and Better Auth React client on the frontend; Node.js, Express, TypeScript, PostgreSQL, pg, Zod, and dotenv on the backend.

## Users

The product serves customers and staff equally.

- Customers: register and sign in, browse rooms, select chairs, create individual or group reservations, review their reservations, and cancel eligible unpaid reservations.
- Managers: manage rooms, room dimensions, chairs, equipment, and room activation.
- Payment agents: view reservations, search reservations, configure duration options and prices, and mark cash payments paid or unpaid.
- Monitoring agents: view occupancy and room chair availability on a read-only room map.

## Product Purpose

Calma WorkSpace is a coworking and collective study center application for managing chairs and rooms and completing a reservation workflow.

Success means a customer can select an active room, choose available chairs for a valid time and duration, create a reservation, and a payment agent can record cash payment while monitoring reflects the resulting occupancy.

## Positioning

Calma WorkSpace connects room capacity, chair-level availability, reservation history, cash payment state, and occupancy monitoring in one role-based application for the center.

## Operating Context

The application supports separate role dashboards and protected workflows for manager, payment agent, customer, and monitoring agent users.

Reservations use a selected date and start hour, a room duration option, and a purpose. Chair availability distinguishes available chairs, chairs reserved for the selected time, and chairs inside a running reservation.

The database is PostgreSQL and is the final source of truth for room dimensions, chair state, reservation overlaps, payment status, and cancellation rules.

## Capabilities and Constraints

- Customers can reserve chairs and rooms for personal revision, personal work, meetings, and group training.
- Managers and payment agents work from staff accounts created outside public registration.
- Public registration is for customers and requires a profile category.
- Prices are TND, stored with three decimal places, and calculated per chair.
- Cash payment is recorded through payment status; no payment gateway is included.
- The MVP uses plain frontend API calls and existing project layers. It does not add an ORM or data-query library.
- Chair and reservation identifiers are UUIDs; the database schema is final and must not be recreated or redesigned.
- Backend role checks and database constraints are mandatory; frontend route protection is not security.

## Brand Commitments

- Product name: Calma WorkSpace.
- The MVP favors simple, direct, beginner-friendly interfaces and working behavior over unnecessary architecture or visual complexity.
- The project uses the English labels and terminology already defined in the repository.

## Evidence on Hand

- Product and workflow documentation: [CLAUDE.md](CLAUDE.md), [PROJECT_STATE.md](PROJECT_STATE.md)
- Approved database source: [database/schema.sql](database/schema.sql)
- Seed users and reservation scenarios: [database/seed.sql](database/seed.sql)
- Existing role routes and frontend structure: [frontend/src/App.tsx](frontend/src/App.tsx)

No fabricated customer testimonials, logos, marketing claims, or measured business outcomes are on hand.

## Product Principles

- Protect the database and reservation rules before adding presentation.
- Keep features small and verify backend behavior before frontend implementation.
- Reuse the established room/reference slice and project layer pattern for each feature.
- Keep staff and customer workflows separated by role and file ownership.
- Favor readable code and direct user actions in the MVP.
