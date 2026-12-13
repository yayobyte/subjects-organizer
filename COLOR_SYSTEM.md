# Color & Status System

**Last Updated**: December 2026
**Branch**: `design/nike` (design experiment)

The app's look follows [DESIGN.md](DESIGN.md), here the `nike` template: a flat monochrome catalog of black, white and one soft gray, with pill-shaped controls and a tall condensed display face. Color appears only where it carries meaning, which in this app means subject status.

> This branch shares its component markup and class names with `feat/chrome-restyle` (the nintendo-2001 design). Only `src/index.css` and a few color references differ, so the two designs can be compared directly.

## Where colors live

Everything is in [`src/index.css`](src/index.css).

| Layer | Defined in | Example utilities |
|---|---|---|
| Fixed palette | `@theme { --color-* }` | `bg-ink`, `text-mute`, `bg-soft-cloud` |
| Theme-aware tokens | `:root` / `.dark` variables, exposed with `@theme inline` | `bg-plate`, `bg-accent`, `text-fg`, `border-edge`, `text-st-done` |
| Shared classes | `@layer components` | `.plate`, `.plate-raised`, `.inset`, `.btn-signal`, `.slab-icon` |

## Palette

| Token | Hex | Use |
|---|---|---|
| `ink` | `#111111` | Primary text, the black campaign tile, primary pill |
| `soft-cloud` | `#f5f5f5` | Columns, stat tiles, input and chip pills, utility strip |
| `hairline` / `hairline-soft` | `#cacacb` / `#e5e5e5` | 1px dividers, card borders |
| `mute` / `stone` | `#707072` / `#9e9ea0` | Secondary text |
| `sale` | `#d30005` | Destructive buttons |

### Theme-aware tokens
| Token | Light | Dark |
|---|---|---|
| `page` | white | `#111111` |
| `plate` (columns, tiles) | soft-cloud | `#1c1c1c` |
| `plate-raised` (cards, popovers) | white | `#232323` |
| `well` (pill inputs, chips) | soft-cloud | `#2c2c2c` |
| `accent` / `accent-fg` | black / white | white / black (dark mode inverts the campaign tile and primary pill) |
| `fg` / `fg-soft` / `fg-muted` | ink / charcoal / mute | white / hairline / stone |

### Shapes
Containers are square and controls are pills. On this branch the radius tokens encode that rule: `rounded-xs` is fully round (used by inputs, chips and badges), and `rounded-sm`, `md` and `lg` are 0 (used by containers).

## Subject status

Cards are flat white plates. Status shows as a 4px colored left edge, the round status disc and a status label, so it doesn't rely on color alone.

| Status | Condition | Token (light / dark) | Label |
|---|---|---|---|
| 🟢 Completed | `status === 'completed'` | `st-done` `#007d48` / `#1eaa52` | Completed |
| 🔵 In progress | `status === 'in-progress'` | `st-progress` `#1151ff` / `#5b85ff` | In progress |
| 🩵 Available | `missing`, all prerequisites completed | `st-ready` `#0a7281` / `#2bb3c4` | Available |
| 🔴 Locked | `missing`, some prerequisite not completed | `st-locked` `#d30005` / `#ff4d52` | Locked · needs N |
| ⚪ Not started | anything else | `edge` | Not started |

The mapping is the `STATUS` table at the bottom of [`SubjectCard.tsx`](src/components/SubjectCard.tsx). The grade pill, the stats values and the prerequisite lines use the same tokens.

**Deviation from the template:** Nike reserves red for sale prices only. Here red marks locked subjects and destructive actions, because those are the states that most need to stand out.

---
[ **Back to README** ](README.md) | [ **Architecture** ](ARCHITECTURE.md) | [ **Design Reference** ](DESIGN.md)
