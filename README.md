# MUSAKI Artist Academy — Fresh Rebuild

A clean rebuild with a mobile-first interface, separate server and browser code, and no npm package dependencies. Requires Node.js 18+.

## Run locally

1. Copy `.env.example` to `.env` (or set the variables in your hosting provider).
2. Install no packages; run `node server.js`.
3. Open `http://localhost:3000`.

The server reads environment variables supplied by your terminal/host. Node does not automatically load `.env`; on Render, add the values under **Environment**.

## Required services

Create a Supabase project and set:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `OWNER_EMAIL` (exact email of the owner account)

Run `supabase/schema.sql` in Supabase SQL Editor. Enable Email authentication. Email confirmation can be enabled in Supabase Auth settings. Configure the site's deployed URL under Supabase Auth URL Configuration. Google sign-in can be enabled in Supabase after Google OAuth credentials are configured; this build currently provides email/password sign-in and password reset.

For AI chat, lesson generation and artwork feedback, set `OPENAI_API_KEY` on the server. Never put the service-role key or OpenAI key in browser files.

## Deploy on Render

- New Web Service, connect this project repository.
- Runtime: Node
- Build command: `npm install` (no external packages are required)
- Start command: `npm start`
- Add the environment variables above in Render's Environment section.

## Included

- Email/password sign-in, account creation and password reset.
- Home dashboard, AI lessons, artist chat, artwork feedback, art library.
- All Chats and New Chat; chat history stored in Supabase.
- Settings with General Settings, Customize and Owner Settings.
- Theme, accent color and wallpaper selection; device gallery opens only after Add / Change Wallpaper is tapped.
- Masagi Panel with user list, recent chat activity and analytics.
- Owner endpoints independently verify the Supabase session and exact `OWNER_EMAIL` on the server.

## Important setup note

The website cannot authenticate real accounts, save cloud chats, or call AI until the Supabase and OpenAI environment values are configured. The health endpoint is `GET /api/health`.
