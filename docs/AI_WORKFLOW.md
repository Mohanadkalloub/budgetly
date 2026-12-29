# How this was built with AI

## Approach

1. **Scope first.** The product decisions (local-only data, the four features, English + Arabic) were
   made up front, because each one shapes the architecture: local-only means no backend and a persisted
   store; Arabic means RTL had to be designed in, not added later.
2. **Core before UI.** All maths and rules were written in `packages/core` with tests first (82 tests
   passed before the first screen existed). The UI was then written against tested functions.
3. **Look, don't assume.** Every screen was rendered in a real browser in English and Arabic, light and
   dark, desktop and phone, and the screenshots were reviewed before moving on. This caught real bugs a
   type checker can't see (below).
4. **Guardrails committed.** `CLAUDE.md` records the rules and every gotcha hit, so the next session
   (human or AI) doesn't rediscover them.

## What reviewing the output caught

| Problem                                                         | Found by                    | Fix                                                          |
| --------------------------------------------------------------- | --------------------------- | ------------------------------------------------------------ |
| Chart axis labels drawn over the bars in Arabic                 | Screenshot review (RTL)     | Keep the SVG LTR and mirror coordinates by hand              |
| Chart text scaled up to ~20px on wide screens                   | Screenshot review (desktop) | Draw at the measured pixel width instead of a scaled viewBox |
| Axis top of 10K for data peaking at 4.9K (half the chart empty) | Screenshot review           | Finer "nice" steps (1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8)      |
| Sidebar background ending at the first screen height            | Full-page screenshot        | Full-height column with a sticky inner panel                 |
| Donut centre amount cut off ("… 2,248.60") on mobile web        | Screenshot review (Arabic)  | Size by length; `adjustsFontSizeToFit` is a no-op on web     |
| "Transactions" truncated in the 5-tab bar                       | Screenshot review (phone)   | "History" as the tab label                                   |
| Sample goals always "behind" (no contribution this month)       | Screenshot review           | Sample data includes the current month                       |
| Duplicate text matched twice in E2E                             | E2E run                     | Scope assertions to the row                                  |

## Tooling in the repo

- `CLAUDE.md` / `AGENTS.md` — rules, commands, gotchas (read by Claude Code, Cursor, Codex).
- `.claude/settings.json` — allowed commands, denied destructive ones, and a hook that formats every edited file.
- `.claude/commands/verify.md`, `review.md` — the two checks run before every commit.
- `.claude/agents/reviewer.md` — a read-only reviewer that didn't write the code.
- `.claude/skills/add-feature`, `add-translation` — the steps for the two most common changes.
