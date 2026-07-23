# Agents — Project Name

Welcome to the data/application layer. This file serves as the main entry point for AI agents.

## Start Here
- [Docs Index](docs/README.md) — How the documentation is organized
- [Architecture Overview](docs/architecture/overview.md) — High-level design and layering
- [Rules Index](.agents/rules/README.md) — All agent rules organized by topic

## Project Overview
**[Project Name]** is a [short description of your project].
- **Core Technology**: [e.g., Next.js, Node.js, TypeScript, PostgreSQL]
- **Key Feature 1**: [Description]
- **Key Feature 2**: [Description]

## Where Skills and Rules Live
- **Rules — canonical home:** `.agents/rules/<name>.mdc` (the only git-tracked copy). The `.cursor/rules/` and `.claude/rules/` trees are gitignored presentation mirrors containing relative symlinks back to `.agents/rules/`.
- **Skills — canonical home:** `skills-contrib/<skill-name>/SKILL.md`. `.claude/skills/` and `.agents/skills/` are symlink mirrors.
- **Rule/Skill edits:** Always edit the files at their canonical path, not via the symlink.

## Golden Rules
- Use `pnpm`, not `npm`.
- Build with `pnpm build`.
- Never use `any` in TypeScript.
- Always write tests before creating or modifying implementation.
- Don't add comments if avoidable; prefer code that clearly expresses its intent.
- Keep documentation and rules current when changing features.
- Source of Truth Hierarchy: Code, Types, and Executable Tests are the ULTIMATE source of truth. Prose docs are derived hints. If prose docs conflict with code, trust code, update docs, and log `[DOCS DIVERGENCE] [YYYY-MM-DD] [Status: Fixed] <module>: <reason>` in walkthrough.md.
- Executable Invariants & Discoverability: Encode framework edge cases, gotchas, and invariants as executable tests named `test/invariants/<module>.invariant.spec.ts`.
- Un-bypassable CI Gates: Server-side CI workflows (e.g. `.github/workflows/ci.yml`) enforce `pnpm verify`, `pnpm docs:check` (docs sync), and linters. PRs failing any check are rejected automatically.

## Common Commands
```bash
pnpm build          # Build the workspace/project
pnpm test           # Run unit and integration tests
pnpm lint           # Check lint rules
pnpm typecheck      # Type check TypeScript codebase
```

## Core Concepts
### [Concept 1, e.g., ExecutionContext]
[Description of the pattern/concept and how it's passed or structured.]

### [Concept 2, e.g., Data Access Seam]
[Description of the database access layer, repository pattern, etc.]

## Ask First
- Major architectural changes or refactoring.
- Modifying core database schemas.
- Changes affecting CI pipelines.
EOF
