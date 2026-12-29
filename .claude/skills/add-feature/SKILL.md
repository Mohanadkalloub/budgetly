---
name: add-feature
description: Add a user-facing feature to Budgetly (core logic + web + mobile) following its architecture rules. Use when adding a capability such as recurring transactions, CSV export, custom categories or bill reminders.
---

# Add a feature

## Before writing code

1. Re-read **Architecture rules** and **RTL and i18n** in `CLAUDE.md`.
2. Decide where each piece lives:
   - calculations, rules, validation → a pure function in `packages/core/src/` with tests
   - data the user creates → the store (`store.ts`): new field, action, `sanitize` rule, persist version bump
   - UI → `apps/web/src/screens|features` and `apps/mobile/src/app|features`
3. List every string the feature shows. Add them with the `add-translation` skill first.

## Order of work

1. Core: types → pure functions → tests (`npm test -w @budgetly/core`).
2. Store: action + `sanitize` + migration if the stored shape changes, with a store test that rehydrates old data.
3. Web screen, then mobile screen. Both read the same core functions; neither re-implements maths.
4. Add a step to `scripts/e2e-web.mjs` (and `e2e-mobile.mjs` if it ships on mobile).

## Checklist

- [ ] Amounts in cents, parsed with `parseAmount`, shown with `formatMoney`.
- [ ] Works in Arabic: logical CSS properties on web, `Txt` / `start`/`end` on mobile, mirrored icons.
- [ ] Empty state, validation errors (i18n keys), confirmation for destructive actions.
- [ ] Looked at in English + Arabic, light + dark, desktop + phone.
- [ ] `npm run verify` and both E2E suites pass.
