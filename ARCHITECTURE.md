# Architecture Documentation

## System Overview

This is a **frontend-only React application** backed directly by **Supabase**. Supabase Auth handles identity, and **Row Level Security (RLS)** in PostgreSQL keeps each user's data separate. There are no serverless functions or API routes. The `api/` folder holds only legacy SQL files.

```
┌─────────────────────────────────────────────────────────────┐
│                         USER BROWSER                         │
│                     (React + TypeScript)                     │
│                                                              │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  AuthContext     → supabase.auth (session, sign-out) │   │
│  │  ConfigContext   → lib/configStorage.ts              │   │
│  │  SubjectContext  → lib/storage.ts                    │   │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────┬──────────────────────────────────────┘
                       │  @supabase/supabase-js
                       │  (anon key + user's session JWT)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                         SUPABASE                             │
│  - Auth: email/password users (auth.users)                   │
│  - PostgreSQL with RLS:                                      │
│      subjects (PK user_id+id, name, credits, semester, ...)  │
│      config   (user_id PK, dark_mode, student_name, ...)     │
└─────────────────────────────────────────────────────────────┘
```

The schema is in [`supabase/schema.sql`](supabase/schema.sql).

## Frontend Architecture

### Component Hierarchy
```
App.tsx
└── AuthProvider (AuthContext.tsx)
    └── AppContent
        ├── loading spinner         (while the session is being restored)
        ├── <Auth />                (no user: sign-in / sign-up form)
        └── ConfigProvider          (signed in)
            └── SubjectProvider
                └── CurriculumTracker   (spinner until both contexts load)
                    └── Layout
                        ├── Navbar
                        │   ├── StudentNameEditor
                        │   ├── ConnectionLinesToggle
                        │   ├── DarkModeToggle
                        │   └── UserMenu    (export, import, reset, sign out)
                        └── SemesterListView
                            ├── StatsOverview      (StatsDashboard.tsx)
                            ├── PrerequisiteLines  (SVG overlay)
                            └── per semester (10 columns):
                                ├── SubjectCard[]  (sortable via @dnd-kit)
                                │   └── PrerequisiteEditor
                                └── AddSubjectButton
```

`ConfigProvider` and `SubjectProvider` mount only after sign-in, so they always load data for an authenticated user.

### State Management

**AuthContext** (`src/contexts/AuthContext.tsx`)
- Exposes `session`, `user`, `signOut()` and `isLoading`.
- Restores the session with `supabase.auth.getSession()` and subscribes to `onAuthStateChange`.
- Sign-in and sign-up calls live in `src/components/Auth.tsx`, not in the context.

**ConfigContext** (`src/contexts/ConfigContext.tsx`)
- Exposes `config` (`darkMode`, `studentName`, `showPrerequisiteLines`), `updateDarkMode`, `updateStudentName`, `updateShowPrerequisiteLines` and `resetConfig`.
- Updates are optimistic: the UI changes first, the change is upserted to `config`, and the UI rolls back if the save fails.
- If a user has no `config` row, the defaults are used. The row is created on the first change.

**SubjectContext** (`src/contexts/SubjectContext.tsx`)
- Exposes `subjects`, the update functions (status, grade, credits, name, prerequisites), `addSubject`, `deleteSubject`, `reorderSubjectsInSemester`, plus `exportData`, `importData` and `resetData`. `UserMenu` calls the last three, and `resetData` expects the caller to confirm first.
- Also holds `hoveredSubjectId`, which the prerequisite-lines overlay uses for highlighting.
- **Auto-save**: any change to `subjects` triggers `storage.save()` after a 1-second debounce.
- **Save guards**: nothing is saved while loading, before a successful first load, or when the list is empty. This keeps a failed fetch from wiping the user's rows.

### Data Layer (`src/lib/`)

| File | Purpose |
|---|---|
| `supabase.ts` | Creates the Supabase client from `VITE_SUPABASE_*` or `NEXT_PUBLIC_SUPABASE_*` env vars. |
| `storage.ts` | `SupabaseStorageAdapter`: `load()`, `save()`, `reset()` for `subjects`. Maps snake_case DB columns to the `Subject` type. |
| `configStorage.ts` | `SupabaseConfigStorageAdapter`: `load()`, `save()`, `update()` for `config`. |

**How `save()` syncs the full list:**
1. Delete the user's rows (`user_id = me`) whose `id` is not in the current list.
2. Upsert every current subject with `onConflict: 'user_id,id'`, including `order_index` and a `completed` flag derived from `status`.

## Data Flow

1. **Startup**
   ```
   Session restored → ConfigProvider + SubjectProvider mount
     → SELECT config / subjects (RLS-scoped) → render
   ```
   If the user has no subjects yet, `storage.load()` returns `server/data/curriculum.json`, and the first auto-save writes it to the user's rows.

2. **User action (e.g., edit a grade)**
   ```
   Input → context setter → local state updates → 1s debounce → delete-missing + upsert
   ```

3. **Cross-device sync**
   ```
   Device A: edit → saved to Supabase
   Device B: next page load → reads latest rows
   ```
   There are no Supabase Realtime subscriptions, so an open tab won't see edits made elsewhere until it reloads.

## Security Model

