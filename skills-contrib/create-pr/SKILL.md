---
name: create-pr
description: Creates a GitHub PR with a ticket-prefixed title and narrative description. Use when the user wants to submit changes or open a PR.
---

# Create PR Skill

## Instructions

### Step 1: Gather Context
Identify the base branch:
```bash
BASE_BRANCH=$(git rev-parse --abbrev-ref origin/HEAD 2>/dev/null | sed 's@^origin/@@')
BASE_BRANCH=${BASE_BRANCH:-main}
```
Run the following to evaluate your changes:
- `git diff origin/$BASE_BRANCH...HEAD --stat`
- `git status -sb`

### Step 2: Compose PR Title
Format: `<ticket-id>: <concise title in sentence case>`
Example: `PROJ-123: add user authentication handler`

### Step 3: Compose Description
Follow this layout:
1. **Linked Issue**: Reference ticket links.
2. **At a Glance**: Code block showing the key changes in action.
3. **The Decision**: High-level summary of what was resolved.
4. **How It Fits Together**: Narrative of the step-by-step changes.
5. **Verification**: Command output showing tests passed.

## Don't Do
- Do not paste full file diffs or file-change tables.
- Do not prompt the user for confirmation if context is clear.
