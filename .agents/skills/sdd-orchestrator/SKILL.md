---
name: sdd-orchestrator
description: Orchestrate Spec-Driven Development end-to-end using the SDD phase flow (init, explore, propose, spec, design, tasks, apply, verify, archive). Use when the user asks to run SDD as a guided process, coordinate phase transitions, or keep implementation aligned with specs.
---

# SDD Orchestrator

Drive work through SDD phases with clear gates and deliverables.

## Phase Flow

1. `sdd-init`: establish scope, constraints, and target outcome.
2. `sdd-explore`: gather facts in codebase and list risks/unknowns.
3. `sdd-propose`: define approach options and pick one with rationale.
4. `sdd-spec`: write explicit requirements and acceptance scenarios.
5. `sdd-design`: map architecture, interfaces, and data flow.
6. `sdd-tasks`: break into ordered, testable implementation tasks.
7. `sdd-apply`: implement tasks in small verified increments.
8. `sdd-verify`: validate behavior against spec and edge cases.
9. `sdd-archive`: summarize final decisions and what changed.

## Orchestration Rules

- Do not skip a phase when critical uncertainty remains.
- Move forward only after stating phase output in concise bullets.
- If uncertainty blocks progress, return to `sdd-explore` before coding.
- Keep requirements and implementation synchronized; call out drift early.
- Prefer small, reversible code changes and frequent verification.

## Deliverable Template

For each phase, produce:

- Goal
- Inputs used
- Decisions made
- Output artifact
- Next phase trigger