- The anon key is public by design. Security comes from RLS, not from hiding the key.
- Both tables have RLS enabled with a `FOR ALL` policy: `USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)`.
- `subjects` is keyed on `(user_id, id)`, so every user can own the same course codes.
- `user_id` defaults to `auth.uid()`. The app also sets it on every upsert and filters every delete by it, so it doesn't rely on RLS alone.
- Never turn RLS off to "fix" a missing-data problem. With RLS off, every user can read and overwrite everyone else's rows.

## Styling

The look follows [DESIGN.md](DESIGN.md): a flat monochrome catalog of black, white and one soft gray. There are no shadows or bevels, containers are square, controls are pills, UI text is Inter, and the campaign headlines use Anton. Color is kept for meaning, which here is subject status. All of it lives in [`src/index.css`](src/index.css):

- **`@theme`**: the fixed palette (`ink`, `soft-cloud`, `hairline`, `mute`, `sale`, `success`, `info`, `accent-teal`, ...), the fonts and the radius scale (`rounded-xs` is a pill; `sm`, `md` and `lg` are square). Tailwind v4 reads this directly; there is no `tailwind.config.js`.
- **`:root` / `.dark` variables**, exposed with `@theme inline`: theme-aware tokens (`bg-plate`, `bg-well`, `bg-bar`, `text-fg`, `border-edge`, ...). They switch with the `dark` class that `ConfigContext.applyDarkMode` toggles on `<html>`, so components rarely need `dark:` pairs.
- **`@layer components`**: shared primitives. `.plate` is a flat gray column, `.plate-raised` is a card with a single hairline, `.inset` is a pill input, `.slab` is the navigation bar, `.label-bar` and `.label-ui` are section headers, and `.display-outline` is the condensed uppercase headline. Buttons are `.btn` plus `-signal` (primary, black), `-amber` (secondary, gray), `-carbon` (outline) or `-alert` (destructive). `.slab-icon` is a round navbar toggle and `.dotted-rule` is a hairline divider. Some of these names come from an earlier design and were kept to avoid churn in the components.

See [COLOR_SYSTEM.md](COLOR_SYSTEM.md) for the tokens and how subject status is shown.

## Prerequisites: Two Sources

- **`src/data.ts`**: a hardcoded `PREREQUISITES_MAP` of the official curriculum, and `getSortedSemesters()`, which returns the 10 semester names. Only `getSortedSemesters()` is imported by the UI right now. The map is kept for reference.
- **`subjects.prerequisites` (DB)**: the prerequisites each user actually has. These can be edited with `PrerequisiteEditor` and drive the locked/available colors and the connection lines.

## Prerequisite Lines Visualization

See [PREREQUISITE_LINES.md](PREREQUISITE_LINES.md) for the full feature doc. In short:

- `PrerequisiteLines` draws an absolutely positioned SVG overlay inside the semester scroll container.
- It finds cards by their `data-subject-id` attribute and positions them with `getBoundingClientRect()`, adjusted for `scrollLeft`.
- Each line is a cubic bezier from the prerequisite's right edge to the dependent's left edge, animated with Framer Motion `pathLength`.
- Line color: `st-done` green = completed prerequisite, `st-progress` teal = in progress, `st-locked` red dashed = missing.
- Positions are recalculated (debounced) on scroll and resize. The overlay renders only when `config.showPrerequisiteLines` is true.

## Performance

- Debounced saves (1 s) and optimistic UI updates.
- `useMemo` for derived data such as stats and line connections.
- Vite `manualChunks` split React, Supabase, Framer Motion and dnd-kit into separate vendor bundles (`vite.config.ts`).
- The data is small: about 60–100 subjects at roughly 200 bytes each.

## Error Handling

- Storage adapters log errors and either return `null` (on load) or rethrow (on save).
- `SubjectContext` catches save errors and logs them to the console. The user sees no message, and local state is kept.
- `configStorage.load()` falls back to default settings when it hits an error.
- Auth errors from Supabase are shown inline on the `Auth` form.

## Known Limitations

1. **No live sync.** See the Cross-device sync step under Data Flow.

## Technology Choices

| Component | Technology | Why |
|---|---|---|
| UI | React 19 | Component model, mature ecosystem |
| Language | TypeScript | Type safety |
| Build | Vite 7 | Fast HMR, simple config |
| Styling | Tailwind CSS v4 | Utility-first, custom palette |
| Animation | Framer Motion | Declarative animations, SVG path drawing |
| Drag & drop | @dnd-kit | Accessible sortable lists |
| Auth + DB | Supabase | Managed Postgres, built-in auth, RLS |
| Hosting | Vercel | Static hosting with deploy-on-push |
| State | React Context | Small app, no need for Redux |

## Monitoring & Debugging

- **Browser console**: storage and config logs (`✅ Data saved to Supabase`, `[ConfigContext] ...`).
- **Network tab**: requests to `https://<project>.supabase.co/rest/v1/...`.
- **Supabase Dashboard**: table editor, auth users, logs, RLS policies.
- **Vercel Dashboard**: build logs. There are no runtime functions.

---
[ **Back to README** ](README.md) | [ **Quick Reference** ](QUICK_REFERENCE.md) | [ **Project Setup** ](PROJECT_SETUP.md) | [ **Deployment** ](DEPLOYMENT.md)
