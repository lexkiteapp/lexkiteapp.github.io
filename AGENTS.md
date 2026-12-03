# AGENTS.md – start here (any AI coding agent)

1. Read [HANDOVER.md](HANDOVER.md) first (architecture, data, security, commands, conventions, do-not-rewrite list), then [PROJECT_STATUS.md](PROJECT_STATUS.md) (P0/P1/P2, in-flight PRs) and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) (release gate).
2. Quick rules: [CLAUDE.md](CLAUDE.md) (every agent, not only Claude); [GEMINI.md](GEMINI.md): Antigravity ⇄ Claude split via `docs/agents/BOARD.md`.
3. Standard flow from task to live: `docs/PIPELINE.md` – read before editing. Core rules: `docs/METHODS.md`.
4. Code lookup first: `docs/CODEMAP.md`, `docs/codemap.json`. Topic docs: `docs/INDEX.md`.

## Rules for non-Claude agents

- One task = one branch from latest `main` of `lexkiteapp/lexkiteapp.github.io` = one PR. No direct push to `main`, no self-merge; Claude reviews (CI `required-gate` green + diff).
- Edit only your assigned file area (`docs/COORDINATION.md`); `git add <file>`, never `git add -A`.
- `npm run prepush` before every push; heavy builds and tests run on CI. Never merge on red CI.
- Never lower thresholds, delete tests or cut features to pass CI; never print or commit secrets (`docs/ACCOUNTS-LEDGER.md`).
- New UI strings in all 15 languages (`docs/I18N-PIPELINE.md`); UI follows Stitch "Lexkite Kit" (`docs/DESIGN-SYSTEM.md`).
