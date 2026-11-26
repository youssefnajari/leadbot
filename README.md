# Leadbot

Leadbot is a chatbot lead-generation app. It provides Supabase-backed account registration and login, a dashboard for configuring business chatbots and managing documents, and a Gemini-powered chat experience for visitors.

The database schema includes tables for businesses, visitors, documents, conversations, messages, leads, and human requests. Row Level Security (RLS) is enabled in the initial migration. Visitors must register and confirm their email before chatting.

## Requirements

- Node.js and npm
- A Supabase project
- A Google Gemini API key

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
   SUPABASE_SERVICE_ROLE_KEY=<your-supabase-service-role-key>
   GEMINI_API_KEY=<your-gemini-api-key>
   # Optional; defaults to gemini-3.5-flash-lite
   GEMINI_CHAT_MODEL=gemini-3.5-flash-lite
   # Optional; enables human-request email notifications
   RESEND_API_KEY=<your-resend-api-key>
   # Optional; defaults to LeadBot <onboarding@resend.dev>
   RESEND_FROM_EMAIL=LeadBot <your-verified-sender@example.com>
   ```

   Use the Supabase project's publishable key. Keep `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, and Resend credentials server-side; never put them in a `NEXT_PUBLIC_*` variable. `GEMINI_CHAT_MODEL` can be omitted to use the default.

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
| `/chat/{slug}` | Register/sign in as a visitor and chat with a business |
| `/api/chat` | Send chat messages and retrieve recent conversation history |

New accounts must confirm their email before using the dashboard or chatting.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Project layout

- `app/` — Next.js pages, chatbot and API routes, and server actions
- `lib/chat/` — Gemini chat generation, embeddings, and document retrieval
- `lib/email/` — Human-request email notifications
- `utils/supabase/` — Supabase browser, server, and session clients
- `proxy.ts` — Refreshes the Supabase session for incoming requests
- `supabase/migrations/` — Database schema and RLS policies
