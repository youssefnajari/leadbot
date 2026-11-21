# Leadbot

Leadbot is an early-stage chatbot lead-generation app. It currently provides Supabase-backed account registration and login, plus a dashboard for creating a business and configuring its chatbot name, welcome message, and primary color.

The database schema includes tables for businesses, visitors, documents, conversations, messages, leads, and human requests. Row Level Security (RLS) is enabled in the initial migration.

> **Current limitation:** The dashboard can generate and copy a public chatbot URL at `/chat/{slug}`, but this repository does not yet include the public chat route.

## Requirements

- Node.js and npm
- A Supabase project

## Setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create a `.env.local` file in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<your-supabase-publishable-key>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```

   Use the Supabase project's publishable key. Do not put a `service_role` key in a `NEXT_PUBLIC_*` variable.

3. Apply [`supabase/migrations/001_initial_schema.sql`](./supabase/migrations/001_initial_schema.sql) to your Supabase database, for example through the Supabase SQL Editor.

4. In Supabase Auth settings, set the local site URL to `http://localhost:3000` and allow the redirect URL `http://localhost:3000/auth/confirm`. For deployment, configure the corresponding production URLs and set `NEXT_PUBLIC_SITE_URL` to the app's public origin.

5. Start the development server:

   ```bash
   npm run dev
   ```

   In PowerShell, if script execution policy blocks `npm.ps1`, run `npm.cmd run dev`.

Open [http://localhost:3000](http://localhost:3000).

## Available routes

| Route | Purpose |
| --- | --- |
| `/` | Starter home page |
| `/register` | Create an account |
| `/check-email` | Confirmation-email instructions |
| `/auth/confirm` | Verify the Supabase email link |
| `/login` | Sign in |
| `/dashboard` | Create a business or update chatbot settings |

New accounts must confirm their email before using the dashboard.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Project layout

- `app/` — Next.js pages, the email-confirmation route, and server actions
- `utils/supabase/` — Supabase browser, server, and session clients
- `proxy.ts` — Refreshes the Supabase session for incoming requests
- `supabase/migrations/` — Database schema and RLS policies
