# Local Development Guide

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root:
   ```bash
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```
   The `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` names also work. `.env.local` is git-ignored.
3. Make sure your Supabase project has the schema from [`supabase/schema.sql`](supabase/schema.sql).

## Running Locally

```bash
npm run dev       # Vite dev server with HMR → http://localhost:5173
npm run build     # Production build into dist/
npm run preview   # Serve the production build locally
npm run lint      # ESLint
```

There's no local backend. The dev server serves the React app, which connects straight to your Supabase cloud project, so local and production can share the same database and accounts.

## How It Fits Together

- Vite reads `.env.local` and exposes variables with the `VITE_` / `NEXT_PUBLIC_` prefix to the browser.
- `src/lib/supabase.ts` creates the client from those variables.
- `AuthContext` restores the session. Until you sign in, you only see the `Auth` screen.
- After sign-in, `ConfigContext` and `SubjectContext` load your rows. Edits auto-save after 1 second.

## Tips

- **Testing sign-up quickly**: turn off **Confirm email** in Supabase → Authentication, or confirm users by hand in the dashboard.
- **Starting over with the default curriculum**: delete your rows from `subjects` in the Supabase Table Editor and reload. An empty account gets `server/data/curriculum.json` again.
- **Signing out**: there's no button yet. Run `localStorage.clear()` in the browser console and reload, or call `supabase.auth.signOut()`.

## Troubleshooting

### Port already in use
Vite picks the next free port (5174, ...) and prints it in the terminal.

### Env changes not picked up
Restart `npm run dev` after editing `.env.local`.

### Requests failing or no data
1. Check that `.env.local` exists and the URL and key are correct.
2. Make sure the Supabase project isn't paused.
3. Make sure you're signed in. Unauthenticated requests return nothing under RLS.
4. Check the console for `row-level security` errors. Re-run `supabase/schema.sql` if the policies or `user_id` columns are missing.

Do **not** disable RLS to work around these errors.

### Legacy scripts
`scripts/check-supabase-data.js` and `scripts/remigrate-with-prerequisites.js` come from the single-user era. They read `SUPABASE_URL` / `SUPABASE_ANON_KEY` from `.env`, don't sign in, and don't set `user_id`, so RLS blocks them now.

---
[ **Back to README** ](README.md) | [ **Quick Reference** ](QUICK_REFERENCE.md) | [ **Project Setup** ](PROJECT_SETUP.md) | [ **Architecture** ](ARCHITECTURE.md)
