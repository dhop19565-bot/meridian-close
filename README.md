# Meridian Close

This is a single-computer prototype. Use fictional data only. Profiles simulate roles. Workspaces separate configurations inside the same installation. They do not isolate different clients securely.

## V35 quick start

Open the numbered HTML locally in a current desktop browser. Keep the matching Worker ZIP for optional integrations and future development. A new numbered HTML starts separate browser storage. There is no automatic migration from earlier releases. Keep old files and backups. Work with fictional data.

Choose **Finance desk → Product map** for a browsable comparison and CSV. Click **Open Close lab** for the separate two-company December 2026 example. The Finance desk has five groups.

| Group | First exercise | What to look for |
| --- | --- | --- |
| Review | Approve Example Insurance, then open Posting control | The £110,000 proposed deferral is distinct from a posted ledger entry. Load the adjustment ID to check it. |
| Registers | Open Billing & revenue, choose Try example and preview | £120,000 fixed, 150 units of usage and £1,350 of variable fees produce a £121,350 draft first invoice. Review before downloading. |
| Cash & group | Open Cash matching, choose Try example, import and match unique pairs | Link both receipts to the £160,000 rent entry. Even with a zero difference, unmatched lines still require investigation. |
| Reporting | Open Report builder, choose Try example, save and run | Operating costs divided by rental credits retain the ledger sign. Use Detail to drill in or add a budget. |
| Setup | Create a workspace and optionally copy report and monitor definitions | Check copied filter text first. Rules start paused. Budget figures, accounts, approvals and uploaded files stay behind. |

### What changed since V24

- V25 and V26 add GL posting checks and substantiation. Direct export records the request. Repeat requests need a reason. The internal ZIP is a review copy and can be regenerated. IDs missing from source systems can hide duplicate entries. Check manually. Open differences carry forward until resolved.
- V27–V29 add billing, asset and debt registers. Preview, submit, switch to the assigned simulated reviewer and approve or return. Reopen with a reason before editing. CSV schedules include future periods. Revenue uses inclusive service days. Asset charges include acquisition and disposal months. Interest uses constant principal and rate with actual days. Derivative marks are manually supplied. Missing quotes leave gaps.
- V30 adds the controller and transaction monitors. The worker can rank open check counts if MERIDIAN_AI is enabled and you select Send counts. The result can only order up to three checks. The local queue and decision process work without AI. Monitor hits recalculate on view or refresh. They are separate from the existing GL investigation log.
- V31 takes a complete monthly bank CSV with id,date,amount,description. Use ISO dates, unique IDs and signed GBP receipts positive. Only one statement per company, GL account and month. Replacing the statement resets its matches. Replacing the GL invalidates them. Draft cash CSVs and IC drafts require separate review outside the approval queue.
- V32 supports exact reciprocal one-to-many splits on distinct source lines. Enter signed opening positions for each pair under IC positions. A missing extract or opening stays blank. Possible same-value offsets across the adjacent loaded months block drafts. A difference can still reflect an unimported transaction. Only explicitly selected matches affect the group model.
- V33 adds Department, Location, Project and Adjustment ID mappings. Optional Dynamics GL mappings include dept, loc, project and adjustment. Budgets stay with the exact report, period and scope. The two account prefix groups must be disjoint. A missing company month leaves the combined result blank. Excel files are snapshots.
- V34 adds workspace setup and recovery. Ten previous saves live in the same local SQLite database. Inspect with `node worker.cjs --history`. Run `node worker.cjs --recover 12 /absolute/new-directory` using an available version and a path that does not exist. The command verifies the recovered state and leaves the original in place. Set MERIDIAN_HOME to the new path for a separate session. File attachments, settings, credentials and browser data are outside state recovery. Maintain independent backups.
- V35 adds level-payment lease schedules, weighted allocations, bills with partial settlements, an event check and a joined review queue. In Registers → Usage import a complete company month with id,date,contract,units. Event IDs must be unique in each company. Compare the contract example with a row of EV1,2026-12-10,LAB-SUB-1,150. Reopen a contract as its owner to apply changed monthly totals before fresh review. No invoices or payments are sent. These are simplified operating models. Professional review of accounting policies and results is required.

### Optional local AI client access

Start the worker and open Finance desk → Setup → Access for the workspace ID. After saving changes, configure a trusted local MCP client to launch `node /absolute/path/to/worker.cjs --mcp` with MERIDIAN_HOME set to the directory containing close.sqlite and MERIDIAN_MCP_WORKSPACE set to one ID. This separate stdio process uses a read-only SQLite connection. It operates under the local OS account and is independent of HTTP login roles. Do not give an untrusted client access. Client use may share returned financial information with an external AI provider.

The four tools are close_overview, open_tasks, account_activity and review_queue. They use the current workspace month, with up to 250 open tasks and 1,000 accounts per company. Account figures are signed movements in pence. Schedules awaiting approval cover all periods. Local protocol tests exercise initialization, tool listing, calls, invalid workspace and unknown tool handling. Actual AI client compatibility remains unverified.

### Product scope

