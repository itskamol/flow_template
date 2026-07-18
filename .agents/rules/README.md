# Agent Rules Index

Actionable guidelines for agents and developers. Keep narrative in `docs/` and use these rules for quick enforcement.

## Canonical Home & Sync
Every rule lives in `.agents/rules/<name>.mdc` (the only git-tracked copy).
```bash
pnpm rules:sync           # (Re)generate the symlink trees
pnpm lint:rules:symlinks  # Verify trees are in sync (CI check)
```

## Always Apply
- [read-agents-md.mdc](./read-agents-md.mdc) — Read AGENTS.md on entry
- [doc-maintenance.mdc](./doc-maintenance.mdc) — Keep docs, READMEs, and rules up-to-date
- [karpathy-guidelines.mdc](./karpathy-guidelines.mdc) — Karpathy-inspired guidelines to reduce common LLM coding mistakes
- [skills-and-subagents.mdc](./skills-and-subagents.mdc) — When to use a skill vs. a sub-agent


## Coding Style
- [typescript-best-practices.mdc](./typescript-best-practices.mdc) — TypeScript conventions
