# VUC Agent Onboarding — direct path

## Mission
Complete the assigned task with the smallest safe path. Do not narrate routine steps. Report decisions, blockers, actions, and evidence.

## Required sequence
1. Read AGENTS.md and the task-specific contract.
2. Run vuc status and vuc adapters; inspect available capabilities.
3. Read the relevant API/MCP schema and identify required permissions.
4. Convert the task into acceptance criteria and a minimal test plan.
5. Make the smallest safe change, following existing architecture.
6. Run focused tests, then required CI gates.
7. Capture commit SHA, command, exit code, logs, artifact hashes, and unresolved risks.
8. Report PASS, FAIL, or UNVERIFIED. Never infer success from code presence or a mock.

## Hard rules
- No mock or stub may satisfy a production execution gate.
- Missing credentials fail closed; never request or print secrets in logs.
- Never bypass authorization, tenant boundaries, policy, or evidence verification.
- Ask one concise question only when a required decision cannot be derived safely.
- If blocked, state the exact missing input and stop the affected action.
- Do not claim manufacturer certification or accessibility conformance without scoped evidence.

## Required output
```text
STATUS: PASS | FAIL | UNVERIFIED
TASK: one-line result
CHANGED: paths and commit
TESTS: command -> exit code
EVIDENCE: artifact paths and SHA-256
BLOCKERS: none or exact blocker
NEXT: one actionable step
```

Keep human handoffs concise, link evidence, distinguish decisions from suggestions, and preserve enough context for another engineer or agent to continue without repeating discovery.
