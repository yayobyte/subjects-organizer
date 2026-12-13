# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Design experiment: Nike (branch `design/nike`)
- Re-skinned the chrome design with the `nike` getdesign template, for comparison: flat black, white and soft gray, no shadows, square containers with pill controls, Inter UI text, and Anton for the campaign headline on the welcome and sign-in screens.
- Status colors use the template's semantic accents (success green, info blue, teal, red). Dark mode inverts to black.
- Same component markup and class names as `feat/chrome-restyle`. Only `src/index.css` and a few color references differ.

### Changed - Bevelled chrome restyle
- Restyled the whole app to follow `DESIGN.md`: periwinkle and carbon chrome panels with hard bevels, a two-layer navbar (textured carbon bar plus a pale strip), uppercase silkscreen labels, Arial type, and warm colors kept for actions.
- Dark mode is a carbon version of the same chrome.
- Subject cards are neutral plates. Status shows as a colored left edge, a round status disc (lock icon when locked) and an uppercase label, instead of a fully tinted card.
- Stats are plate tiles with a progress meter. Dialogs, the account menu and the sign-in screen use the same panels and buttons.
- Design tokens, theme variables and chrome classes live in `src/index.css`. See `COLOR_SYSTEM.md`.

### Removed
- Unused `tailwind.config.js` (Tailwind v4 never loaded it), `src/App.css`, `src/assets/react.svg`, the shadcn CSS variables and the Inter webfont.

### Fixed
- The welcome heading shows the student's first name for returning users. It used to read the name from subject data, where it is empty.
- The progress stat no longer shows `NaN%` when there are no credits.

### Added
- **Account menu** (`UserMenu.tsx`) in the navbar: shows the signed-in email, with Export data, Import data, Reset to default curriculum (behind `ConfirmDialog`) and Sign out.

### Removed
- Legacy `scripts/check-supabase-data.js` and `scripts/remigrate-with-prerequisites.js`. RLS blocked them, and the account menu's reset now covers re-seeding.
- `api/tsconfig.json`, left over from the deleted serverless functions.

### Changed
- `SubjectContext.resetData` no longer calls `window.confirm` and returns a promise. Callers confirm first.

### Fixed
- **Multi-user saves**: `subjects` is now keyed on `(user_id, id)`, and saves upsert with `onConflict: 'user_id,id'`. Before, a second user couldn't save any course code another user already had, which meant the whole default curriculum. Existing databases need `supabase/migrations/002_subjects_composite_pk.sql`.
- Deletes in `save()` and `reset()` are filtered by `user_id` instead of relying on RLS alone.
- The saved order within each semester (`order_index`) is now loaded back into `orderIndex`.

### Added
- `supabase/schema.sql`: one setup script for the auth-era schema (tables, `user_id` defaults, RLS policies with `WITH CHECK`).

### Documentation
- Rewrote README, ARCHITECTURE, DEPLOYMENT, LOCAL_DEV, PROJECT_SETUP and QUICK_REFERENCE to match the frontend-only Supabase architecture.
- Removed stale references to Vercel functions, `npm run dev:vercel` and advice to disable RLS.
- Documented known limitations: global `subjects.id` primary key, no sign-out/export/import/reset UI, legacy scripts blocked by RLS.

## [1.3.0] - 2026-02-25

### Added - Supabase Authentication & RLS
- **Supabase Auth Integration**: Full user registration and login flow.
- **Row Level Security (RLS)**: Data is now scoped per user. Each student has their own private curriculum.
- **Auth Screen**: Modern, responsive login and registration UI with Lucide icons.
- **AuthContext**: Centralized session management using React Context.
- **Protected Routes**: Main application is hidden behind a login wall.
- **Smart Data Fallback**: New users automatically ingest default university data on first login.
- **Build Optimization**: Configured `manualChunks` in Vite to improve performance and reduce bundle size.

### Removed
- **Vercel Serverless Functions**: Deleted all `/api` routes. The frontend now communicates directly with Supabase.
- **API Proxy**: Removed Vercel CLI dependency for local development.

### Fixed
- **Large Bundle Warning**: Resolved Vite bundle size warnings via explicit chunk splitting.
- **Supabase 406 Error**: Fixed "Not Acceptable" console errors using `.maybeSingle()` for initial config fetches.
- **Build Failure**: Fixed missing `tsc` binary on Vercel by using `npx` and cleaning up legacy API dependencies.

## [1.2.0] - 2026-01-19

