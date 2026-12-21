# D365 Finance journal file

Finance desk → Journals → Export → **Download D365 file** (or Approvals → Export for suggested accruals and deferrals) creates a CSV for the **General journal** data entity (`LedgerJournalEntity`). It follows Microsoft's published fields and has not been tested against a live D365 environment. Try it in a sandbox first.

| Column | Content |
| --- | --- |
| `JOURNALBATCHNUMBER` | Placeholder, one per journal. D365 creates a journal for each and gives it its own number. |
| `LINENUMBER` | 1, 2, 3… within each batch |
| `JOURNALNAME` | The journal name you enter, for example `GenJrnl`. It must exist in D365. |
| `DESCRIPTION` | Journal name from Meridian, up to 60 characters |
| `ACCOUNTTYPE` | Always `Ledger` |
| `ACCOUNTDISPLAYVALUE` | The account exactly as entered. Include dimensions in your D365 order, for example `401100-BU10-SAL-CC300`. |
| `TRANSDATE` | `YYYY-MM-DD` |
| `VOUCHER` | Placeholder, one per journal and one for its reversal |
| `CURRENCYCODE` | `GBP` |
| `DEBITAMOUNT`, `CREDITAMOUNT` | Positive amounts, one of them zero |
| `TEXT` | Meridian reference, then the line description, up to 60 characters |

## Import

1. In D365, switch to the company in the file name. The entity has no company column, so the file goes into whichever company you are in.
2. In Data management, import the file as CSV to the General journal entity. Do not set the batch number or voucher to auto-generated in the mapping.
3. On the journal name, set **Number allocation at posting** to Yes so D365 replaces the placeholder vouchers.
4. Under **Financial dimension configuration for integrating applications**, the ledger dimension format must match the order of your account segments.
5. Review and post in D365. A reversal is a separate journal dated the first of next month, so post it when that month is open.

Keep the reference at the start of the line text. Meridian uses it to confirm the posting after the next GL import. It compares main accounts and amounts, not dimensions.

## Suggested accruals and deferrals

- An accrual is exported with its reversal. A deferral has no reversal, because the prepayment schedule releases it.
- Enter the prepayment account your D365 uses. Meridian's own `1200` is only the default.
- The lines carry main accounts without dimensions. If your account structure requires dimensions, set defaults in D365 or add them to `ACCOUNTDISPLAYVALUE` before importing.
- Finance desk → Posting control confirms them from the reference in the description after the next GL import.

The General journal entity does not support intercompany transactions.

Sources: [General journal entity](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/data-entities/entity-general-journal), [Importing vouchers by using the General journal entity](https://learn.microsoft.com/en-us/dynamics365/fin-ops-core/dev-itpro/data-entities/tips-tricks-import-general-journal-entity).
