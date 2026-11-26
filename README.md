# LeadBot

LeadBot is a full-stack, AI-powered lead-generation chatbot built with Next.js, Supabase, and Google Gemini.

Business owners create a branded chatbot, upload a knowledge base, and review captured leads, conversations, and human handoff requests from a dashboard. Visitors must authenticate and confirm their email before chatting.

## Features

- Supabase email/password authentication and protected routes
- One chatbot workspace per business account
- Custom chatbot name, welcome message, brand color, and image
- PDF, DOCX, and TXT knowledge-base uploads
- Gemini embeddings and vector similarity search for grounded answers
- Conversation history with lead-capture and human-handoff tools
- Dashboard views for leads, conversations, documents, and human requests
- Optional Resend email notifications for human handoff requests
- Row Level Security for business, visitor, document, and conversation data

## Tech stack

- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Supabase Auth, PostgreSQL, Storage, and pgvector
- Google Gemini
- Resend

## Prerequisites

- Node.js 20 or newer
- npm
- A Supabase project
- A Google Gemini API key
- A Resend API key only if human-request email notifications are required

## Local setup

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Create `.env.local` in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<supabase-publishable-key>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000

   SUPABASE_SERVICE_ROLE_KEY=<supabase-service-role-key>
   GEMINI_API_KEY=<gemini-api-key>
   GEMINI_CHAT_MODEL=gemini-3.5-flash-lite

   RESEND_API_KEY=<resend-api-key>
   RESEND_FROM_EMAIL=LeadBot <onboarding@resend.dev>
   ```

   `GEMINI_CHAT_MODEL` and the Resend variables are optional. When omitted, LeadBot uses `gemini-3.5-flash-lite`, skips handoff email notifications, and uses `LeadBot <onboarding@resend.dev>` as the sender.

   Keep `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `RESEND_API_KEY`, and `RESEND_FROM_EMAIL` private. Never prefix server-only values with `NEXT_PUBLIC_`.

3. Apply the migrations in [`supabase/migrations/`](./supabase/migrations/) to the Supabase database in numerical order:

   - `001_initial_schema.sql` creates the application tables, indexes, pgvector extension, and RLS policies.
   - `002_public_chatbot_lookup.sql` adds public chatbot lookup functions.
   - `003_match_document_chunks.sql` adds vector context retrieval for the chat service.
   - `004_chatbot_images.sql` creates the public `chatbot-images` storage bucket and image policies.

   Use the Supabase SQL Editor or another migration workflow. The SQL Editor will require the project to have pgvector enabled.

4. Create a private Supabase Storage bucket named `business-documents`. Configure RLS or storage policies so that:

   - authenticated business owners can upload to their own `<business-id>/` folder
   - authenticated business owners can download and delete their own documents

   LeadBot sends document uploads directly from the browser and processes them through a server action.

5. Configure Supabase Auth URL settings:

   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/confirm`

   For a deployed app, use the deployed public origin for both settings and set `NEXT_PUBLIC_SITE_URL` to that origin.

6. Start the app:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

   In PowerShell, use `npm.cmd run dev` if `npm.ps1` is blocked by execution policy.

## Usage

1. Register a business owner account and confirm its email.
2. Open `/dashboard` and create a business workspace.
3. Configure the chatbot name, welcome message, primary color, and optional image.
4. Upload up to 10 PDF, DOCX, or TXT documents, with a 5 MB limit per file.
5. Open `/chat/{slug}` and share that URL with visitors.
6. Review captured leads, conversations, and human requests in the dashboard.

## Available routes

| Route | Purpose |
| --- | --- |
| `/` | Product landing page |
| `/register` | Create a business owner account |
| `/check-email` | Email confirmation instructions |
| `/auth/confirm` | Confirm a Supabase authentication link |
| `/login` | Sign in |
| `/dashboard` | Create or manage the chatbot workspace |
| `/chat/{slug}` | Public chatbot page for a business |
| `/api/chat` | Get chat history or send a visitor message |

## NPM scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project layout

- `app/` — Next.js App Router entrypoints
- `frontend/pages/` — Page implementations
- `frontend/components/` — Chat and dashboard components
- `frontend/styles/` — Global application styles
- `frontend/supabase/` — Browser Supabase client
- `backend/actions/` — Server actions for authentication and data updates
- `backend/api/` — Chat API handlers
- `backend/auth/` — Authentication callback handling
- `backend/chat/` — Gemini answer generation, embeddings, and context retrieval
- `backend/documents/` — Document extraction, chunking, and embeddings
- `backend/email/` — Human-request email notifications
- `backend/services/` — Dashboard and chat page data loading
- `backend/supabase/` — Server, admin, and proxy Supabase clients
- `proxy.ts` — Session refresh proxy
- `supabase/migrations/` — Database schema and security policies
