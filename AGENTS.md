# Meridian Close: agent instructions

This file is the single source of truth for every coding agent on this repo (Codex, ChatGPT, Claude Code or anything else). CLAUDE.md only points here. Work may be handed between tools mid-feature, so leave the repo in a state the next agent can pick up cold.

## Start every session

1. Read this file, then **HANDOVER.md** (current state, decisions, next steps, open questions).
2. `git status` and `git log --oneline -15`. Check open branches and PRs.
3. Run the build once before editing so you know the baseline is green: `python3 build.py`.

## Build and test

- Needs Python 3.10+ and **Node.js 24+** (worker.cjs uses `node:sqlite`). No npm install.
- `python3 build.py` renders `Meridian_Close_V<VERSION>.html` from `dist/`, copies sources to a temp folder, runs every root `test*.cjs` against the rendered HTML, then writes the HTML and a source ZIP to `build/`. Any failing suite fails the build.
- Run one suite: build first, then `node test-v13.cjs build/Meridian_Close_V35.html`. Suites that do not read the HTML (for example `test-d365.cjs`) run with plain `node test-d365.cjs`.
- `python3 tools/check_names.py` blocks employer and client names (see Rules). CI runs it on files and commit messages.
- CI (`.github/workflows/ci.yml`) runs both on every push to main and every PR. Do not merge red.
- build.py also rewrites `HANDOFF.md` and `progress.json` (the ChatGPT-era checkpoint log). Commit those changes with your PR. Do not hand-edit them. HANDOVER.md is the human-readable log you maintain.

## Git workflow

- `main` is always green. Work on a branch (`feature/<short-name>`), one focused change per PR. Keep PRs small.
- **Every PR updates HANDOVER.md**: what changed, decisions made, the exact next step and any open questions. This is how the next agent (possibly a different tool) resumes.
- Commit early when stopping mid-task, even if incomplete. Push a WIP branch and record the unfinished step in HANDOVER.md so nothing lives only in one tool's chat history.
- Generated output is not committed: `Meridian_Close_V*.html` and `build/` are gitignored. Releases come from CI artifacts or a local build.
- `VERSION` is the release number. It also names the HTML, the browser storage key and worker files, so a bump starts separate browser storage. Bump it only for a deliberate release and note migration effects in HANDOVER.md.

## Rules

- **Never commit real company data, employer or client names, people's details, credentials, tokens or `local-data/`.** Use fictional entities only. CI fails if a blocked name appears anywhere in files or commit messages. If you need to block another name, add only its SHA-256 hash to `tools/check_names.py`, never the word.
- No automatic postings to any ERP. Integrations are read-only unless the user explicitly says otherwise.
- Meridian is not an accounting engine. The ERP holds the books. Meridian imports, checks, reconciles and documents.
- ERP data enters through an adapter (`dist/erp-adapter.js` contract once it lands). File imports and live connectors must return the same canonical shape so they are interchangeable.
- The newest user request beats anything proposed in HANDOVER.md.

## Product

This is Darcy’s UK month-end close product. A finance team can manage companies, trial balances, evidence, invoice checks, approvals and client-built apps. Keep it usable by a management accountant without code. Keep GBP amounts readable, contrast strong and the next action obvious. Follow the user's latest request. The suggested next release in the handover is a fallback.

## V35 direction

Darcy wants the whole Numeric product range. Treat the public catalogue as a scope target and maintain the evidence in dist/coverage35.js. Distinguish narrow working flows, integrations requiring live verification and unavailable capabilities. Never certify parity from a test count. Preserve the separate close product, evidence linkage and internal-only pack. The versioned release is cumulative.

- dist/control30.js groups the Finance desk and runs GL monitors. dist/adjust16.js dispatches the longest matching module ID. Add new scripts in index.html before app.js and in test.cjs and test-v3.cjs. Register a module and a tab in tabs30. Keep numeric views used in legacy tests stable.
- dist/posting25.js guards adjustment exports. dist/support26.js handles open items. dist/register27.js owns shared approvals, contract terms, schedules and billing. dist/property28.js, debt29.js and schedules35.js register calculators. Add each register to routes35 and test review transitions. dist/usage35.js reconciles events and extends the overview.
- dist/journals36.js handles journals people write. dist/missing-recs.js creates reconciliations for trial balance accounts that have none. dist/schedule-feed.js feeds approved schedule balances into reconciliations. dist/bank31.js links bank and ledger movements. dist/matrix32.js controls bilateral openings, splits and suggestions. dist/reports33.js contains dimensional views. dist/setup34.js starts separate workspaces. dist/pack24.js includes the new evidence. worker.cjs adds priority ranking, SQLite state recovery and the optional read-only MCP process. Test CLI changes with disposable databases only.
- The V36 journal sandbox proposed in the V35 handover is on hold. Meridian does not build its own accounting engine. The ERP (D365 first) stays the book of record. Meridian imports and reads from it. See HANDOVER.md for the current next step.

## Source map

