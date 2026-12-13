# Quick Reference Guide

## 🚀 For New AI Context

**IMPORTANT**: This is a **frontend-only** React app. It talks **directly to Supabase** (Auth + PostgreSQL with RLS). There are **no** serverless functions, no Express server and no `dev:vercel` script.

### Tech Stack
- **Frontend**: React 19 + TypeScript + Vite 7 + Tailwind CSS v4
- **Auth**: Supabase Auth (email/password)
- **Database**: Supabase PostgreSQL + Row Level Security
- **Hosting**: Vercel (static)
- **State**: React Context (`AuthContext`, `ConfigContext`, `SubjectContext`)

### Database Tables (see `supabase/schema.sql`)

**`subjects`**
- `id` (TEXT): course code
- `user_id` (UUID): → `auth.users`
- primary key `(user_id, id)`
- `name`, `credits`, `semester`, `grade` (REAL, nullable)
- `status` (TEXT): `completed` | `in-progress` | `missing` | `current`
- `completed` (BOOLEAN), `order_index` (INTEGER)
- `prerequisites` (TEXT[])

**`config`**
- `user_id` (UUID, PK): → `auth.users`
- `dark_mode`, `student_name`, `show_prerequisite_lines`

RLS on both tables: `auth.uid() = user_id`.

### Supabase Calls in the Code
- `supabase.auth.signInWithPassword` / `signUp` (`components/Auth.tsx`)
- `supabase.auth.getSession` / `onAuthStateChange` / `signOut` (`contexts/AuthContext.tsx`)
- `from('subjects').select('*').order('order_index')`, plus delete-missing (filtered by `user_id`) and `upsert(..., { onConflict: 'user_id,id' })` (`lib/storage.ts`)
- `from('config').select(...).eq('user_id', ...).maybeSingle()` and `upsert(..., { onConflict: 'user_id' })` (`lib/configStorage.ts`)

### Environment Variables

In `.env.local` (local) and in the Vercel dashboard (production):
```bash
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```
The `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` names also work.

### Commands
```bash
npm run dev       # Local dev at http://localhost:5173
npm run build     # Production build (no type-check; use `npx tsc -b`)
npm run preview   # Preview the build
npm run lint      # ESLint
```

### File Structure
```
/supabase/schema.sql      # Current schema + RLS (new projects)
/supabase/migrations/     # Upgrades for existing projects
/api/*.sql                # Legacy single-user migrations only
/server/data/curriculum.json  # Default curriculum for new accounts
/scripts/*.js             # Legacy scripts (blocked by RLS)
/src
  /components             # UI (Auth, SubjectCard, SemesterListView, ...)
  /contexts               # Auth, Config, Subject state
  /lib                    # supabase client + storage adapters
  /data.ts                # Semester list + reference prerequisite map
  /types.ts               # Subject, StudentData, SubjectStatus
/vercel.json              # Static Vite build config
```

### Key Behaviors
1. **Auth gate**: `App.tsx` shows `<Auth />` until there's a user. The data providers mount only after sign-in.
2. **Auto-save**: subject changes are saved 1 s after the last edit. Each save deletes rows that are no longer in the list, then upserts the rest.
3. **Save guards**: nothing is saved before a successful load or when the list is empty.
4. **Starter data**: a user with no subjects gets `server/data/curriculum.json`.
5. **Config**: optimistic updates with rollback on failure. Defaults are used until the first change creates the row.

### Known Gaps (see ARCHITECTURE.md → Known Limitations)
- There's no sign-out, export, import or reset button in the UI, even though the functions exist.
- No realtime sync. Other devices see changes on reload.

### Troubleshooting
- **No data**: make sure you're signed in, the env vars are correct and `supabase/schema.sql` has been applied.
- **RLS violation on save**: the DB still has the old global key. Run `supabase/migrations/002_subjects_composite_pk.sql`.
- **Blank page in production**: env vars weren't set at build time. Set them and redeploy.

### ⚠️ Don'ts
- Don't disable RLS.
- Don't use the `service_role` key in the frontend.
- Don't look for `api/*.ts` or `server/index.js`. They were removed.

### Documentation Files
- **README.md**: overview and getting started
- **PROJECT_SETUP.md**: full setup and project structure
- **ARCHITECTURE.md**: design, data flow, security, limitations
- **DEPLOYMENT.md**: Supabase + Vercel deployment
- **LOCAL_DEV.md**: local development
- **COLOR_SYSTEM.md**, **PREREQUISITES_FEATURE.md**, **PREREQUISITE_LINES.md**: feature details
- **CHANGELOG.md**: history

### Data Model

Frontend (`src/types.ts`):
```typescript
interface Subject {
  id: string;
  name: string;
  semester: string;
  credits: number;
  status: 'completed' | 'in-progress' | 'missing' | 'current';
  grade?: number | string;
  prerequisites?: string[];
  orderIndex?: number;
}
```

Database row: the same fields in snake_case, plus `user_id`, `completed` and `order_index`. `lib/storage.ts` maps between the two.

---
[ **Back to README** ](README.md) | [ **Project Setup** ](PROJECT_SETUP.md) | [ **Architecture** ](ARCHITECTURE.md) | [ **Deployment** ](DEPLOYMENT.md)
