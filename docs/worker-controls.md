# Worker controls

The local worker (`node worker.cjs`) is where access is enforced. The browser cannot be trusted: anyone can edit its storage or scripts.

## Sign-in

Set `MERIDIAN_ACCESS_FILE` to a private JSON array, kept outside the project:

```json
[{"login":"ella","role":"editor","workspace":"<workspace id>","passwordHash":"scrypt$16384$..."}]
```

- Create each hash with `node worker.cjs --hash-password`, then type the password (16+ characters) and press Ctrl-D. Reading it from stdin keeps it out of shell history.
- Plain-text `password` entries still load, but the worker warns at startup. Replace them.
- Logins may not contain colons or spaces. Roles are `editor`, `viewer` or `agent` (see agents.md). Each login sees one workspace.
- After 10 failed sign-ins for a login within 15 minutes, that login gets HTTP 429 until the window passes, even with the right password.
- Signing in uses a page served by the worker. HTTP Basic is no longer accepted.
- The session is a random value in an `HttpOnly`, `SameSite=Strict` cookie. The worker keeps only its hash, in memory, so restarting the worker signs everyone out.
- A session ends after 60 minutes without activity, or 12 hours after signing in. Background checks for new versions do not count as activity.
- If a session ends with unsaved work, the page keeps it. Sign in again in a new tab as the same person and the work is saved.
- The app acts as the team member linked to the login (`person`). The profile picker and "Switch to" buttons are gone for that person. Logins with no linked team member keep the picker, but cannot approve.
- **Sign out** is at the bottom of the menu. It ends the session on the server.
- This is plain HTTP on loopback only, so the cookie is not marked `Secure`. Never expose the port to a network.

## Audit log

Every worker database has an `audit` table:

- **Append-only.** SQLite triggers refuse UPDATE and DELETE.
- **Hash-chained.** Each entry's SHA-256 covers the previous entry's hash, so an edit made by bypassing the triggers is detected.
- Recorded events: `sign-in failed` (with the attempted login, never the password), `signed in`, `signed out`, `session expired`, `write refused` (viewer), `save refused` (outside workspace), `save conflict`, `state saved` (login, workspace, new version, size and SHA-256 of the saved state) and `ledger read` (D365 period pulled).
- `node worker.cjs --audit [n]` shows the latest entries. `node worker.cjs --audit-verify` checks the chain and exits non-zero if it is broken.

## Close task sign-off (enforced by the worker)

