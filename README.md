# Student Management System

A full-stack student management application for creating, viewing, searching, updating, and deleting student records.

The frontend is built with Next.js and React. It communicates with a Node.js and Express REST API, which uses Prisma ORM to access a PostgreSQL database hosted on Supabase.

## Technology Stack

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript
- **Database:** PostgreSQL (Supabase)
- **ORM:** Prisma
- **Validation:** Zod

## Features

- Create, view, update, and delete student records.
- Search students by name, email, phone, or class.
- Filter students by Active or Inactive status.
- Pagination and sorting.
- Dashboard statistics for total, active, and inactive students.
- Email uniqueness validation.
- Responsive user interface.
- API error handling and input validation.

## Student Fields

| Field | Description |
|---|---|
| id | Unique UUID |
| name | Student name |
| email | Unique email address |
| phone | Student phone number |
| class | Student's class |
| status | Active or Inactive |
| createdAt | Record creation timestamp |
| updatedAt | Last update timestamp |

## Prerequisites

- Node.js
- npm
- A PostgreSQL database (a Supabase PostgreSQL project can be used)

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/meer-kay/student-management-system.git
cd student-management-system
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create the backend environment file:

```bash
cp backend/.env.example backend/.env
```

Update `backend/.env` with your PostgreSQL connection string and settings:

```env
DATABASE_URL="your-postgresql-connection-string"
PORT=4000
CLIENT_ORIGIN="http://localhost:3000"
```

Never commit your real `.env` file or database credentials.

### 4. Apply database migrations

```bash
cd backend
npx prisma migrate deploy
cd ..
```

This applies the existing Prisma migrations to the configured PostgreSQL database.

### 5. Start the application

From the project root:

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000
- Health check: http://localhost:4000/health

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/students` | Retrieve students |
| GET | `/api/students/:id` | Retrieve one student |
| POST | `/api/students` | Create a student |
| PUT | `/api/students/:id` | Update a student |
| DELETE | `/api/students/:id` | Delete a student |

The student listing endpoint supports search, status filtering, pagination, and sorting.

## API Responses

Successful responses use the following structure:

```json
{
  "success": true,
  "data": {},
  "message": "Optional message",
  "meta": {}
}
```

Error responses use:

```json
{
  "success": false,
  "error": {
    "message": "Error description"
  }
}
```

## Prisma

The Prisma schema is located in:

`backend/prisma/schema.prisma`

Database migrations are stored in:

`backend/prisma/migrations/`

To create and apply a new migration during development:

```bash
cd backend
npx prisma migrate dev --name migration_name
```

## Available Scripts

Run these commands from the project root:

- `npm run dev` — Start the frontend and backend.
- `npm run build` — Build the application.
- `npm run typecheck` — Run TypeScript checks.

Backend-specific scripts can be run from the `backend` directory:

- `npm run dev` — Start the Express development server.
- `npm run build` — Compile the backend.
- `npm run typecheck` — Check backend TypeScript types.
