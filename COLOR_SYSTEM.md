# Color & Status System

**Last Updated**: December 2026

The app's look follows [DESIGN.md](DESIGN.md): bevelled "console chrome" with cool periwinkle and carbon surfaces, and warm colors kept for actions. This page covers the tokens, where they're defined, and how subject status is shown.

## Where colors live

Everything is in [`src/index.css`](src/index.css). There's no `tailwind.config.js`, because Tailwind v4 reads tokens from CSS.

| Layer | Defined in | Example utilities |
|---|---|---|
| Fixed palette | `@theme { --color-* }` | `bg-canvas`, `text-amber`, `bg-st-done` |
| Theme-aware tokens | `:root` / `.dark` variables, exposed with `@theme inline` | `bg-plate`, `text-fg`, `border-edge`, `bg-bar` |
| Chrome primitives | `@layer components` | `.plate`, `.inset`, `.slab`, `.btn-signal` |

Theme-aware tokens switch automatically when `ConfigContext` adds the `dark` class to `<html>`, so most components don't need separate `dark:` classes.

## Palette

### Chrome (structure, cool)
| Token | Hex | Use |
|---|---|---|
| `canvas` | `#7a8aba` | Page background (light) |
| `periwinkle` | `#8ba1d4` | Raised mid panels |
| `sky` | `#9fbee7` | Secondary strip, label bars (light) |
| `lavender` | `#acace7` | Welcome / hero plate |
| `chrome-indigo` | `#3d4f97` | Bevel shadow line, label text |
| `muted-indigo` | `#60619c` | Dotted rules, muted text |
| `hairline` | `#5a5f8c` | 1px borders |
| `platinum` | `#dedede` | Panels (light) |
| `carbon` | `#21242e` | Command bar, dark buttons, page (dark) |

### Signal (action, warm)
| Token | Hex | Use |
|---|---|---|
| `amber` | `#ecab37` | Tool buttons (Add Subject, selected credit), active toggle, focus ring |
| `nav-gold` | `#e48600` | App name in the navbar, hover state of warm buttons |
| `signal` | `#f68d1f` | Forward/commit buttons (Sign In, Add Subject submit) |
| `alert` | `#e60012` | Destructive actions, errors |

### Theme-aware tokens
| Token | Light | Dark |
|---|---|---|
| `page` | canvas | `#14161d` |
| `plate` | platinum | carbon |
| `plate-raised` (cards) | white | `#2b2f3d` |
| `plate-hi` / `plate-lo` (bevel) | white / chrome-indigo | muted-indigo / black |
| `well` (inputs) | white | `#14161d` |
| `bar` (label bars) | sky | chrome-indigo |
| `fg` / `fg-soft` / `fg-muted` | carbon / chrome-indigo / muted-indigo | `#e8ebf5` / sky / `#8b90b8` |

## Subject status

Cards are neutral chrome plates. Status is shown in three places, so it doesn't rely on color alone:
1. a **4px colored left edge**
2. the **round status disc** (check, circle, or lock icon)
3. an **uppercase status label**

| Status | Condition | Token | Edge / disc | Label |
|---|---|---|---|---|
| 🟢 Completed | `status === 'completed'` | `st-done` `#2f9e5b` | green edge, green disc with check | COMPLETED |
| 🔵 In progress | `status === 'in-progress'` | `st-progress` `#206479` | teal edge, teal disc | IN PROGRESS |
| 🟡 Available | `missing`, all prerequisites completed | `st-ready` `#ecab37` | amber edge, amber disc | AVAILABLE |
| 🔴 Locked | `missing`, some prerequisite not completed | `st-locked` `#e60012` | red edge, disc with lock (disabled) | LOCKED · needs N |
| ⚪ Not started | anything else (e.g. `current`) | `edge` | neutral edge and disc | NOT STARTED |

The mapping is the `STATUS` table at the bottom of [`SubjectCard.tsx`](src/components/SubjectCard.tsx).

Other places use the same tokens:
- **Grade badge**: `st-done` fill, shown only on completed subjects.
- **Semester panel**: gets a green top edge and check icon when all its subjects are completed.
- **Stats**: Progress uses `st-done` for the value and meter, In Progress uses `st-progress`. The other tiles stay neutral.
- **Prerequisite lines**: `stroke-st-done` (completed), `stroke-st-progress` (in progress, `sky` in dark mode), `stroke-st-locked` dashed (missing).

### Interaction
- Clicking the disc cycles the status: Missing → In Progress → Completed → Missing.
- A locked disc is disabled until its prerequisites are completed.
- The disc is 22px but sits in a 32px click target.

## Rules of thumb (from DESIGN.md)
- Warm colors (`amber`, `signal`, `nav-gold`) mean "act here". Don't use them for decoration.
- Use hard bevels (`.plate`, `.inset`) for depth, not blurred shadows.
- Corners are sharp or small (`rounded-xs`/`sm`). Only true round controls (the status disc) are fully rounded.
- Structural labels use `.label-ui`: 11px, bold, uppercase, 0.5px tracking.

---
[ **Back to README** ](README.md) | [ **Architecture** ](ARCHITECTURE.md) | [ **Design Reference** ](DESIGN.md)
