# Meridian Close V35 handover

Last checkpoint 2026-12-21 21:40:54 UTC

## Resume here

V35 complete release integration, leases, payables and Numeric coverage review.

**Next action**

V36 add isolated balanced journal sandbox and test-v36.cjs for posting, duplicate IDs, roles, locked periods, reversals and trial balance. Keep Numeric product map current. No automatic external posting or auditor portal.

**Blockers and limits**

Local prototype with simulated accounting roles. No production isolation or full ERP. Browser, native Excel, live Dynamics, OpenAI and Claude clients untested. MCP tested over local stdio. GBP only. See Product map for partial capabilities and gaps. Use fictional data.

## Verification

Passed 64 suites against the staged build with Node and Python. test-accepted-differences.cjs, test-bank-agent.cjs, test-bank-rec.cjs, test-checklist-import.cjs, test-control-testing.cjs, test-controls.cjs, test-currency.cjs, test-d365-suggestions.cjs, test-d365-ui.cjs, test-d365.cjs, test-excel.cjs, test-files.cjs, test-flux.cjs, test-group-translation.cjs, test-journals.cjs, test-matching-rec.cjs, test-matching.cjs, test-missing-recs.cjs, test-month-lock.cjs, test-notifications.cjs, test-organiser.cjs, test-rec-items.cjs, test-rec-sync.cjs, test-requests.cjs, test-review-notes.cjs, test-schedule-rec.cjs, test-second-journals.cjs, test-second-reviewer.cjs, test-sign-in.cjs, test-signed-in-profile.cjs, test-v10.cjs, test-v11.cjs, test-v12.cjs, test-v13.cjs, test-v14.cjs, test-v15.cjs, test-v16.cjs, test-v17.cjs, test-v18.cjs, test-v19.cjs, test-v20.cjs, test-v21.cjs, test-v22.cjs, test-v23.cjs, test-v24.cjs, test-v25.cjs, test-v26.cjs, test-v27.cjs, test-v28.cjs, test-v29.cjs, test-v3.cjs, test-v30.cjs, test-v31.cjs, test-v32.cjs, test-v33.cjs, test-v34.cjs, test-v35.cjs, test-v4.cjs, test-v5.cjs, test-v6.cjs, test-v7.cjs, test-v8.cjs, test-v9.cjs, test.cjs. UI simulation and mocked connectors only. Live browser and production services remain unverified.

## Recent checkpoints, newest first

- 2026-12-21 21:40:54 · V35 · V35 passed all 64 automated suites.
- 2026-12-21 21:40:36 · V35 · Verification started
- 2026-12-21 21:34:51 · V35 · V35 passed all 62 automated suites.
- 2026-12-21 21:34:32 · V35 · Verification started
- 2026-12-21 21:31:17 · V35 · V35 passed all 61 automated suites.
- 2026-12-21 21:31:01 · V35 · Verification started
- 2026-12-21 21:25:11 · V35 · V35 passed all 58 automated suites.
- 2026-12-21 21:24:57 · V35 · Verification started
- 2026-12-21 21:19:06 · V35 · V35 passed all 55 automated suites.
- 2026-12-21 21:18:53 · V35 · Verification started
- 2026-12-21 21:18:40 · V35 · V35 passed all 55 automated suites.
- 2026-12-21 21:18:28 · V35 · Verification started

## Recovery

Run python3 handoff.py status before editing. That command compares current source with the checkpoint even if the preceding agent stopped abruptly. Read CLAUDE.md for the module map, controls and build instructions. Use the newest working folder or checkpoint ZIP if it has edits newer than the release. A checkpoint ZIP contains source only.