- Edit dist/ directly. The numbered HTML is generated. dist/index.html sets script order. dist/app.js handles navigation, dialogs, actions and browser storage. dist/style.css holds responsive and contrast rules. dist/home7.js contains the overview and next steps.
- dist/model.js contains balances, review state and dependencies. dist/planning.js and dist/views.js handle workspaces, CSV imports and snapshots. dist/register.js handles the browser vault, ZIP/XML export and stored state.
- dist/excel.js reads XLSX. dist/evidence9.js owns range checks, rollover and app-linked support. dist/workpapers9.js contains the hub, mapping panels and Excel exports. dist/prepay.js and dist/prepay-ui.js handle schedules and invoices. Start with test-v9.cjs and test-excel.cjs.
- dist/ledger10.js parses transaction exports. dist/ledger-ui10.js contains staging, preview, column mapping, storage preflight and the manual workbook refresh. dist/analysis11.js groups by entity, month and account or voucher, checks exceptions and provides drill-downs. dist/investigate12.js handles task linkage, trial balance comparison, Excel export and reopening on replacement. dist/variance13.js stores arithmetic explanations and explicitly flags stale commentary. Run test-v10.cjs through test-v13.cjs when changing these modules.
- GL data sits in workspace.gl10. A transaction import replaces complete company months and records control totals. GL drill-down uses a separate selected period. Never assign movement to a closing balance. Keep evidence, review and role guards intact. The local parser also stages manual Dynamics refreshes. The watch feature is browser-session only.
- dist/watch14.js monitors linked files, desk15.js handles local GL questions and adjust16.js registers Finance desk modules. journal17.js controls adjustment sign-off, inter18.js handles matching, report19.js handles P&L, access20.js displays the worker scope, sync21.js retrieves posted ledger lines, group22.js models group eliminations, cash23.js projects weekly balances, pack24.js compiles local ZIPs. See README.md and test-v14.cjs through test-v24.cjs. Preserve the offline Close lab and test exports without first navigating to GL.
- The user specifically excluded building an auditor portal. Keep the pack an internal download only. No automatic ERP postings. Demo profiles remain simulated. Optional worker access uses login-scoped workspace views with editor/viewer server checks. Never package real settings or secrets.
- dist/schema8.js, dist/builder8.js and dist/apps8.js handle custom fields, records and approvals. dist/engine.js runs rules. dist/flow.js, dist/canvas.js, dist/natural.js, dist/composer.js, dist/reviews.js, dist/agent7.js and dist/studio.js cover automation design and review.
- worker.cjs provides the optional local SQLite worker, CSV intake, AI and Dynamics adapters. dist/bridge.js synchronises with it. Keep shared modules free of browser dependencies and include them in the worker's shared list where required. Check README.md for start commands and optional settings.
- dist/erp-adapter.js defines the ERP adapter contract (canonical GL/TB shape, registry, GL-to-TB tie-out, bridge into ledger10). dist/erp-d365.js is the D365 CSV adapter. Both are browser-free and loaded by index.html after ledger10.js. ledger-ui10.js detects a D365 GL export (AccountingCurrencyAmount + IsCredit headers), validates it with the adapter, then hands the lines to the normal mapping and preview. Schema: docs/d365-import.md. Synthetic data: fixtures/d365/ is generated by tools/make-d365-synthetic.cjs, so regenerate it rather than editing it. dist/d365-tb.js adds the read-only Check D365 TB panel on the GL screen. It uses company codes remembered in gl10.d365codes at GL import and erpTieOut. D365 settings (segment order, IC dimension, IC account → counterparty) live in db.d365opts. inter18 resolves counterparties by company name or D365 code and accepts several IC account codes. control30 monitors have an optional `below` amount and a debit-only type. Tests: test-d365.cjs (adapter, data) and test-d365-ui.cjs (GL import screen, TB tie-out, IC/bank/capitalisation checks on the synthetic data).
- Worker controls (docs/worker-controls.md): scrypt password hashes in the access file (`--hash-password`), sign-in lockout, and an append-only hash-chained `audit` table (`store.audit`, `--audit`, `--audit-verify`). Log every new server-side decision through `log()` in createHandler. Close-task sign-off is enforced in `reviewChanges` (worker.cjs) for signed-in saves. Logins link to a team member via `person`. Tests: test-controls.cjs.
- dist/organiser50.js holds the month-end organiser's rules (order, blockers, chasing). It must stay free of browser code and must not change the workspace. dist/organiser-ui50.js is its screen. Tests: test-organiser.cjs.
- agents.cjs holds agent sign-in checks (`reviewAgent`) and the bank rec agent process. dist/bankrec51.js holds its matching rules and the checks on AI proposals. Guide: docs/agents.md. Agents prepare work and never approve. Tests: test-bank-agent.cjs.
- handoff.py controls the package file list. New flat dist/ files and root test*.cjs are discovered automatically. Add any other necessary files explicitly. Never package real client data, credentials, local-data, private config or environment files. Only put public source assets in dist/ and vendor/.

## Invariants

- Keep the standalone demo functional offline. Use fictional fixtures. Roles are simulated and local storage is mutable. No live posting or sending data to external services without the user's explicit authorisation.
- Use integer pennies, distinguish missing from zero, scope by entity and month, keep signed evidence and versions, require a separate reviewer, and reopen affected sign-offs if inputs change. Rollover may reuse mapping rules. Prior-period values alone cannot substantiate a fresh period.
- AI can propose treatments for review. Keep reasoning and evidence visible, reject duplicate imports and guard against changed inputs during preview. Retain formula-cache warnings, worksheet bounds, safe XML parsing and original files. Escape user-entered text.
- Keep new tests deterministic. Cover rejection and recovery paths, working examples, prior versions and persistence. Run the complete checks after edits. Preserve existing user changes.