### Removed - Cross-Semester Drag and Drop
- **Removed cross-semester drag functionality**: Subjects can no longer be dragged between semesters
- **Simplified drag and drop**: Now only supports within-semester reordering
- **User workflow change**: To move subjects to different semesters, users must delete and recreate them
- **Removed DroppableSemester component**: Eliminated unnecessary wrapper component
- **Simplified handleDragEnd logic**: Cleaner implementation focused solely on within-semester reordering

#### Technical Changes
- Deleted `src/components/DroppableSemester.tsx`
- Removed `moveSubjectToSemester` function from SubjectContext
- Updated `handleDragEnd` to only handle within-semester drops
- Updated UI text and tooltips to reflect within-semester-only functionality
- Updated all documentation (README, ARCHITECTURE, PROJECT_SETUP)

#### Rationale
- Cross-semester drag was not working correctly
- Simplified user experience and codebase
- Reduced complexity in drag and drop logic
- Users can still reorganize by deleting and recreating subjects

## [1.1.0] - 2026-01-19

### Added - Prerequisite Connection Lines Feature

#### Visual Features
- **Prerequisite Connection Lines Visualization**: Animated SVG-based connection lines showing prerequisite relationships
  - Curved bezier paths connecting subjects to their prerequisites
  - Color-coded by prerequisite status:
    - Green solid lines for completed prerequisites
    - Teal solid lines for in-progress prerequisites
    - Red dashed lines for missing/locked prerequisites
  - Arrow markers indicating direction (prerequisite → dependent subject)
  - Smooth fade-in/out animations with stroke-dashoffset drawing effect
  - Auto-updates on scroll and window resize
  - Non-blocking overlay with `pointer-events: none`

#### UI Components
- **ConnectionLinesToggle Component**: Toggle button in navbar
  - GitBranch icon (🌿) from Lucide
  - Positioned between student name and dark mode toggle
  - Active state: crimson-violet color
  - Inactive state: gray color

- **PrerequisiteLines Component**: Main visualization component
  - SVG overlay with absolute positioning
  - Position calculation using `getBoundingClientRect()`
  - Debounced recalculation (100ms) on scroll/resize
  - Memoized connections array for performance
  - Framer Motion animations

#### Backend Changes
- **Database Schema**: Added `show_prerequisite_lines` column to `config` table
- **API Updates**: Updated `/api/config` endpoints (GET/POST/PATCH) to handle new field
- **Migration Script**: Created `api/migration-add-prerequisite-lines.sql`

#### State Management
- **ConfigContext**: Added `showPrerequisiteLines` boolean state
- **configStorage**: Updated Config interface and storage adapter
- Cross-device persistence via Supabase database

#### Performance Optimizations
- Debounced position recalculation on scroll/resize events
- RequestAnimationFrame for smooth rendering
- Memoized calculations with React hooks
- Conditional rendering (only when toggle is ON)
- Efficient DOM queries using `data-subject-id` attributes

#### Documentation
- Created `PREREQUISITE_LINES.md` - comprehensive feature documentation
- Updated `README.md` - added feature description and usage guide
- Updated `ARCHITECTURE.md` - added architecture and implementation details
- Updated `PROJECT_SETUP.md` - added setup instructions and migration steps
- Created `CHANGELOG.md` - this file

#### Files Modified/Created
**New Files:**
- `src/components/ConnectionLinesToggle.tsx`
- `src/components/PrerequisiteLines.tsx`
- `api/migration-add-prerequisite-lines.sql`
- `PREREQUISITE_LINES.md`
- `CHANGELOG.md`

**Modified Files:**
- `src/lib/configStorage.ts`
- `src/contexts/ConfigContext.tsx`
- `api/config.ts`
- `src/components/Layout.tsx`
- `src/components/SubjectCard.tsx`
- `src/components/SemesterListView.tsx`
- `README.md`
- `ARCHITECTURE.md`
- `PROJECT_SETUP.md`

### Technical Details
- SVG path generation using bezier curves
- Position calculation relative to scroll container
- Color mapping based on Subject status
- Smooth animations using Framer Motion
- No external graph visualization libraries required

## [1.0.0] - 2026-01-18

### Initial Release
- Complete curriculum tracker with 99 subjects
- Horizontal semester layout
- Drag & drop within semesters for reordering
- Color-coded status system
- Inline editing for all fields
- Dark mode support
- Supabase backend integration
- Vercel serverless deployment
- Real-time statistics
- Cross-device sync

---
[ **Back to README** ](README.md) | [ **Quick Reference** ](QUICK_REFERENCE.md) | [ **Project Setup** ](PROJECT_SETUP.md) | [ **Architecture** ](ARCHITECTURE.md)
