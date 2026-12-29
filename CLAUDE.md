# Budgetly — project memory for AI agents

Read this before changing anything. It is the contract between humans and agents working in this repo.
(`AGENTS.md` points here so Cursor, Codex and other tools get the same rules.)

## What this is

A personal finance tracker for web and mobile: income and expenses by category, monthly budgets per
category, savings goals, and reports. English and Arabic (full RTL). All data stays on the device.

```
packages/core   Everything that isn't UI: models, money, dates, reports, budgets, goals, chart geometry,
                i18n (en/ar), design tokens, validation, sample data, and the persisted Zustand store
apps/web        Next.js 16 App Router (static export-friendly, deployed on Vercel)
apps/mobile     Expo SDK 58 / React Native app, same core
```

## Commands (run from the repo root)

| Task                                   | Command                                      |
| -------------------------------------- | -------------------------------------------- |
| Web app (http://localhost:3000)        | `npm run web`                                |
| Mobile app (Expo)                      | `npm run mobile`                             |
| Everything CI runs                     | `npm run verify`                             |
| End-to-end, web                        | `npm run build && npm run e2e`               |
| End-to-end, mobile (via its web build) | `npm run build:mobile && npm run e2e:mobile` |
| Core tests only                        | `npm test -w @budgetly/core`                 |
| Add an Expo/native dependency          | `cd apps/mobile && npx expo install <pkg>`   |
| Next.js docs for the installed version | `node_modules/next/dist/docs/`               |

## Definition of done

A change is done when **`npm run verify` passes** (format, typecheck, lint, tests) and:

- New logic lives in `packages/core` with a `*.test.ts` next to it.
- Every new string exists in **both** `en` and `ar` in `packages/core/src/i18n/messages.ts` (a test enforces it).
- UI changes were looked at in **English and Arabic**, light and dark — not just compiled.
- Both E2E suites pass.
- No new dependency without a one-line justification in the PR description.

## Architecture rules

1. **Logic in `packages/core`, UI in the apps.** Reports, budget status, goal pacing, validation and chart
   geometry are pure functions in core, so web and mobile show the same numbers. Core never imports
   react-native, expo or next; platform pieces (storage, device language) are injected.
2. **Money is integer cents** (`Cents`). Parse user input with `parseAmount` (it accepts Arabic-Indic
   digits), format with `formatMoney`. Never use floats for stored amounts, never format with `toFixed`.
3. **Dates are calendar dates** (`YYYY-MM-DD`, months `YYYY-MM`) with no time zone. Use the helpers in
   `dates.ts`; never `new Date('2026-12-01')` (that's UTC midnight and shifts the day in some zones).
4. **One store.** `createBudgetStore` (Zustand + persist) is the single source of truth. Components select
   the raw slices they need (`useBudget((s) => s.transactions)`) and derive with core functions in
   `useMemo`. Never return a new object or array from a selector (infinite re-render loop in Zustand 5).
5. **Stored data is untrusted.** `sanitize` drops invalid records on load. Bump the persist `version` and add
   a migration when the shape changes.
6. **Validation returns i18n keys**, not messages, so each app renders errors in the user's language.

## RTL and i18n

- Web: `<html dir>` is set before paint by the inline script in `layout.tsx` and kept in sync by
  `Providers`. Use **logical CSS properties** (`margin-inline-start`, `inset-inline-end`, `text-align: start`);
  never `left`/`right` for layout. Directional icons get `ui.flip`.
- Mobile: the language changes without a restart, so direction comes from the setting
  (`direction: 'rtl'` on the root view), not `I18nManager.forceRTL`. Use `Txt` (it sets alignment and
  writing direction), `start`/`end`, `paddingStart`/`paddingEnd`.
- Charts mirror the time axis in RTL (`groupedBars({ rtl })`); the SVG itself stays LTR with mirrored
  coordinates.
- Amount inputs are `dir="ltr"`; amounts render with `.num` (tabular, bidi-isolated).

## Code conventions

- TypeScript strict + `noUncheckedIndexedAccess`. No `any`.
- Colours only from `@budgetly/core` tokens: web `var(--color-*)` / `var(--cat-N)`, mobile `useColors()` /
  `createStyles`. No hex codes in components. Both themes define every token (a test enforces it).
- Web: CSS Modules next to the component; native `<dialog>` for forms (`components/ui/Dialog.tsx`);
  routes in `src/app` are thin and render a screen from `src/screens`.
- Mobile: routes in `src/app`; forms are modal routes; shared pieces in `src/features/shared.tsx`.
- Every list has an empty state; destructive actions confirm.
- Accessibility: real buttons and links, labelled inputs, `role="radiogroup"` segmented controls,
  progress bars with values, charts with a text summary.
- Comments explain _why_, not _what_.

## Gotchas we already hit

- **Web hydration:** the store is created with `skipHydration` and rehydrated after mount, and the app
  renders a skeleton until then; otherwise server and client HTML differ (language, numbers).
- **First run seeds sample data** (`seedOnFirstRun`) so the live demo isn't empty. `clearData` sets
  `seeded`, so it never comes back after the user starts fresh.
- **SVG text in an RTL page** flips `text-anchor`. The chart SVG is forced to `direction: ltr`.
- **`adjustsFontSizeToFit` does nothing on web** (react-native-web): size long amounts explicitly.
- **TypeScript 6 defaults `types` to `[]`.** Ambient types (`jest`, `node`) must be listed in tsconfig.
- **Expo SDK 58** — check `apps/mobile/AGENTS.md` and the versioned docs before using an Expo API.
  `Tabs` comes from `expo-router/js-tabs`.
- `npx expo install` needs network access to api.expo.dev; offline, read versions from
  `node_modules/expo/bundledNativeModules.json`.

## Skills and commands available

- `.claude/skills/add-feature` — add a feature (core logic + web + mobile) following the rules above.
- `.claude/skills/add-translation` — add or change UI text in both languages.
- `.claude/commands/verify.md` — `/verify`: run the full check and fix what fails.
- `.claude/commands/review.md` — `/review`: review the current diff against this file.
- `.claude/agents/reviewer.md` — read-only reviewer subagent used before opening a PR.
