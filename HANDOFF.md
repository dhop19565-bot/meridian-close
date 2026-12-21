# Meridian Close V35 handover

Last checkpoint 2026-12-21 18:28:25 UTC

## Resume here

V35 complete release integration, leases, payables and Numeric coverage review.

**Next action**

V36 add isolated balanced journal sandbox and test-v36.cjs for posting, duplicate IDs, roles, locked periods, reversals and trial balance. Keep Numeric product map current. No automatic external posting or auditor portal.

**Blockers and limits**

Local prototype with simulated accounting roles. No production isolation or full ERP. Browser, native Excel, live Dynamics, OpenAI and Claude clients untested. MCP tested over local stdio. GBP only. See Product map for partial capabilities and gaps. Use fictional data.

## Verification

Passed 35 suites against the staged build with Node and Python. test-excel.cjs, test-v10.cjs, test-v11.cjs, test-v12.cjs, test-v13.cjs, test-v14.cjs, test-v15.cjs, test-v16.cjs, test-v17.cjs, test-v18.cjs, test-v19.cjs, test-v20.cjs, test-v21.cjs, test-v22.cjs, test-v23.cjs, test-v24.cjs, test-v25.cjs, test-v26.cjs, test-v27.cjs, test-v28.cjs, test-v29.cjs, test-v3.cjs, test-v30.cjs, test-v31.cjs, test-v32.cjs, test-v33.cjs, test-v34.cjs, test-v35.cjs, test-v4.cjs, test-v5.cjs, test-v6.cjs, test-v7.cjs, test-v8.cjs, test-v9.cjs, test.cjs. UI simulation and mocked connectors only. Live browser and production services remain unverified.

## Recent checkpoints, newest first

- 2026-12-21 18:28:25 · V35 · V35 passed all 35 automated suites.
- 2026-12-21 18:28:22 · V35 · Verification started
- 2026-12-21 18:28:22 · V35 · V35 cumulative release. Finance desk, scheduled registers, posting, bank and IC checks, usage intake, reporting, onboarding, recovery and read-only MCP. README and Claude Code guidance updated.
- 2026-12-21 18:27:09 · V35 · V35 passed all 35 automated suites.
- 2026-12-21 18:27:06 · V35 · Verification started
- 2026-12-21 18:26:50 · V35 · V35 passed all 35 automated suites.
- 2026-12-21 18:26:47 · V35 · Verification started
- 2026-12-21 18:26:47 · V35 · Fixed schedule previews. Added event intake, contract comparisons and owner queue.
- 2026-12-21 18:24:51 · V35 · Interrupted or failed during test-v35.cjs
- 2026-12-21 18:24:49 · V35 · Verification started
- 2026-12-21 18:24:49 · V35 · Integrated term leases, bill payments, allocations, local read-only MCP, coverage map and close pack.
- 2026-12-21 18:22:16 · V35 · Started · V35 complete release integration, leases, payables and Numeric coverage review.

## Recovery

Run python3 handoff.py status before editing. That command compares current source with the checkpoint even if the preceding agent stopped abruptly. Read CLAUDE.md for the module map, controls and build instructions. Use the newest working folder or checkpoint ZIP if it has edits newer than the release. A checkpoint ZIP contains source only.