Link each login to a team member with `"person": "Maya Patel"` (it must match a name in the workspace's people). When the access file is in use, every save is compared with the stored workspace, and the whole save is refused (HTTP 403, with the reason shown in the app) if a close task:

- becomes approved but the signed-in person is not its assigned reviewer (`not-reviewer`), or the login has no linked person (`no-identity`)
- becomes approved with the same preparer and reviewer (`self-approval`)
- has its preparer or reviewer changed in the same save as its approval (`reassigned-on-approval`)
- is created already approved (`created-approved`)
- was approved and its preparer, reviewer, company, account, balances or evidence change without being reopened first (`edited-after-approval`)
- becomes approved while a review note is open (`open-notes`)
- has a second reviewer and is approved without the first review (`first-review-missing`), or its figures change after the first review (`edited-in-review`)
- has a review note edited or removed (`history-changed`), written under another name (`not-author`), or cleared by someone other than its raiser or the reviewer (`not-reviewer`)

Accepted approvals are logged as `task approved` (period, task, preparer, reviewer, login). Refusals are logged as `approval refused` with the rule.

### Locked months

- Only the workspace's close lead can lock or unlock a month (`not-lead`). It locks once every task and journal is approved and earlier months are locked (`not-ready`).
- Nothing in a locked month can change, including imported ledgers, bank statements, adjustments, journals and variance notes (`locked`). The folder intake leaves out lines for a locked month and says so.
- Unlocking needs a reason and starts with the latest locked month. Both are audited as `month locked` and `month unlocked`.
- Only the lead can hand over the role. If the lead has left, stop the worker and run `node worker.cjs --set-lead "<workspace id>" "<team member>"`. It is audited as `lead set`.

### Adjustments, schedules and journal export requests

The same check covers Finance desk adjustment proposals (`adjust16`, approved in Approvals) and register schedules (`schedules27`: leases, contracts, bills and the other registers). Records are matched by `uid`. A save is refused when a record:

- is submitted or resubmitted by someone other than its preparer (`not-preparer`), or with the same preparer and reviewer (`self-approval`)
- is created already approved, returned or retired (`created-approved`)
- is approved without first being submitted (`skipped-review`)
- is approved or returned by someone other than its reviewer (`not-reviewer`, `no-identity`)
- has its figures, accounts, company, period or assignment changed in the same save as the decision (`edited-on-approval`)
- was approved and then changes without being reopened (`edited-after-approval`), or is deleted (`deleted-after-approval`)
- has a stale approval retired by anyone but its reviewer, or is reopened by anyone but its preparer
- gets a journal export request (`export25`) recorded against someone other than the signed-in person

Accepted decisions are audited as `adjustment approved`, `adjustment returned`, `adjustment retired`, `schedule approved`, `schedule returned`, `schedule reopened` and `export requested`.

### Supporting files

Files attached in the app are stored in the worker's database, up to 25 MB each, so everyone with access to the workspace can open them.

- A stored file cannot be changed or deleted. A new version is a new file.
- Its SHA-256 goes in the audit log (`file stored`) and is checked each time the file is opened. A mismatch is refused and logged (`file damaged`).
- Viewers can open files but not attach them. Other workspaces cannot open them.
- `--recover` copies the files with the workspace.
- Files attached before this change are only in the browser that attached them. Attach them again.
- Only the preparer can change the files on a close task (`not-preparer`). They cannot change while the task is in review (`edited-in-review`) or after approval (`edited-after-approval`). The exception in review is a replacement workbook that still agrees on an automatic task, which counts as a new submission.
- A newly attached file must be one the server holds, with the same SHA-256 (`file-missing`). This applies to close tasks, prepayment lines, adjustments, journals and custom app records.
- A close task cannot be approved while its linked workbook exists only in someone's browser (`file-missing`). Older copies and files saved on other records before this rule are not rechecked.

### Journals

Journals people write (`journals36`) follow the same review rules as adjustments. In addition, a journal that does not balance cannot be submitted or approved (`unbalanced`), and an exported journal cannot be reopened, changed or marked as not exported (`exported`). Decisions are audited as `journal approved`, `journal returned` and `journal reopened`.

### Submitting close tasks

- Only the preparer can submit a task (`not-preparer`, `no-identity`), and only a submitted task can be approved (`skipped-review`). The app's automatic submission still works: the task is set to auto, is not on hold, has evidence and its balances agree.
- The reviewer cannot change the support amount or evidence of a task they review (`reviewer-evidence`). This includes the support CSV import, so the preparer or a third person must run it. Balances recalculated from a prepayment schedule or linked app are allowed.

### Explained differences

A reconciliation can be submitted and approved with a difference when its open items add up to the whole of it (`unexplained-difference`). Only the preparer can add or clear items (`not-preparer`), and not while the task is submitted or approved (`edited-in-review`, `edited-after-approval`). Automatic submission still needs an exact match with no open items.

### Variance explanations

Notes in `gl10.notes` are append-only. A save is refused when an explanation is added under another name (`not-author`) or already reviewed (`created-approved`), when a review is by its author (`self-approval`), under another name (`not-reviewer`), or not on the latest note and current GL extract (`stale-review`), and when a saved note or review is edited or removed (`history-changed`). Accepted reviews are audited as `variance reviewed`.

### Identity and deletion

Owners and reviewers are positions in the workspace team list, and the worker reads that list from its own stored copy. A signed-in save that changes the list is refused (`team-changed`). So is deleting an approved task (`deleted-after-approval`), changing the preparer or reviewer of a submitted task (`reassigned-in-review`), or changing a submitted adjustment or schedule without returning it (`edited-in-review`).

### Prepayments, custom apps and workflow journals

- **Prepayment lines** (`t.pp.items`): only the schedule's preparer confirms or excludes a line, under their own name (`not-preparer`, `not-author`). Reviewed lines cannot be removed or reset (`history-changed`). Two other routes are accepted: a Finance desk deferral approved in the same save, and a line carried forward unchanged from the month before.
- **Custom app records**: the same rules as adjustments and schedules. Reopening is the preparer's.
- **Workflow journals** (`studio.runs`): only the assigned reviewer decides, once. Approval needs the matching confirmed prepayment line (`unsupported`).
- **Invoice findings**: handled once, by the assigned person, under their own name.
- **Recalculated evidence**: a reviewer's save can change a reconciliation's support only when it equals what the prepayment schedule or linked app calculates.
- Records and lines that appear twice are refused (`duplicate-id`).

Not covered: dependencies, bank matching groups and whether a bank reconciliation is up to date with them, whether a schedule-backed reconciliation still equals its approved schedules, app designs and automation rules are checked in the browser only. Without an access file (local demo mode), nothing is enforced.
