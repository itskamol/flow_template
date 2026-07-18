---
name: git-commit-formatter
description: >-
  Formats git commit messages as Conventional Commits. Use whenever the user
  asks to commit changes or write a commit message.
---

# Git Commit Formatter Skill

Commit messages should be clear, descriptive, and professional, and adhere to Conventional Commits.

## Format

```
<type>(<scope>): <description>
```

## Allowed Types

| Type | Purpose | CHANGELOG Section |
|------|---------|-------------------|
| **feat** | New functionality | Features |
| **fix** | Bug fix | Bug Fixes |
| **docs** | Documentation only | - |
| **style** | Code formatting (whitespace, commas) | - |
| **refactor** | Code rewrite (not a fix or feature) | - |
| **perf** | Performance improvement | - |
| **test** | Adding or fixing tests | - |
| **chore** | Build, CI/CD, tooling | - |

## Writing good messages

### ✅ GOOD — clear and descriptive
```
feat(auth): add message forwarding detection for session tracking
fix(api): prevent duplicate login sessions for same user
refactor(database): optimize query in user aggregation pipeline
perf(cache): add redis index for session field to speed up queries
fix(storage): handle timeout with retry mechanism
```

### ❌ BAD — vague and unclear
```
fix: bug fix
feat: new feature
refactor: code changes
chore: updates
```

## Scope (module name)

Scope should indicate the affected module, service, package, or component (e.g., `auth`, `api`, `db`, `ci`, `docs`, `logger`).

## Description rules

1. **Imperative mood** — "add", "fix", "update" (not "added"/"fixed").
2. **Lowercase start**, no trailing period.
3. **~50 character** subject; keep it tight.
4. Explain *what* changed, not just "fix bug".

## Templates

```
feat(<module>): implement <what was added> for <purpose>
fix(<module>): handle <edge case> when <condition>
refactor(<module>): extract <function> into <location>
perf(<module>): add index for <field> to speed up <query>
```

## Breaking changes

```
feat(api)!: change response format for user endpoint

BREAKING CHANGE: The response now returns `items` instead of `data` array.
Migration: update all client calls to use `response.items`.
```

## Body (optional, for complex changes)

```
fix(api): handle connection disconnection without token

The previous implementation assumed token was always present,
causing crashes when clients disconnected unexpectedly.

- Add null check for token
- Fall back to clientId for identification
- Log disconnection cause for debugging
```

## Instructions

1. **Analyze** the staged changes.
2. **Classify** the primary type (feat, fix, refactor…).
3. **Scope** to the affected module/service.
4. **Describe** what was done, imperatively.
5. **Review** how it will read in the CHANGELOG.

## Don't Do

1. Don't use vague subjects ("fix bug", "update code").
2. Don't capitalize the subject or end it with a period.
3. Don't omit the scope.
4. Don't reference transient artifacts.