The in-app product map is based on public descriptions of [Numeric](https://www.numeric.io/), [its data platform](https://www.numeric.io/financial-data-platform), [close management](https://www.numeric.io/product/close-management), [billing](https://www.numeric.io/product/billing-and-revenue), [cash](https://www.numeric.io/product/cash-management), [AI](https://www.numeric.io/product/ai-in-numeric) and [MCP](https://www.numeric.io/product/numeric-mcp). This is a functional comparison, with no access to a private Numeric deployment. No ERP replacement, enterprise identity boundary, live bank feeds, native NetSuite posting or broad SaaS connector suite is included. No external auditor portal was requested. The local MCP implementation targets the [2025-06-18 tools protocol](https://modelcontextprotocol.io/specification/2025-06-18/server/tools).

### Close lab walkthrough

Open **Finance desk → Open Close lab** in the standalone file. It creates or returns to a separate fictional workspace. Open Workspace settings to switch back. The numbered app has separate browser storage. Keep your older HTML and data backups.

1. In Adjustments review Example Insurance. The £120,000 premium covers December 2026 through November 2027. The lab uses equal whole months. £110,000 remains after December. The three recurring cost candidates are security £15,000, utilities £24,000 and management £50,000. December cleaning is already recorded.
2. Record the checks and evidence reference. Confirm the checks and submit. Under Approvals open the entry, switch to the reviewer and approve or return. An approved deferral updates the 1200 schedule and its Excel workbook. Use Prepayments to see the remaining balance and subsequent releases. Returned proposals can be prepared again.
3. In Intercompany check IC-101 for a matched £20,000 and IC-102 for a one-sided £4,500. In Group select the exact match to see the elimination. The unmatched item stays in the report.
4. In Management review the reported P&L and scenario. Add a management explanation. In Cash forecast choose Load example and change the collection delay or cost stress.
5. In Close pack choose Prepare ZIP. Start without originals. Review the DRAFT label, missing evidence and incomplete checks. Downloads remain local. There is no auditor portal or external submission.

### V14–V19 controls

- **V14**. Under Workpapers, link an Excel range as its preparer. Watch folder uses a browser directory picker and read access only. It checks the exact mapped filenames in that folder roughly every minute while the page is running and a dialog is not open. The selection stops on reload, profile, company or period change. A background tab may pause. Use Refresh files if unsupported. Content matching a saved copy is skipped. Verify the period inside the workbook yourself. Monitoring cannot change a balance without confirmation.
- **V15**. GL analysis → Ask the ledger supports questions like “Why did 6100 change?”, “Show possible duplicates”, “Who posted AP-203?” and “Show postings over £10,000”. It uses local patterns, exact names and arithmetic. Inspect the matched rows. It does not interpret all unrestricted language.
- **V16**. Detection rules select expense prefixes and a minimum. Each scan compares named positive supplier debits by company and account across three consecutive prior GL months. It averages those monthly debit totals and suppresses a suggestion if any current line on that account names the supplier. Credits, missing supplier dimensions, manual accruals and incomplete GL extracts can distort this. Verify existing journals, later invoices, disposals, active contracts and goods received independently. No contract or purchase-order feed is assumed.
- Future date ranges and wording such as annual, subscription and insurance trigger a check on a qualifying supplier expense with an invoice reference. Multiple expense lines require individual investigation. The default allocation is daily except in Close lab. Complete-month allocation needs whole months. Use a text-layer PDF or TXT for local extraction. Review ambiguities. Attachments are held in this browser. In an AI-enabled worker an explicit button sends the displayed text to the configured OpenAI service for date extraction. No model decides amounts, approval or posting. Use fictional inputs. The separate expense intake worker has its own automatic extraction settings below.
- **V17**. Approval produces draft export rows, not ERP transactions. The accrual export includes an opposite entry dated the first of the following month. The prepayment export overlaps with the schedule journal. Do not upload both copies. Use adjustment IDs to control repeat exports. A changed current or historical extract blocks affected journal exports. Existing workpaper entries and real-world journals must be reconciled and corrected separately. Reviewers can retire stale export approvals with a reason.
- **V18**. Set two group account codes, use the exact other company name in Supplier and the same Invoice value on each side. Two opposite signed amounts, on different selected accounts and in different companies, match. Unmatched, ambiguous or incomplete pairs require investigation.
- **V19**. The management view shows signed GL activity reclassified using numeric income and expense prefixes. Check classifications before relying on results. The management scenario assumes approved current Finance desk proposals remain unposted. This excludes other journal sources, previous releases, reversals, consolidation entries and full statutory reporting. An input revision flags stale commentary.

### Optional local worker features

- **V20**. The worker defaults to unrestricted local demo mode. For an isolated demonstration, use a dedicated data directory and find each workspace ID in Finance desk → Setup → Access. Outside the project, create a private JSON array of objects, each with login, password, workspace and role. Use unique login names without colons, unique passwords of at least 16 characters and role editor or viewer. Prefer a passwordHash from `node worker.cjs --hash-password` over a plain-text password; see docs/worker-controls.md for lockout and the audit log. Set MERIDIAN_ACCESS_FILE to its absolute path before starting the worker. Keep that file private and out of all releases. The process reads it at startup. Restart after changes. Each login is scoped to one workspace. Viewers cannot save server changes but can still inspect, download and alter their temporary view. Editors can write the whole workspace. A login linked to a team member acts only as that person. Sign-in is only for this loopback prototype. Never expose the HTTP server to a network. Use separate browser profiles and data directories for demos. This is not a production tenant boundary. Production needs independent identity enforcement, per-action authorisation, storage isolation, audit protection and security review.
- **V21**. For an on-demand read-only GL refresh, set config.json workspace to the exact target ID. Add a generalLedger object using the same connection, company map and field keys as the dynamics example, but choose a full posted journal line entity and map net to signed GBP. Use unique line IDs and posting dates. Optional fields are name, poster, approver and source. The filter must include {periodStart} and {nextStart}. For a date-only entity the boundary clause could be AccountingDate ge {periodStart} and AccountingDate lt {nextStart}. Include your own posted-status restriction. The connector substitutes ISO dates. Adapt the filter syntax to the actual entity. Use D365_CLIENT_SECRET in the worker environment. Leave the separate dynamics property out if the automatic expense adapter is unwanted. Use GL analysis → Refresh Dynamics. Review the company-month preview before replacing any lines. Maximum 5,000 returned lines and 30 pages. Test with a sandbox tenant before use. No live credentials were used here.
- **V22**. Group always uses all workspace entities, even when a company filter is selected. Balanced extracts are required for elimination. Replacing an affected GL or changing the account pair removes the prior selection from the active calculation. Group figures are GBP movements only. There is no FX translation, ownership accounting or automated posting.
- **V23**. Cash forecast begins the day after month-end and uses account 1000 or entered opening cash. Add receipts as positive and payments as negative GBP, once, weekly or monthly. Monthly dates are clamped to month-end. Assumptions are independent by close month. Delays beyond the horizon remove receipts from the downside during that horizon. No bank feed or prediction service is included.
- **V24**. The internal pack contains applicable CSVs and Excel workbooks, preparation status and task history. Group activity is only included for all-company scope. Missing reports are omitted. A scoped file may mention counterparties or prior periods. Optional originals can include hidden tabs, unrelated entities and personal information. Check every file before sharing. Original uploads remain browser-local. Original attachment limits are 60 MB and 500 files. A checks-clear label only means the listed checks cleared.


## Continue development in Claude Code or Codex

The source lives in git. Clone the repository, then read AGENTS.md (instructions for every coding agent) and HANDOVER.md (current state and next step). Run `python3 build.py` with Python 3.10+ and Node 24+ to test and create the standalone app and source ZIP in build/. Update HANDOVER.md in every pull request.

## Bank reconciliations

Import the statement under Finance desk → Cash matching, match the lines, enter the statement's closing balance and choose **Update bank reconciliation**. Unmatched lines become open items on the reconciliation. It can be signed off when they explain the whole difference. Open items carry into the next month and clear when a single matching line appears.

A statement line that names nobody can stand for many ledger lines. **Match by rule** finds payment runs (every payment posted on a day adds up to it) and paying-in slips (a run of vouchers, or the only possible set of receipts, adds up to it). Slips are marked for the reviewer to check. If a run is close but does not agree, the question names the difference.

The ledger checks also look for bills entered in an earlier month, in another company or with the amount slightly wrong, and regular bills on an unusual account. **Adjustments** lists last month's accruals that nobody reversed, and suggests accruals for regular bills by account, dimensions and amount, so supplier names in the descriptions help but are not needed. Results on test data are in docs/messy-month.md.

## Journals

Finance desk → Journals is for journals you write yourself. Suggested accruals and deferrals stay under Adjustments.

1. Choose **New journal** and paste account, debit, credit and description from Excel. It must balance and needs a reason and a separate reviewer. Attach up to 10 supporting files.
2. The reviewer approves it or returns it with a reason. Accounts missing from the imported ledger and likely duplicates are pointed out.
3. **Export** downloads approved journals once, with any reversal dated the first of next month. Choose a D365 file for one company, or a plain CSV for another system. A further copy needs a reason. An exported journal cannot be reopened; correct it with a new one.
4. Post the journals in your ERP and keep the reference (MJ…) in the line description. After the next GL import the journal shows as Posted, Mismatch or Possible duplicate.

Journals marked monthly can be drafted again the next month. Check the amounts, because nothing is submitted automatically. See [docs/d365-journals.md](docs/d365-journals.md) for the D365 file.

## Accounts without a reconciliation

**Import trial balance** and **GL analysis → Check D365 TB** list accounts with a balance that nobody reconciles. Accounts starting with 1, 2 or 3 are treated as balance sheet; change this on the list to suit your chart of accounts. Untick what you don't need, choose a preparer and reviewer, and create the rest. Each starts with its ledger balance and no support, and carries into later months. The D365 check offers this only for the open month and only when the trial balance adds up. Add the new reconciliations to the entity sign-off task's dependencies if sign-off should wait for them.

## Schedule-backed reconciliations

Open a reconciliation as its preparer and choose **Take support from a schedule**. Support becomes the month-end total of the company's approved records: fixed asset net book value, cost or accumulated depreciation, lease asset or liability, unpaid supplier bills, or deferred income. Liabilities are negative. Records awaiting approval are counted and left out. If a schedule changes later, submission and approval are blocked until the preparer updates the balance. The link carries into the next month, and the balance must be updated there.

One schedule balance supports one account per company. Separate accounts for each asset class are not supported yet, and loan or derivative balances are not fed.

## General ledger analysis in V10–V13

Open **GL analysis → Try sample ledger** in Demo group. Verify the preview, tick confirmation and import. The December 2026 sample has 16 postings on 8 vouchers plus 6 prior-period lines. Each side of the current ledger totals £153,500. Open **Variances → 6100 · Repairs**. Net debit activity increases from £4,000 to £31,500. The drivers are an extra £17,500 for Pennine Works and a £10,000 estimate. The two £8,750 entries on AP-203 and AP-204 share supplier and invoice RW-44. Investigate them before assuming either one is wrong.

### Import your own fictional extract

- Select **Template** for the standard columns or **Import GL** to map an existing CSV or XLSX. Use headers in the first non-empty row, no report titles or subtotals, and one line per posting. UTF-8 CSV accepts comma, semicolon or tab delimiters. Use unencrypted Excel files and recalculate before saving. Hidden rows count. Use plain text for account codes with leading zeroes.
- Required fields are posting date, voucher, account, company selection and amount. Use ISO or UK dates. Debit and credit columns use positive amounts. Signed amounts use positive for debit and negative for credit. Use GBP in accounting currency with up to two decimals. Clear unused amount mappings. Company names can match the workspace or you can assign a code to each company. Never collapse multiple companies into a single fallback entity.
- Include posted by, approved by, source, invoice, supplier and description for richer checks. IDs are optional but, when supplied, must be unique within each company, month and voucher. Treat the voucher as unique within that scope. Reuse of a voucher number within the same company month combines those lines. A signed opening can be supplied once per account or repeated consistently.
- Upload complete company months including comparative months. Every changed company month replaces its previous extract on confirmation. Other company months remain intact. Identical groups are skipped even if reordered. There is no append mode. Keep the originals separately. The prototype retains mapped fields and import totals, not the original ledger file. Up to eight exact header layouts are reused within a workspace. Confirm company assignments each time.
- Ledger files are limited to 60 MB, 200,000 lines and 150 columns. Other lists are limited to 25,000 lines. XLSX parts have a 12 MB uncompressed limit. Smaller imports may still hit storage limits. In standalone use everything has to fit in 4.6 million characters of browser storage. With the local worker, each company month of ledger lines is its own stored file, so ledgers do not count towards the size of a save. Browser limits vary. Use a snapshot for backup. This is a small-scale demonstration with simulated roles, local storage and fictional data.

### Read the ledger

- **Accounts** shows monthly debits, credits and signed net movements by company. A missing comparative extract is unknown. An omitted account within an available company month counts as zero movement for comparison, assuming complete exports. Check completeness separately.
- **Postings** and **By poster** support filters, search and CSV export. Select a voucher to see all its imported lines including the offsetting accounts. Names are sourced from the file. They are not authenticated.
- **Flags** checks voucher imbalance, possible duplicates across vouchers, matching poster and approver names, manual entries missing approvers, large manual lines and weekend accounting dates. The default absolute manual threshold is £25,000. Enter Manual or MJ in Source to use manual checks. Duplicates match supplier, invoice, account and signed amount on distinct vouchers, or invoice, account and amount when the extract has no supplier column. A separate, weaker check raises the same supplier and amount under two invoice numbers. Another raises costs of £2,500 or more whose wording reads like buying equipment. Counts can overlap. Missing metadata limits coverage. Inspect **Check settings** for populated field counts.
- **Investigations** use the existing close checklist. Open a voucher, assign a question, due date, preparer and separate reviewer. The preparer records evidence in the task and submits for review. A replacement reopens the company's investigations for that month and retains their original lines. Investigations are excluded from rollover. The close period must match the ledger period to change a task.
- **Trial balance** compares signed opening plus movement to the closing ledger amount from the matching reconciliation. An opening from the GL export takes priority over the previous month's task balance. Differences between those openings are flagged. Missing activity or balances cannot certify a match. The separate trial balance import only updates mapped reconciliation tasks. **Update ledger balances** can fill reconciliation ledger balances from the GL after a preview. These show as From GL rather than Agreed until a trial balance is imported, and signed work reopens. GL analysis never posts journals.
- **Variances** (flux review) defaults to £5,000 absolute change. **Flux settings** adds an optional percentage test (both tests or either), and compares with the prior month or the same month last year. A second team member signs off each explanation; a new note or a replaced extract needs review again. Drafts use deterministic calculations grouped by supplier with description and source as fallbacks. They explain the numbers, not the underlying business cause. Add an explanation and evidence reference. Either period's replacement marks prior explanations for recheck. Use **Excel report** for the selected month and entity scope or export filtered CSVs. Saved commentary is distinct from formal sign-off.

### Updating mapped Excel workpapers

In **Workpapers → Refresh files**, select matching filenames as the preparer, check proposed amounts and confirm the chosen workpapers. A saved sheet or range can move by one column per month. Use Watch folder for session-based checks in supported browsers. This is separate from the existing optional CSV expense worker.


## Reconcile a workpaper

Open the standalone HTML in a current desktop browser. In Demo group for December 2026, select **Workpapers → Try the bank example** as Darcy Hopkinson.

1. Expand Bank!B5:B6 to inspect £184,000 and £300. Adjustments!B5 deducts £50. The proposed support is £184,250 and the difference is £0.
2. Check the source, company, period and signs. Tick the confirmation and choose **Save workbook and link**. Eligible matches enter review. Choose **Review task** and switch to Maya Patel to approve or request changes.
3. Open the workpaper to download the original or an Excel reconciliation with the balances at upload and every signed cell. The latest ledger on screen can differ from the upload snapshot after a trial balance refresh.
4. Use **Roll forward**. Resolve pending prepayment invoices first if prompted. In the next period the bank ranges point to C5:C6 and C5. Download the previous workbook for reference. Upload a current copy and check the company and dates before applying anything. The example includes illustrative January figures of £191,300 after adjustments. Reconcile against an independently sourced ledger.

For your own file, open the account as its preparer and choose an unencrypted .xlsx workbook up to 20 MB. The sheet limit is 12 MB uncompressed. Link up to ten ranges with a combined maximum of 500 numeric cells. Hidden and filtered rows are included. Overlap, blanks, errors and amounts beyond penny precision are rejected. Round in Excel first. Check that numbers are GBP amounts because dates and percentages can also be stored as numbers. Recalculate and save formulas in Excel. Meridian reads the cached results only. It cannot verify that the file belongs to this entity or month.

Choose **Keep range** or **Move right** for each range. The roll setting applies to the entire range, including addresses entered with dollar signs. Out-of-bounds references require a new selection. Replacing a link leaves a copy in evidence history. To return to manual entry use **Disconnect**. The preparer must reopen tasks under review or already approved first.

## Connect a client-built app

Create **My apps → Accrual tracker** and keep approvals enabled. In Workpapers, choose an editable accrual account, select **Link app records**, choose Accrual and reverse its sign if required by the ledger convention. Preview and confirm. Add and submit a sample tracker record. The reviewer can approve its £4,600 calculation. Open the connection in the app to inspect the reconciliation.

Each link covers one company, period and money field, irrespective of dashboard filters. Only approved records with a valid field value contribute. Drafts, returns, submissions, missing values and an empty register block sign-off. Changes create local snapshots and invalidate signed work. The generated Excel file records the ledger at the time of that snapshot. Link settings carry forward. New months require their own records. Use the live workpaper view to compare against later ledger changes.

Use **Workspace settings** to export a portable snapshot with attachments before changing browser or device. With the worker, original files are stored in its database. Without it, they stay in this browser. App records, workpaper history and attachments are excluded from setup-only transfers. Large histories can exhaust local storage. Keep separate backups. The prototype never posts to the ledger.


## Build a custom app

Open the numbered standalone HTML file in a desktop browser. The demo starts on the close overview. Select **My apps** in the sidebar. Your existing workspace pages and new apps are listed together. Choose a template or start from scratch.

### Try the property disposal example

1. Choose **Property disposals**. Check the field list and the calculation. Select **Next · Dashboard** and **Next · Review**. Choose the preparer and a different reviewer, then select **Create app**.
2. Choose **Try sample figures** on the empty dashboard in Demo group. The sample uses £1,250,000 proceeds, £1,050,000 carrying amount, £14,500 legal fees and £8,000 other selling costs. The estimate is £177,500. The £24,000 outstanding debtors figure is tracked separately. This is an illustrative client configuration. Check the completion statement, ledger balances and applicable accounting treatment before using any calculation.
3. Change a figure and watch the total. Upload an optional PDF or XLSX file up to 10 MB, then save a draft or submit. The reviewer sees the item under **Overview → For me**. After submission, **Switch to reviewer** opens it immediately in the assigned demo profile. Review the evidence, approve, or return with a note. The preparer can reopen an approval with a reason. History preserves prior figures and decisions.
4. Open **Automations → Set a threshold** inside the app to draft a linked workflow. The example threshold is above £50,000 on the main total. Edit the condition, check the task assignments and choose **Test path**. Change the input amounts to test both sides. Activate only if desired. This example is separate from the app's own approval process. To see a task created, activate before submitting a new matching record.

### Design choices

- The first text field is the record name. Use up to 24 fields. Add dates, numbers, GBP amounts, dropdowns and calculated GBP amounts. Calculations use signed sums of earlier GBP fields with penny precision. All inputs to a calculation are needed at submission. Enter zero explicitly when appropriate. Missing inputs in a draft leave the result blank.
- Choose up to three GBP totals and group the main total by company, review status or dropdown. If you choose no totals, the chart shows counts. The default dashboard includes drafts and returned records. Choose **Show approved only** for approved figures. Search and status filters apply to CSV exports. Bar lengths show absolute size and negative values have signed labels.
- Records belong to a company and close month. They remain in the original month on rollover. The design is available for new records in later months. Existing records keep their review settings and assigned people. Once the app has records or linked rules, its fields are locked. Use **Duplicate design** to change the structure without copying history, documents or rules.
- Rules run on submission, before approval, or on direct save for apps without review. A successful rule does not repeat for the same record. Returning, reopening and editing do not undo existing tasks or update previous outputs. Review those separately after changes. Rows created by automations do not cascade into other rules automatically. In review-enabled apps, automated inserts create drafts for the preparer.
- Without the worker, attachments are stored in this browser. Select **Workspace settings → Export snapshot** to include them in a private offline copy. CSV includes filenames only. Export setup transfers definitions to a new worker and excludes records, evidence and decisions. The review log is local and editable outside Meridian. Profiles simulate access. Use fictional data only.


## First minute

Open the numbered standalone HTML file in a desktop browser. The welcome screen is the current close. Choose a month and entity in the header. **For me** shows available work for the selected demo profile. **Team** shows available work across profiles. **Blocked** lists tasks waiting for dependencies. The progress strip counts checklist tasks. The action lists also include invoice findings and journal decisions so the counts can differ.

- Use Search in the header to find a task, GL code, supplier, invoice, journal, page or action. Press Enter to open the first match. Task and invoice results use the selected period and entity.
- In Demo group, select **Try an example**, **Add sample and review**, then **Confirm £12,000.00 prepayment** as the assigned workpaper preparer. The first step only previews. Adding the sample runs the two existing demo workflows. They can queue a pending workpaper line, append a page row and create a review task. Confirming updates the existing line and recalculates the managed Excel schedule. No ledger posting is made. This example uses Ancoats Estates in December 2026. Select that entity or All entities.
- Open **Invoice review → Set up agent** to choose a name, owner, checks and optional company, category and minimum net GBP amount. Preview uses the agent's company filter across the selected month. If no posted lines exist it uses three fictional examples. Save paused, enable on new incoming lines, or use the preview to explicitly check existing lines.
- **Invoice review → Agents** allows pausing and editing. The demo agent starts enabled. New client workspaces start with no agents. Each finding retains the original settings. A second scan skips an existing agent and line pair. A different agent may raise its own finding on the same line.
- From **Automations → New automation**, choose a plain-English instruction, an insurance example, a visual canvas, a simple rule or an invoice agent. Calendar, workload, activity and custom pages are grouped under **Team & shortcuts**. Use the High contrast switch beneath the workspace name if needed.

## What the invoice agent does

It applies configured checks to posted lines entering through CSV, the sample or the worker, including the optional Dynamics reader. The checks cover future service, missing or invalid invoice details, potential repeated supplier and invoice references within an entity, and an inclusive high-value threshold. Repeated references may represent split postings. They block one-click confirmation and require investigation. The agent highlights the source description, dates, original expense account, proposed daily allocation and matched checks.

Checks use rules in the offline app. If AI extraction is configured, worker imports can use the model's suggested dates and category. The agent does not upload additional records. Standalone PDF scans within a manually managed workpaper are separate from posted-line intake. No agent approves a journal, posts to an ERP or changes an account balance without a human action. Other active automations operate independently.

Only the preparer of an open managed prepayments schedule can confirm a qualifying prepayment. An assigned finding owner can dismiss with a reason or create a one-off task owned by that profile, normally reviewed by the close lead and due two business days after month end. Dismissing or delegating does not remove a pending line created by a different rule. Check Prepayments for any remaining work. A review history is recorded in the activity log. These are simulated profiles and the local data can be edited outside the app.


## Visual workflows

Open the numbered standalone HTML file and select **Automations → Workflow canvas** to load the insurance starter. For an empty workflow, choose **Blank canvas**. You can also build a plain-English draft, confirm its roles and choose **Open canvas**, or open an existing rule using Canvas. Conversion preserves the original conditions and actions, including ordinary task creation. A journal decision is a separate step.

1. Select a card to configure it. Edit the name at the top. The starter uses the first company with a managed prepayments schedule, the Insurance category and future service coverage. It assigns review to the close lead unless that person prepares the workpaper. Check those settings before activating.
2. Click the plus on either branch to insert a step. You can also drag a toolbar step to the connector. Decisions keep the existing steps on the Yes branch and add a new No ending. Removing a decision asks which side to keep. Moving a card changes its position only. Drag empty space to pan. Use Tidy to restore automatic layout.
3. Select Test path and try £5,000, £5,000.01 and Current cover. Select a simulated decision and Trace route. The highlighted cards show the path. Test inputs never create entries. The two monetary shortcuts also choose a future service period. Test the actual workspace scope by changing the sample company.
4. Save paused or select Activate and review the confirmation. Pause overlapping rules first if you want to isolate the starter. The demo has two existing expense rules. Pausing stops new runs. Pending decisions continue using the branches from the version that created them.
5. With the starter active in the demo and Ancoats Estates selected, choose Try sample invoice. If already imported, open the line in Incoming expenses and choose Run unprocessed rules. Run history shows the branch decisions. Check Journal reviews for the draft.
6. Open the workpaper line in the journal as the workpaper preparer and verify the evidence before confirming it. The demo uses Darcy Hopkinson. Switch to the assigned reviewer in the top profile menu, normally James Lewis in this example. Return a draft with a reason to create a follow-up task, or approve a draft with confirmed matching evidence. You can export that approved adjustment as CSV. There is no ERP write path.

The calculated journal covers one new posted expense line. The demo calculates unexpired service days to the penny, debits the prepayment account and credits the source expense. It is part of the monthly schedule. Do not count the same adjustment in both exports. A returned draft is a completed decision and requires manual follow-up. It does not undo any prior workpaper confirmation. Changed evidence blocks export of the affected draft. Retain the original run and investigate differences. Do not rely on this prototype as an approval system.

A workflow has one trigger, branches with separate endings and up to 64 connected cards at 28 levels of depth. One journal decision can appear per route and requires a preceding prepayments action. The preparer and reviewer must be different. Review profiles are simulated on this device. No client authentication or secure tenant separation is included.

## Readability

Use **High contrast** beneath the workspace selector for stronger text, field borders and selection outlines. The preference is saved in this browser when storage is available. Zoom controls at the bottom of the canvas adjust card size separately. The packaged tests check foreground and background values for 36 palette combinations. They do not measure every rendered state or replace a browser accessibility review.


## Build a rule in plain English

Open the numbered standalone HTML file in a desktop browser. In Automations, choose the Prepayments example or type your own instruction. Select **Build draft**. This uses a local English parser with a limited vocabulary. It runs offline without a key.

> Every time an insurance invoice over £5,000 is posted, check the coverage period, update my prepayments workbook and assign the journal to the financial controller for review.

1. Check the company scope, category, amount and coverage test. Future cover means that the service end date falls after the end of the posting month. An invoice of exactly £5,000 fails the strict threshold. Missing dates fail the future-cover test.
2. Choose who acts as controller for this rule. The suggested preparer is normally the current profile. The suggested reviewer is normally the close lead if no one was specified. Use different profiles. Defaults are visible before saving.
3. Look at the sample checks. If there are eligible records in the open month, the builder counts matches across the workspace. This is a filter preview without writes. The overlap message uses a synthetic event and may miss other overlaps.
4. Choose **Test draft**. The first test uses synthetic filter values. Change the amount to 5000, click Preview, then try 5000.01. Choose Back to editor to change conditions, actions or timing. Choose Save paused or Activate explicitly. Revise wording on the original review lets you rewrite the request.
5. An active rule queues a pending Review line in the managed prepayments workpaper and creates a review task. The balance changes only after confirmation in Prepayments. Meridian does not amend an externally linked workbook or create or post a journal. The sample workspace already has broad rules for future cover and large invoices. Pause those before testing the new rule alone. Check each company has a managed prepayments schedule.

More examples

- When a software invoice from "Acme" above £2,000 is posted for Ancoats Estates, create a review task prepared by Darcy reviewed by Maya due BD+3.
- Escalate reconciliation differences of at least £500 to the close lead.
- When an invoice has missing service dates, create a review task.
- When a Lease events record is saved with Annual rent over £50k, create a review task for Maya due BD-2.
- Log invoices above £250 in Large expenses.

Use one event and one numeric threshold per prompt. Use your workspace's category, company, page and team names. Use double quotes for supplier filters. Unmapped details may need a rewrite. Check every interpretation for omissions. Use New automation for manual configuration or refine the draft in the editor for additional conditions, OR logic, action ordering and mappings. The standard deadline is BD+2. Working days use the app's holiday calendar.

The standalone file uses its own local storage key. Keep your previous file and any snapshots. No previous browser data is copied automatically. The worker reads V4, V6, V7 and V8 setups. The setup format remains V8. Use a separate data directory when testing the new worker.

### Optional AI drafting

The local worker can translate less structured wording into a supported instruction. Configure OPENAI_API_KEY and OPENAI_MODEL in the worker environment using a model with strict JSON Schema support for Chat Completions. Set MERIDIAN_BUILDER_AI to openai and run node worker.cjs in that same environment. Do not paste keys into a prompt or HTML. This option is independent of the invoice extraction switch MERIDIAN_AI.

Choose **Draft with AI** in the worker interface and confirm the request. The worker sends the prompt, category names, page names and column labels to OpenAI. Avoid confidential wording or labels. It does not attach row contents, source documents, team lists or company lists. API charges can apply. The worker requests store=false. Check the client's data policy before use. Model responses are untrusted. The worker checks the interpretation against supported syntax, numeric details and selected names. The browser compiles the resulting sentence again and displays both versions for review. These checks cannot establish that every business intention was preserved. No AI call can activate a rule. Test results use a simulated API response.


## Explore the sample workspace

Open the numbered standalone HTML file in Chrome. Select Automations, then Try sample invoice. A £12,000 invoice with future cover triggers two rules. Under Run history, follow the results into the Review sheet for prepayments, the Large expenses page and the new review task. Repeat the sample to check duplicate prevention. No journal can be posted or approved by a rule.

In My pages, open Lease events. Enter a new record with annual rent above £50,000. Check the task that appears on the close checklist. Use Edit page to rename columns, add fields or change the total.

For a simple table, select Automations, My pages, Create a page. For example, create Capital projects with Property, Contractor, Cost in GBP and Completion date. Choose Cost for the total. Select Automate this page and add the condition Cost is above 25000. Choose Create a close task, set different preparer and reviewer profiles, insert Property using its merge button and choose the business-day offset. Choose Test rule and change the amount to try both sides of the threshold. Activate the rule when ready.

### Behaviour

- A rule can match all or any filters. Triggers include incoming expenses, records saved on a specific page, out-of-balance reconciliations, overdue tasks and approvals. Rule editing supports several actions. Changing the trigger or source resets draft filters and actions.
- Rules can write mapped fields to a page, assign review tasks, escalate overdue tasks or differences, and send expenses to a managed prepayments schedule. Set up that schedule in Prepayments first. Approvals, journal posting and arbitrary code execution are outside the builder.
- A successful rule runs once per entity, period, trigger and source record ID. Editing the record or rule does not repeat successful actions. A new rule can match the same record. Automated page inserts do not cascade. Generated tasks are single-period and do not trigger task rules. Do not make recurring tasks depend on these one-off follow-ups.
- The activity log tracks configuration changes. Run history records matched rules and failures. Inspect incoming lines to rerun rules that have yet to succeed. For changed posted lines use a separate correction process with new posting IDs. This prototype does not reconcile deleted or reversed source rows.
- Categories uses local keyword matching. One category match assigns its label. Ambiguity yields Unclear. The optional OpenAI connector also receives the configured label names. Category edits apply to future lines. Standard coverage classifications are Future, Current and Unclear.
- Standalone HTML processes changes in the current browser and checks current-period task rules every minute while the tab runs. Browser timers can be throttled. Export a private copy using Workspace settings and Export snapshot. Opening another path or browser can create a separate local store.

## Continuous intake on this Mac

Use a recent Node.js 24 release or newer with node:sqlite. No npm installation is required. Extract the entire archive to a writable private folder. Run commands in that extracted folder.

To try it with sign-in on a Mac, open Terminal, type `zsh `, drag Start_Meridian_Sign_In.command onto the window and press Return. It asks for a password on the first run, lists the logins and opens the page. Records are kept in "Meridian data" in the home folder, so a newer copy of Meridian opens the same records.

1. For the sample group, launch Start_Meridian.command or run `node worker.cjs`. Open the local address printed in Terminal, normally http://127.0.0.1:4873. Keep the process running. The browser can be closed. No background startup task is installed.
2. Copy sample-expenses.csv into local-data/incoming. The worker checks this directory every 60 seconds by default. Three sample expenses should produce two pending prepayments, one Large expenses record and one task. The browser checks for changes every five seconds outside open forms. Do not run multiple editors or workers on the same data.
3. For continuous operation without a listening port, use `node worker.cjs --watch`. Open local-data/report.html and refresh to see results. For a single intake cycle use `node worker.cjs --once`. Stop the worker using Control-C. Restarting uses the same SQLite database. The read-only report is regenerated by these two modes.
4. Use only completed UTF-8 CSV files up to 2 MB. An upstream exporter should write a temporary file and rename it to .csv after completing the write. Repeated IDs within an entity are skipped. Changed IDs are reported as conflicts without overwriting the original. Keep the active input window under 5,000 rows. Move processed files outside incoming once you have checked the results. Each cycle accepts up to 100 new lines.
5. The worker saves workspace state in local-data/close.sqlite. Files attached through the interface are stored in the same database. Files attached before that change remain in the browser that attached them. A stale save is rejected. If a conflict is reported, take a snapshot before reloading and compare the changes manually. The database, snapshots, CSV files and report are unencrypted.

### Bring your own configuration

Choose Workspace settings, create a new workspace and edit its rules, pages and categories. New workspaces start with rules paused. Activate only the rules you want. Choose Automations, Connections, Export setup. Save the resulting setup.json inside a fresh local-data folder before first launch. The worker reads it only when initialising an empty database. Set MERIDIAN_HOME to a separate private directory to try a new installation without overwriting a previous one.

The setup contains workspace name, people, entities, selected month, rules, agent settings, app and page definitions and categories. It excludes rows, old tasks, evidence and history. It initialises a fresh property checklist and empty 1200 schedules. The standalone app and the local service have separate storage. Use the service interface for later edits. With no setup the worker uses Demo group. Only use setup files you created and trust.

### D365 Finance

This is an optional read-only OData reader for posted expense lines. It polls the configured window and deduplicates stable IDs. It does not retrieve invoice attachments or include a universal D365 entity. The administrator must confirm the available entity, fields and permissions in the client's environment.

- Register an Entra application and map it to a least-privilege read-only service identity in Finance. Permit access only to the required companies and posted data entity. Verify the collection and properties via /data/$metadata.
- Copy config.example.json to local-data/config.json. All names in the Dynamics block are illustrative. Replace the base URL, tenant, client, public collection, filter, legal-entity mapping and every source-field name. Get the target workspace ID under Connections. The example accepts standard operations.dynamics.com hosts. Remove the entire dynamics property if you only need CSV.
- Use a narrow filter for approved posted expense lines, not document headers. Export positive net GBP expense amounts, excluding recoverable VAT. Require an unambiguous posting date and stable unique line ID per entity. Generate a suitable projection if supplier names, line identifiers, numeric account, description or service dates are missing. Include explicit service dates in the description. Avoid overlapping document lines for the same invoice until reviewed. The existing prepayment control permits one supplier and invoice combination.
- Provide D365_CLIENT_SECRET through the worker environment or a secret manager. Do not put secrets in HTML or the config file. Test in a sandbox tenant. Verify source totals and rejected lines before any operational use. No live tenant test was performed.

### Optional OpenAI invoice extraction

External calls are off by default. Only enable with the client's authority and a suitable data policy. If needed, create an API key via the OpenAI developer platform and configure API billing. On the worker, set OPENAI_API_KEY and OPENAI_MODEL for a model that supports strict JSON Schema with Chat Completions. Set MERIDIAN_AI to openai and configure an explicit workspace in local-data/config.json. For a CSV-only installation the config can contain just workspace and intervalSeconds. Restart the worker.

Only new worker-ingested lines use this route. The request includes the description, category names, instructions and output schema. A description may contain confidential data. No attachment bytes, separate ledger values or company fields are sent. The worker sets store to false. This is not a guarantee of zero retention. The API can incur charges. Browser-only imports, manual invoice scans and samples use local extraction.

The model suggests a category, service dates and a verbatim source excerpt. The worker validates the excerpt and dates against the input, flags disagreements and falls back to local detection on integration failures. Rules route suggestions for review. Financial amounts, schedules and balancing are calculated in code. Use a separate rule to assign unclear periods for investigation. AI suggestions can be wrong.

### Tests and scope

Run `python3 build.py` to test and package. For individual checks in an extracted release, run `node test-v13.cjs`, `node test-v12.cjs`, `node test-v11.cjs`, `node test-v10.cjs`, `node test-v9.cjs`, `node test-v8.cjs`, `node test-v7.cjs`, `node test-v6.cjs`, `node test-v5.cjs`, `node test-v4.cjs`, `node test-v3.cjs Meridian_Close_V24.html`, `node test.cjs` and `node test-excel.cjs`. The last test uses Python 3. Build with `python3 build.py`. Tests simulate the DOM, HTTP request handlers and external connector responses. The file watcher was tested with local CSV data. The prototype has no authenticated tenant boundary, multi-user authorisation, tamper-proof audit, managed secrets or guaranteed uptime. Do not give unrelated customers access to the same installation.

References
- https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/data-entities/odata
- https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/data-entities/services-home-page
- https://developers.openai.com/api/docs/guides/structured-outputs
- https://developers.openai.com/api/docs/quickstart

## Existing close and evidence features

### Prepayments


1. In the Demo group, choose December 2026 and Ancoats Estates. The existing insurance schedule closes at £18,750. Choose **Try 4 sample invoices**.
2. The Review worksheet immediately shows the new items. Select a row in **To review** to inspect its original text and proposed service period. Confirm the £12,000 annual insurance and the £9,000 support invoice. The December additions total £17,900. Exclude the cleaning invoice because cover has ended. The last sample has payment terms only. Investigate before excluding it from the example.
3. The Schedule worksheet now shows £36,650 in J4. Its control is opening £26,500 plus additions £17,900 less releases £7,750. The independent demo ledger remains £18,750. Check the actual posted ledger and the draft journal separately. The difference is not a request to post every journal line again.
4. **Excel** downloads the current version. **Files & versions** lets you retrieve older versions. Each revision stores the inputs and calculated totals. Meridian builds the two-sheet XLSX from that revision when downloaded. This keeps the managed schedule separate from your uploaded Excel files.
5. Choose **Roll forward**. Pending invoices must be reviewed first. Unexpired items carry into January and are recalculated. The new month starts without a ledger amount or sign-off. Changing an earlier accepted item will refresh affected future schedules and invalidate dependent sign-offs.

## Adding expense invoices

- Use **Scan invoices** for a batch of text-based PDFs, TXT files, pasted text, or the posting CSV template. Enter only expenses already posted for the selected entity and period. The template uses a four-digit year and two-digit month separated by a hyphen. Put the service dates into Description, for example “Service period 01/12/2026 to 28/02/2027”. Use positive GBP amounts after recoverable VAT and positive numeric account codes.
- The app runs PDF.js locally. A small built-in Naive Bayes classifier ranks date ranges by their surrounding words. It uses a short sample vocabulary for coverage and payment terms. Patterns look for supplier, invoice, expense account, voucher and net amount. This is a narrow extraction aid. It does not understand all layouts, perform OCR or use an external AI provider. Missing or ambiguous data requires a human check. Open the original for scanned PDFs. Review mixed-service invoices separately. Credit notes, foreign currencies, and multiple service lines per invoice are outside the automated workflow.
- Confirm the original posting, amount and dates before an item joins the closing balance. Duplicate supplier and invoice combinations are blocked. The original and the reviewed values remain separate. If starting midyear, use a manual entry in your first close, tick Existing deferral and enter its original posting month and service period.
- The example policy allocates the expense over inclusive calendar days, rounding the remaining balance to pennies. The addition for a current posting is only its unexpired cost. Subsequent months release the difference between successive rounded balances. Check your accounting policy, materiality, tax treatment and previous postings before relying on any draft journal. No postings are made.

## Original Excel evidence

On a reconciliation, choose Read balance from Excel, choose an XLSX file and preview the sheet and cell. Use this balance, then save evidence. For a managed prepayments task, Save supporting copy keeps the original as additional evidence while J4 in the Meridian schedule controls the amount. A previous workbook can be downloaded the following month. On ordinary reconciliations Reuse lets you inspect the saved copy and choose a cell again. Verify the period and replace stale support.

With the worker, original files are stored in its database. In the standalone HTML they are saved as bytes in the browser’s IndexedDB. Monthly ledgers, revision data and file references are in local browser storage. The file path and browser matter. If storage is blocked or the device is full, the app will show a warning or reject a file. Use Workspace settings and Export snapshot for a portable, unencrypted copy of the selected workspace including attachments. Keep it private. Clearing browser data can remove everything on that browser. V4 uses separate storage from earlier releases.

## Other close features



- Select the Demo group bank reconciliation for Ancoats Estates. The statement is £250 below the ledger. For the example only, assume you have found a corrected statement showing £184,250. Enter 184250 in Workpaper, add the revised reference, then save. Switch to Maya to review or request changes. Verify actual discrepancies against independent evidence before changing any balance.
- In Team workload, select a person to see their current assignments. The bars show estimated preparation, immediate review and future review time. The estimates include blocked tasks and do not track actual hours.
- In Close calendar, select a deadline to filter the agenda. Export calendar saves the filtered open tasks as all-day iCalendar events with one reminder for the previous day. It is a snapshot. Check your calendar application’s reminder settings before relying on it.
- In Inbox, inspect differences, pending reviews and approaching deadlines. Escalation puts an item into the close lead’s view. Use Workspace settings to change the lead and timing. The app recalculates on load and on changes. It does not send messages or run while closed.
- Use Workspace settings and New workspace for your own team, entities and month. Pick a blank month or the recurring property checklist. This creates a workspace alongside the demo. Enter a custom GL number via Other account when editing a task. Account codes are positive integers of up to ten digits without leading zeros.
- Roll forward preserves assignments, task descriptions, estimated minutes, account and cell mapping, rules and dependencies. Approvals and escalations remain in the prior month. Other reconciliation amounts reset except managed prepayments. BD0 means the last business day of the month. Weekends are skipped. England and Wales bank holiday dates are included from December 2026 through 2029 using https://www.gov.uk/bank-holidays. Outside this range only weekends are skipped.

## Import and control behaviour

Use signed GBP, with a maximum of two decimal places. Amount checks use integer pence. A matching balance is only one control. Matching does not verify the period, entity, underlying transactions or authenticity of evidence.

- The trial balance importer takes a Group TB CSV in Meridian V30 format. Use Account as column one, with company names as the other column headings. Each first cell contains the numeric code optionally followed by a space and label. Group-TB-YYYY-MM.csv enables filename period validation. Empty balances and unrecognised accounts are skipped. The preview shows changes before application.
- Reconciliations → Import support CSV gives you a CSV template with Period, Company, Account, Source GBP and Reference. Populate either both source fields or neither. Keep the YYYY-MM period as text. Imports refresh matching accounts across all entities except managed prepayments.
- As a preparer, open Read balance from Excel within an editable reconciliation. Select a local, unencrypted .xlsx file up to 20 MB and a worksheet up to 12 MB uncompressed. Enter one numeric cell address and preview. Excel formulas are never executed. A formula cell requires its saved numeric result. Recalculate and save in Excel before use. Check the sign, raw units and period. Dates and percentages are stored as numbers by Excel. Only choose GBP balances. Use the balance and save evidence to keep the cell mapping. Select a fresh workbook for the next month.
- Replacing signed evidence or refreshing a changed GL balance reopens that task and signed dependent work. Eligible exact matches can be submitted automatically. An approval still requires the reviewer profile. Manual reopens and returned tasks require preparer action. The review history is exportable as CSV.



PDF.js 5.6.205 from Mozilla is included under Apache 2.0. See vendor/PDFJS-LICENSE.txt.
