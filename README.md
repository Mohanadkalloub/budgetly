# Budgetly

A personal finance tracker for **web and mobile**: log income and expenses by category, set a monthly
budget per category, save toward goals, and see where your money goes. Fully bilingual, **English and
Arabic** with a real right-to-left layout, light and dark themes, and your data never leaves your device.

**Live demo: https://budgetly-olive.vercel.app/** (opens with sample data; "Start fresh" clears it)

| Web: overview                                  | Web: Arabic, dark                                         | Web: reports                                 |
| ---------------------------------------------- | --------------------------------------------------------- | -------------------------------------------- |
| ![Overview](docs/screenshots/web-overview.png) | ![Arabic dark](docs/screenshots/web-overview-ar-dark.png) | ![Reports](docs/screenshots/web-reports.png) |

| Mobile: overview                                  | Mobile: history                                 | Mobile: budgets                                 | Mobile: add                             | Mobile: Arabic, dark                                    |
| ------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------- | --------------------------------------- | ------------------------------------------------------- |
| ![Overview](docs/screenshots/mobile-overview.png) | ![History](docs/screenshots/mobile-history.png) | ![Budgets](docs/screenshots/mobile-budgets.png) | ![Add](docs/screenshots/mobile-add.png) | ![Arabic](docs/screenshots/mobile-overview-ar-dark.png) |

## Features

- **Transactions** — income and expenses with categories, date and note; edit or delete; filter by type,
  category or text; grouped by day with the day's net.
- **Monthly budgets** — a limit per category that repeats every month, with "on track / close to limit /
  over budget" status and what's left.
- **Savings goals** — target amount and optional date; the app tells you how much to set aside each month
  and whether this month is covered.
- **Reports** — 6-month income vs expenses, spending and income breakdowns, average monthly spending,
  savings rate, and month-over-month change.
- **English and Arabic** — every screen mirrors in Arabic (layout, icons, charts); amounts can be typed with
  Arabic-Indic digits (`٥٠`); switching language needs no restart.
- **8 currencies**, light/dark/system theme, and a first-run sample dataset so every screen shows what it does.
- **Private by design** — stored on the device (localStorage / AsyncStorage). No account, no server.

## Run it

**Requirements:** Node 20+ (22 recommended, see `.nvmrc`) and npm 10+.

```bash
npm install
npm run web        # http://localhost:3000
npm run mobile     # Expo: scan the QR code with Expo Go, or press a / i for an emulator
```

### Checks

```bash
npm run verify                              # prettier, typecheck, lint, unit tests (what CI runs)
npm run build && npm run e2e                # web, end to end: desktop + phone, English + Arabic
npm run build:mobile && npm run e2e:mobile  # React Native app end to end through its web build
```

### Deploy (Vercel)

Import the repo, set **Root Directory** to `apps/web`, keep the Next.js preset. No environment variables.

## Architecture

```
packages/core   Models, money, dates, reports, budgets, goals, chart geometry, i18n, tokens,
                validation, sample data and the persisted store. No UI framework imports.
apps/web        Next.js 16 (App Router) — screens, CSS Modules, native <dialog> forms, SVG charts
apps/mobile     Expo SDK 58 / React Native — expo-router tabs + modal forms, react-native-svg charts
```

Both apps are thin UI layers over `@budgetly/core`. A budget's status, a goal's monthly pace, the donut
slices and the bar positions are computed once, in core, with tests; web and mobile just draw them. That
is why the two apps always agree, and why adding a third surface would mean writing screens only.

## Decisions and trade-offs

**Integer cents everywhere.** Amounts are stored as whole cents (`1250` = 12.50) and only formatted at the
edge with `Intl.NumberFormat`. Sums never drift, and parsing user input happens in one function
(`parseAmount`) that also understands Arabic keyboards (`١٢٫٥`).

**Calendar dates, not timestamps.** A transaction belongs to a day, so it's stored as `YYYY-MM-DD` and all
date maths runs in UTC on those strings. An expense entered at 11 pm doesn't move to tomorrow when the
phone changes time zone.

**RTL from the setting, not from the OS.** Users switch language inside the app. On the web, `<html dir>`
is set before first paint and the CSS uses logical properties only. On React Native,
`I18nManager.forceRTL` needs an app reload, so the root view sets `direction: 'rtl'` (Yoga mirrors rows,
`start`/`end`), and a small `Txt` component sets alignment and writing direction. Charts mirror their
time axis so months read right-to-left in Arabic.

**Local-first, no backend.** A finance tracker holds sensitive data; keeping it on the device means no
accounts, nothing to breach, and a demo link that works instantly. The store is one Zustand store with
`persist`, an injected storage adapter per platform, a versioned schema, and a `sanitize` step that drops
invalid records on load instead of crashing. Sync across devices would be the next step (see below).

**Sample data on first run.** A portfolio demo with empty screens shows nothing. A deterministic, seeded
generator creates six believable months relative to today; a banner says it's sample data and one click
clears it for good.

**No chart or UI library.** The charts are a donut and grouped bars, about 150 lines of geometry in core
shared by `<svg>` and `react-native-svg`. That keeps the bundle small and gave full control over RTL.

**Native `<dialog>` on the web** gives focus trapping, Escape and the backdrop for free, and becomes a
bottom sheet on phones with CSS.

### Not done (and what I'd do next)

- **Sync and accounts** — e.g. Supabase with row-level security, keeping the local store as the offline cache.
- **Recurring transactions** (rent, salary) and bill reminders with local notifications.
- **Custom categories** and CSV import/export.
- **A native date picker** on mobile (the form takes `YYYY-MM-DD` with Today / Yesterday shortcuts).

## Testing

- **Unit tests (Vitest, 80+)** in `packages/core`: money parsing (including Arabic digits), date maths
  across months and leap years, reports, budget thresholds, goal pacing, chart geometry, i18n parity
  (every key and placeholder in both languages), store actions, persistence and recovery from bad data.
- **End to end (Playwright + system Chrome)**: the production web build — sample data, start fresh,
  validation, add/edit/delete, budgets going over, goals, reload persistence, Arabic + RTL + Arabic digits,
  dark mode, phone layout; and the React Native app through its web build. The screenshots above come from
  these runs.
- **CI (GitHub Actions)** runs all of it on every push and pull request.

## How I worked with AI

Built with Claude Code as a pair. The setup is committed so anyone continuing the project gets the same
behaviour: [`CLAUDE.md`](CLAUDE.md) (rules and gotchas), [`.claude/`](.claude) (permissions, an
auto-format hook, `/verify` and `/review` commands, a reviewer subagent, and skills for adding features
and translations). See [`docs/AI_WORKFLOW.md`](docs/AI_WORKFLOW.md) for how the work was split and checked.
