# Deployment Guide

This guide deploys the Curriculum Tracker as a static site on Vercel, with Supabase for authentication and the database. The deployed app talks to Supabase directly. There are no serverless functions.

## Prerequisites

- A Vercel account (https://vercel.com)
- A Supabase account (https://supabase.com)
- The repository on GitHub, connected to Vercel

## Step 1: Create a Supabase Project

1. Sign in at https://supabase.com and click **New Project**.
2. Fill in:
   - **Name**: `curriculum-tracker` (or any name)
   - **Database Password**: a strong password (save it)
   - **Region**: the one closest to your users
3. Click **Create new project** and wait about 2 minutes for it to provision.

## Step 2: Create the Schema

1. In the project, open **SQL Editor** → **New query**.
2. Paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.

> **Existing project?** Don't re-run `schema.sql`. Apply any files in [`supabase/migrations/`](supabase/migrations/) that you haven't run yet, in order, **before** deploying the code that depends on them.

This creates the `subjects` and `config` tables, enables RLS on both, and adds policies so each user can access only their own rows.

> **Upgrading an older single-user database?** If your tables were created from `api/init-db.sql` (where `config` has an `id = 1` row and `subjects` has no `user_id`), you need to migrate them. Add `user_id UUID REFERENCES auth.users(id)` to `subjects`, rebuild `config` with `user_id` as its primary key, assign existing rows to your user, and then run the RLS section of `supabase/schema.sql`.

## Step 3: Configure Authentication

1. Go to **Authentication** → **Providers** and make sure **Email** is enabled.
2. Optional: under **Authentication** → **Sign In / Providers**, turn off **Confirm email** if you want sign-up to log users in immediately (handy for testing).
3. Under **Authentication** → **URL Configuration**, set **Site URL** to your production URL (e.g., `https://your-app.vercel.app`) so confirmation emails link to the right place. Add `http://localhost:5173` to **Redirect URLs** for local development.

## Step 4: Get Supabase Credentials

Open **Project Settings** → **API** and copy:
- **Project URL** (`https://xxxxx.supabase.co`)
- **anon public** key

The anon key is safe to ship to browsers because RLS protects the data. **Never** use the `service_role` key in this app.

## Step 5: Configure Vercel Environment Variables

In the Vercel Dashboard → your project → **Settings** → **Environment Variables**, add:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | Your Supabase Project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon public key |

Enable them for **Production**, **Preview** and **Development**.

> The client also accepts `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (see `vite.config.ts` `envPrefix`), which is useful if you created the project through Vercel's Supabase integration. You only need one pair.

Vite builds these values into the bundle, so **redeploy after changing them**.

## Step 6: Deploy

### Automatic (recommended)
Push to `master` and Vercel builds and deploys:
```bash
git push origin master
```

### Manual
```bash
npm i -g vercel
vercel --prod
```

`vercel.json` sets the framework to Vite, the build command to `npm run build` and the output directory to `dist`.

## Step 7: Verify

1. Open the deployed URL. You should see the sign-in screen.
2. Sign up (and confirm the email if that's enabled), then sign in.
3. The default curriculum should load. Edit a grade, wait a second, and reload: the change should still be there.
4. Toggle dark mode and change the student name, then reload to confirm they were saved.
5. In Supabase → **Table Editor**, check that the new rows have your `user_id`.

## Troubleshooting

### Blank page or "Invalid URL" error
The env vars are missing from the build. Add them in Vercel and redeploy.

### Signed in but no data, or saves fail
- Check the browser console for Supabase errors.
- `new row violates row-level security policy`: the database probably still has the old global key (see the next item), or the policies are missing.
- Make sure the tables have a `user_id` column. Older single-user schemas don't.
- **Do not disable RLS.** That would expose every user's data.

### Second user's saves fail
Your database still uses the old global key on `subjects.id`. Run [`supabase/migrations/002_subjects_composite_pk.sql`](supabase/migrations/002_subjects_composite_pk.sql).

### Confirmation email links to localhost
Set the **Site URL** in Supabase (Step 3).

### Build failures
Check the Vercel build logs, then run `npm run build` locally to reproduce. Run `npm run lint` too, since it can surface problems.

## Cost

- **Vercel Hobby**: free for personal static sites.
- **Supabase Free**: 500 MB database, plenty for this app. Free projects pause after a week without activity. Restore yours from the dashboard if it pauses.

## Next Steps

- Custom domain
- Vercel Analytics
- Supabase backups (on paid plans) or periodic exports of your data

---
[ **Back to README** ](README.md) | [ **Quick Reference** ](QUICK_REFERENCE.md) | [ **Project Setup** ](PROJECT_SETUP.md) | [ **Architecture** ](ARCHITECTURE.md)
