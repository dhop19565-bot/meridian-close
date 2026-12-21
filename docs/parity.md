# Parity with Numeric and FloQast

Checked against both vendors' public pages on 2026-12-21. Neither product was used directly, so this compares published features, not quality. Update the table in every PR that closes a gap.

## What features alone cannot reach

| Missing | What it needs |
|---|---|
| Live ERP sync and write-back | A D365 sandbox to test against. An untested read adapter is parked in PR 5. |
| Bank feeds | A contract with a bank or aggregator. |
| Hosted service, SSO, SCIM | Hosting, an identity provider and someone to run it. The worker is single-machine. |
| SOC 2 and a vendor's assurance | An audited organisation, over months. |
| Proof that it works for a real team | A close run in it by people other than its author. |

## Gaps that can be built here, in order

| # | Gap | Numeric | FloQast | State |
|---|---|---|---|---|
| 1 | Review notes that block approval | Yes | Yes | Built |
| 2 | Lock a finished month, with close analytics | Yes | Yes | Built |
| 3 | Import a checklist from CSV or Excel, bulk edits | Yes | Yes | Built |
| 4 | Match transactions between any two sources | Cash | Yes | Built |
| 5 | Information requests with due dates and files | No | Yes | Built |
| 6 | A second reviewer | Yes | Yes | Built |
| 7 | Notifications by Slack or Teams | Yes | Yes | Built, one channel, not tried on a live one. |
| 8 | Controls library and testing | Partly | Yes | Built |
| 9 | Materiality thresholds on reconciliations | Yes | Yes | Built |
| 10 | Revalue foreign currency balances | Yes | Yes | Built |
| 11 | Company books in another currency, and group translation | Yes | Yes | Partly. A group trial balance translates foreign companies. Reconciliations and other screens still show every amount in pounds. |
| 12 | Second reviewer on journals and adjustments | Yes | Yes | Built |
| 13 | Matching sets that update a reconciliation | Yes | Yes | Built |
| 14 | Email notifications, and direct messages | Yes | Yes | Built for email and Slack, not tried on live accounts. No Teams direct messages. |

## Already covered

Checklist, dependencies, business-day deadlines, calendar and workload; reconciliations with roll-forward, open items and Excel support; bank matching; flux review with sign-off; journals with approval and a D365 upload file; suggested accruals and deferrals; leases, assets, contracts and prepayments; intercompany; reporting; transaction monitors; server-side sign-in, approvals, files and an append-only audit log.
