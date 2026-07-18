---
name: design-loop
description: >-
  Explore the codebase to find automation candidates, then design a safe,
  verifiable execution loop (or one-off automation) around one of them. Use
  when onboarding to an area, planning recurring work, or setting up any
  agent that runs unattended — scheduled triage, CI-failure sweeps,
  dependency bumps, batch refactors. Guides candidate selection, a
  machine-verifiable "done" condition, risk assessment, and state that
  survives across sessions.
---

# Designing an automation loop

An **automation loop** is a small system that finds work, does it, checks itself, records what happened, and picks up the next item — running unattended on a cadence, not one turn at a time. This skill is the workflow for deciding *whether* a task should become a loop and *how* to build it safely.

The loop does not replace prompting. It sits on top of it. Reach for this skill when a task repeats often enough that hand-driving it wastes time, **and** its completion can be checked by a machine. If either half is missing, drive the task by hand instead.

## The core filter

Before anything else, ask one question about the candidate task:

> **Can a machine verify "done"?**

- **Yes** → it's a loop candidate. Continue.
- **No** → stop. Build the verification first (a test, a lint rule, a script that exits non-zero on failure), *then* come back. A loop with no checkable stopping condition drifts silently and ships unattended mistakes.

For this project, the default verification is the project checkpoint:

```bash
pnpm run test:scripts
```

If a candidate can't lean on that (or a narrower test target, or a purpose-built check script), treat "done" as undefined and fix that before automating.

## Workflow

### 1. Find the candidate — repetitive, boring, verifiable

Look for work that recurs and that you already know how to check:

- Manual daily/weekly chores: sweeping CI failures, triaging incidents, bumping dependencies, regenerating fixtures.
- "I do this every time" patterns — prime candidates.
- One-off tasks are **not** loops. Prompt them by hand.

Pick the single most-repeated task whose "done" is most cleanly verifiable. Start there; expand later.

### 2. Pin down the stopping condition

Write the exact condition that means the loop is finished, in terms a machine evaluates:

- Which command proves success (e.g., `pnpm run test:scripts`, a custom script that exits non-zero on failure).
- What "no work left" looks like (empty triage queue, clean diff, all checks green).

If you can't write this condition down as a command, return to § The core filter.

### 3. Capture hidden project knowledge

The loop runs cold every session and will guess anything you leave implicit. Before automating, make sure the knowledge it needs is written down where it will be re-read:

- Build / run / test commands (already in `AGENTS.md` → *Common Commands*).
- Conventions and unwritten history. These live in `.agents/rules/`.
- Anything the loop would otherwise re-derive belongs in a rule (a short "do/don't") or a skill (a workflow), not in the loop's prompt.

If you find yourself writing project facts into the loop definition, move them into a rule or skill instead — a rule is re-read every session; a prompt is not.

### 4. Assess risk before granting autonomy

Decide what the loop is allowed to touch, and gate accordingly.

- **High risk** — anything under *Ask First* in `AGENTS.md`: significant refactors, public API contracts, CI/CD configs, or policy-enforcement / encryption semantics. Require explicit human approval per turn and a separate reviewer (see `skills-and-subagents` rule). Never let a loop merge these unattended.
- **Low risk** — reversible, side-effect-free work (formatting, doc updates, adding tests, local triage notes). Higher autonomy is fine.

When unsure which bucket a task is in, treat it as high risk.

### 5. Keep the writer separate from the checker

The agent that produced a change is a poor judge of it. For any loop that lands changes:

- Have a **separate** reviewer evaluate the diff against the spec and the project rules — a different sub-agent, ideally a different model. See the `skills-and-subagents` rule for when a sub-agent is worth the token cost.
- The loop's "done" is a *proof*, not the producer's claim. The stopping condition from step 2 is what the checker verifies.

### 6. Persist state across sessions

The agent forgets between runs; the repo does not. Give the loop a state file so tomorrow's run continues where today's stopped:

- A committed `progress.md` (or a per-loop notes file) recording what was tried, what passed, and what's still open.
  Use this simple format for `progress.md`:
  ```markdown
  # Loop Progress: [Loop Name]

  - **Target/Goal**: [Clear description of what the loop is automating]
  - **Verification Command**: `[Command to verify success]`

  ## Tasks
  - [ ] Remaining task 1
  - [x] Completed task 2

  ## Log / History
  - [Date] - [Change description] - [Verification status: Pass/Fail]
  ```
- Keep durable state on disk, not in the conversation. A tight state file is what keeps a run cheap and resumable.

### 7. Wire the cadence last

Only once steps 1–6 hold, attach the schedule using whatever loop/schedule primitive your harness provides (a recurring command, a cron/scheduled agent, or a CI job). Cadence is the easy part and the last part — don't automate a task whose "done", risk, and state you haven't settled.

## Minimal first loop

Prove the shape on one low-risk task before building anything elaborate:

1. Write `progress.md` — target, done, still-open.
2. Point the loop at it: "read `progress.md`, do the next open item, run verification, record the result, stop."
3. Run it once unattended, then read what it did. Expand only after it's reliable.

## Anti-patterns

- **Automating a task with no machine-checkable "done."** The loop drifts and ships unattended mistakes. Build the check first.
- **Baking project facts into the loop prompt** instead of a rule/skill. The prompt isn't re-read the way a rule is; the knowledge rots.
- **Letting the producer grade its own work.** Separate the checker (§ 5).
- **Granting autonomy over *Ask First* territory.** API contracts, CI/CD, and core logic always need a human. Never unattended.
- **Wiring the cadence first.** Schedule is last; "done", risk, and state come before it.
- **Skipping the state file.** Without on-disk state every run starts cold, repeats work, and can't resume.
- **Reading the loop's output less than you'd read your own.** Unread output is how comprehension debt compounds — the loop moving fast is not the same as you understanding what shipped.
