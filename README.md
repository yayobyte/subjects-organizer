# Visual Curriculum & Prerequisite Tracker

A web app for tracking progress through a university curriculum: 10 semesters of courses, their prerequisites, grades and credits. Each user signs in with Supabase Auth and gets a private copy of the curriculum, protected by Row Level Security (RLS).

**Last Updated**: December 2026

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178c6.svg)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20RLS-3ecf8e.svg)

## 📖 Documentation

| File | Description |
|---|---|
| [**Quick Reference**](QUICK_REFERENCE.md) | Short summary for developers: commands, schema, auth. |
| [**Project Setup**](PROJECT_SETUP.md) | Full installation and configuration guide. |
| [**Architecture**](ARCHITECTURE.md) | System design, data flow, RLS model, known limitations. |
| [**Deployment**](DEPLOYMENT.md) | Supabase project setup and Vercel deployment. |
| [**Local Development**](LOCAL_DEV.md) | Running the app on your machine. |
| [**Changelog**](CHANGELOG.md) | Version history. |
| [**Design Reference**](DESIGN.md) | Visual design tokens and rules (installed with `npx getdesign add stripe`; experiment branch). Read before writing UI. |

### Feature Deep-Dives
- [**Color System**](COLOR_SYSTEM.md): design tokens, theme variables and what each status color means.
- [**Prerequisites Feature**](PREREQUISITES_FEATURE.md): how prerequisites are edited and enforced.
- [**Prerequisite Lines**](PREREQUISITE_LINES.md): the SVG connection-line visualization.

## ✨ Features

### 🔐 Accounts
- **Email/password sign-in and sign-up** through Supabase Auth.
- **Email confirmation**: if it's enabled in Supabase, new users verify their address before their first sign-in.
- **Private data**: RLS restricts every row to its owner.
- **Starter curriculum**: a new account with no subjects loads the default curriculum from `server/data/curriculum.json`, which is saved to that user's rows on the first auto-save.

### 📚 Curriculum View
- **Horizontal semester layout**: 10 semesters in a horizontal scroll.
- **Drag & drop reordering** within a semester. The order is saved.
- **Add, edit and delete subjects** inline: name, credits, grade and prerequisites.
- **Prerequisite connection lines**: an optional overlay of animated curves between dependent courses. Hovering a subject highlights its whole prerequisite chain.
- **Color-coded status**:
  - 🟢 **Green**: Completed
  - 🔵 **Blue**: In progress
  - 🟡 **Amber**: Available (prerequisites met)
  - 🔴 **Red**: Locked (prerequisites missing)

### 📊 Stats & Preferences
- **Stats overview**: cumulative GPA, credits and overall progress.
- **Dark mode, student name and line visibility** are stored per user in Supabase, so they follow you across devices.
- **Backup & restore**: export to and import from `curriculum.json`, or reset to the default curriculum.

## 🚀 Architecture in Brief

There is no backend server. The React app talks directly to Supabase with `@supabase/supabase-js`, and the user's session JWT is sent with each request so RLS can scope the data.

- **Frontend**: React 19 + Vite 7 + TypeScript
- **Database**: Supabase PostgreSQL with RLS
- **Auth**: Supabase Auth (email/password)
- **Styling**: Tailwind CSS v4 with a bevelled-chrome design system (see [DESIGN.md](DESIGN.md) and [COLOR_SYSTEM.md](COLOR_SYSTEM.md)), Framer Motion
- **Hosting**: Vercel (static build)

## 🛠️ Getting Started

1. **Clone the repo and install**
   ```bash
   npm install
   ```
2. **Create the database**: in a Supabase project, open the SQL Editor and run [`supabase/schema.sql`](supabase/schema.sql).
3. **Add your Supabase credentials** to `.env.local`:
   ```bash
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
4. **Run it**
   ```bash
   npm run dev
   ```
   Then open http://localhost:5173, sign up, and start editing.

See [PROJECT_SETUP.md](PROJECT_SETUP.md) for details and [DEPLOYMENT.md](DEPLOYMENT.md) for production.

## 🎮 Using the App

- **Sign up**, then confirm your email if your Supabase project requires it.
- **Click a subject's status** to cycle it: Missing → In Progress → Completed.
- **Drag cards** to reorder them within a semester.
- **Toggle the branch icon** in the navbar to show prerequisite lines.
- **Account menu** (person icon, top right): export your curriculum to JSON, import a JSON file, reset to the default curriculum (asks you to confirm first), or sign out.
- **Sync**: changes save automatically about 1 second after you stop editing. Other devices see them on their next load (there are no live updates).

---

**Created by Antigravity AI - 2026**
