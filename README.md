# Student Management System

A registrar desk for student records. The Next.js interface talks to an Express API, and the API reads and writes a Supabase Postgres database.

## Stack

- Frontend: Next.js, React, TypeScript, Radix UI
- Backend: Node.js, Express
- Database: Supabase
- Client: `@supabase/supabase-js`

## Setup

1. Create a Supabase project.
2. In the SQL editor, run `supabase/migrations/20261202120000_create_students.sql`.
3. Optional: run `supabase/seed.sql` for ten sample students.
4. Copy the environment file and add the project URL and service role key.

```bash
cp .env.example backend/.env
```

The service role key stays in `backend/.env`. The browser only calls the Express API.

5. Install and start both apps.

```bash
npm install
npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:4000

`GET /health` reports whether Supabase credentials are present.

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/students` | List students. Supports `search`, `status`, `page`, `limit`, `sortBy`, `sortOrder`. |
| GET | `/api/students/:id` | Fetch one student. |
| POST | `/api/students` | Create a student. |
| PUT | `/api/students/:id` | Update a student. |
| DELETE | `/api/students/:id` | Delete a student. |

List responses include pagination and unfiltered totals for all, active, and inactive students. Search and status filters run in Supabase.

Successful responses use `{ success, data, message?, meta? }`. Errors use `{ success: false, error: { message, details? } }`.

## Student fields

`id`, `name`, `email`, `phone`, `class`, `status` (`Active` or `Inactive`), `createdAt`, `updatedAt`.

Email is stored in lowercase and must be unique.

## Scripts

- `npm run dev` starts the API and the web app
- `npm run build` compiles both packages
- `npm run typecheck` runs TypeScript in both packages
