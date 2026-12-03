# AGENTS.md – start here (any AI coding agent)

1. Read [HANDOVER.md](HANDOVER.md) first. It covers architecture, data, security, commands, conventions and the do-not-rewrite list.
2. Then read [PROJECT_STATUS.md](PROJECT_STATUS.md) for the current P0/P1/P2 issues and in-flight PRs, and [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) for the release gate.
3. Rules:
   - [CLAUDE.md](CLAUDE.md): repo-wide rules, which apply to every agent.
   - [GEMINI.md](GEMINI.md): Antigravity ⇄ Claude work split, using `docs/agents/BOARD.md`.
4. Code lookup: `docs/CODEMAP.md` and `docs/codemap.json`. Topic docs: `docs/INDEX.md`, one line per doc.
5. Never commit secrets. Heavy builds and tests run on CI. Never merge on red CI.
