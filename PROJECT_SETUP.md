# Project Setup

Visual Curriculum & Prerequisite Tracker: a React app for tracking academic progress, backed directly by Supabase Auth and PostgreSQL with Row Level Security (RLS).

**Last Updated**: December 2026

## Technology Stack

### Frontend
- **Framework**: React 19 with TypeScript 5.9
- **Build tool**: Vite 7
- **Styling**: Tailwind CSS v4 (custom palette in `tailwind.config.js`)
- **Animations**: Framer Motion
- **Drag & drop**: @dnd-kit
- **UI primitives**: Radix UI (dialog, tooltip, switch, scroll area)
- **Icons**: Lucide React
- **State**: React Context API

### Backend (managed)
- **Database**: Supabase PostgreSQL
- **Authentication**: Supabase Auth (email/password)
- **Security**: Row Level Security
- **Client**: `@supabase/supabase-js` v2
- **Hosting**: Vercel (static build)

## Project Structure

```
├── supabase/
│   ├── schema.sql               # ⭐ Current schema for new projects
│   └── migrations/              # Upgrades for existing projects, run in order
│
├── api/                         # Legacy SQL only (no serverless functions)
│   ├── init-db.sql              # Original single-user schema
│   ├── fix-schema.sql           # Added prerequisites/status columns
│   ├── migration-add-prerequisite-lines.sql
│   ├── migration-initialize-order-index.sql
│   ├── run-all-migrations.sql   # Runs the four above (psql \i)
│   └── tsconfig.json            # Leftover from the removed API functions
│
├── server/data/
│   └── curriculum.json          # Default curriculum for new accounts
│
├── scripts/                     # Legacy single-user maintenance scripts
│   ├── check-supabase-data.js
│   └── remigrate-with-prerequisites.js
│
├── src/
│   ├── components/
│   │   ├── Auth.tsx                 # Sign-in / sign-up form
│   │   ├── Layout.tsx               # Navbar + page shell
│   │   ├── SemesterListView.tsx     # 10 semester columns, dnd-kit sorting
│   │   ├── SubjectCard.tsx          # Subject card, inline editing, status
│   │   ├── PrerequisiteEditor.tsx   # Edit a subject's prerequisites
│   │   ├── PrerequisiteLines.tsx    # SVG connection-line overlay
│   │   ├── AddSubjectButton.tsx     # Add a subject to a semester
│   │   ├── StatsDashboard.tsx       # StatsOverview: GPA, credits, progress
│   │   ├── StudentNameEditor.tsx
│   │   ├── ConnectionLinesToggle.tsx
│   │   ├── DarkModeToggle.tsx
│   │   ├── UserMenu.tsx             # Export / import / reset / sign out
│   │   └── ConfirmDialog.tsx
│   ├── contexts/
│   │   ├── AuthContext.tsx      # Session, signOut
│   │   ├── ConfigContext.tsx    # User preferences
│   │   └── SubjectContext.tsx   # Subjects + auto-save
│   ├── lib/
│   │   ├── supabase.ts          # Supabase client
│   │   ├── storage.ts           # subjects table adapter
│   │   ├── configStorage.ts     # config table adapter
│   │   └── utils.ts             # cn() class helper
│   ├── data.ts                  # Semester list + reference prerequisite map
│   ├── types.ts                 # Subject, StudentData, SubjectStatus
│   ├── App.tsx                  # Providers + auth gate
│   └── main.tsx
│
├── .env.local                   # Supabase credentials (git-ignored)
├── vercel.json                  # Vercel build config
├── vite.config.ts               # envPrefix + vendor chunk splitting
└── package.json
```

## Database Schema

The full script is [`supabase/schema.sql`](supabase/schema.sql). Summary:

### `subjects`
| Column | Type | Notes |
|---|---|---|
| `id` | TEXT, PK part | Course code, e.g. `IS304` |
| `user_id` | UUID, PK part | → `auth.users.id`, defaults to `auth.uid()` |
| `name` | TEXT | |
| `credits` | INTEGER | |
| `semester` | TEXT | `Semestre 1` … `Semestre 10` |
| `grade` | REAL | Nullable |
| `status` | TEXT | `completed` \| `in-progress` \| `missing` \| `current` |
| `completed` | BOOLEAN | Derived from `status` when saving |
| `order_index` | INTEGER | Position within the semester |
| `prerequisites` | TEXT[] | Prerequisite course codes |

### `config`
| Column | Type | Notes |
|---|---|---|
| `user_id` | UUID, PK | → `auth.users.id` |
| `dark_mode` | BOOLEAN | |
| `student_name` | TEXT | |
| `show_prerequisite_lines` | BOOLEAN | |

The `subjects` primary key is `(user_id, id)`. Both tables have RLS enabled with `auth.uid() = user_id` policies.

## Setup Instructions

### 1. Clone and install
```bash
git clone <repository-url>
cd subjects-organizer
npm install
```

### 2. Set up Supabase
1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/schema.sql`.
3. In **Authentication → Providers**, make sure Email is enabled.
4. Copy the **Project URL** and **anon public** key from **Project Settings → API**.

### 3. Configure environment variables
Create `.env.local`:
```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run
```bash
npm run dev
```
Open http://localhost:5173, sign up, and the default curriculum loads into your account.

### 5. Deploy
See [DEPLOYMENT.md](DEPLOYMENT.md). In short: import the repo in Vercel, add the same two env vars, and push to `master`.

## Development Commands

```bash
npm run dev       # Vite dev server
npm run build     # Production build (vite build, no separate tsc step)
npm run preview   # Preview the production build
npm run lint      # ESLint
```

`npm run build` doesn't type-check. To check types, run `npx tsc -b`.

## Key Features

- ✅ Email/password accounts with per-user data (RLS)
- ✅ Default curriculum for new accounts
- ✅ Drag & drop reordering within a semester
- ✅ One-click status cycling (Missing → In Progress → Completed), blocked while prerequisites are missing
- ✅ Inline editing of name, credits, grade and prerequisites
- ✅ Add and delete subjects
- ✅ Account menu: export/import JSON, reset to default, sign out
- ✅ GPA, credits and progress stats
- ✅ Animated prerequisite connection lines with hover highlighting
- ✅ Dark mode, student name and line visibility saved per user
- ✅ Responsive layout

## Troubleshooting

### No data appears after sign-in
1. Check the browser console for Supabase errors.
2. Confirm that the tables have `user_id` columns and RLS policies (re-run `supabase/schema.sql`).
3. Confirm that the env vars point at the right project.

### `new row violates row-level security policy`
The database probably still has the old global key on `subjects.id`. Run `supabase/migrations/002_subjects_composite_pk.sql`.

### Missing column errors (`prerequisites`, `status`, `show_prerequisite_lines`)
The database was built from the legacy `api/*.sql` files. Compare it with `supabase/schema.sql` and add the missing columns.

## Important Notes

1. **No backend code.** The `api/` folder only holds legacy SQL. The old Express server and the Vercel functions have been removed.
2. **Data lives in Supabase.** `server/data/curriculum.json` is only the starter template for new accounts.
3. **Keep RLS on.** Turning it off exposes every user's data.
4. **Prerequisites** are stored as a PostgreSQL `TEXT[]`.
5. **Status** must be one of `completed`, `in-progress`, `missing`, `current`.

---
[ **Back to README** ](README.md) | [ **Quick Reference** ](QUICK_REFERENCE.md) | [ **Deployment** ](DEPLOYMENT.md) | [ **Architecture** ](ARCHITECTURE.md)
