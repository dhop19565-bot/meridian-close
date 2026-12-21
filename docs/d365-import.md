# D365 Finance GL and trial balance import

Meridian reads Dynamics 365 Finance exports as CSV through the `d365-file` ERP adapter (`dist/erp-d365.js`). The adapter returns the canonical shape defined in `dist/erp-adapter.js`. A live read-only OData adapter can replace it later without changing anything that consumes the lines.

The import is all or nothing. If any row has an error, no lines are returned, and every problem is listed with its file line number, column and a fix. Warnings (for example a missing dimension) do not block the import.

## GL entries

Export the **General journal account entry** data entity (`GeneralJournalAccountEntryEntity`) from Data management, filtered to the legal entities and dates you need. Column names below are the entity's field names. Matching ignores case, spaces and punctuation, so `Accounting date` also works.

| Column | Required | Notes |
| --- | --- | --- |
| `DataArea` (or `dataAreaId`, `LegalEntity`, `Company`) | yes | Legal entity code, for example `LKUK`. Upper-cased. |
| `AccountingDate` | yes | `YYYY-MM-DD`, optionally with a time (`2026-11-30T12:00:00`), or `DD/MM/YYYY`. Pass `dateOrder: 'MDY'` for US-format exports. |
| `Voucher` | yes | Every voucher must net to zero within an entity, otherwise the export is probably incomplete. |
| `LedgerAccount` (or `AccountDisplayValue`) | yes, unless `MainAccount` is present | Display value `MainAccount-BusinessUnit-Department-CostCenter`. Blank segments are allowed. Set `dimensions` if your account structure differs. |
| `MainAccount` | optional | Must match the first segment of `LedgerAccount` when both are present. |
| `AccountingCurrencyAmount` | yes | Signed. Debits are positive and credits negative. Up to 2 decimal places. Thousands separators and `(1,234.56)` are accepted. |
| `IsCredit` | yes | `Yes`/`No` (also `true`/`false`, `1`/`0`). Must agree with the sign of the amount. |
| `GeneralJournalAccountEntryRecId` | recommended | Unique line ID, used to reject duplicate or overlapping exports. Missing gives a warning. |
| `JournalNumber`, `Description`, `PostingType`, `DocumentNumber`, `TransactionCurrencyCode` | optional | Carried through to the canonical line. |
| `PostingLayer` | optional | If present, it must be `Current`. |
| `AccountingCurrency` | optional | Must equal the workspace currency (GBP by default). |
| `BusinessUnit`, `Department`, `CostCenter` | optional | Separate dimension columns override the `LedgerAccount` segments. |

### Options

```js
await erpAdapter('d365-file').readGL(csvText, {
  dimensions: ['BusinessUnit', 'Department', 'CostCenter'], // LedgerAccount segment order
  dateOrder: 'DMY',                 // or 'MDY' for slash dates
  accountingCurrency: 'GBP',
  entities: ['LKUK', 'FWUK'],       // optional allow-list
  periods: ['2026-11'],             // optional allow-list (YYYY-MM)
  chart: d365ParseChart(chartCsv),  // optional: rejects unknown accounts, enables dimension checks
  requiredDimensions: ['Department'], // warn when blank on Revenue/Expense accounts
  counterpartyDimension: 'Intercompany',      // IC counterparty from a dimension segment or column
  counterpartyByAccount: { '131010': 'FWUK' } // or per main account (chart Counterparty also works)
})
```

### Error codes

`bad-csv`, `empty-file`, `missing-column`, `duplicate-column`, `row-too-wide`, `missing-entity`, `unknown-entity`, `bad-date`, `period-out-of-range`, `missing-voucher`, `wrong-posting-layer`, `account-format`, `account-mismatch`, `missing-account`, `unknown-account`, `wrong-currency`, `missing-amount`, `bad-amount`, `bad-iscredit`, `sign-mismatch`, `duplicate-line`, `unbalanced-voucher`.

Warnings: `zero-amount`, `missing-line-id`, `missing-dimension`, `self-counterparty`.

### Intercompany

Both common D365 setups are supported. The counterparty comes from the `counterpartyDimension` when a line has it, otherwise from `counterpartyByAccount`, otherwise from the chart's Counterparty column. It lands in `line.counterparty` and in the `Counterparty` column of `erpToLedgerGrid`, which the Intercompany module (inter18) reads. In the app, set these under Import GL > D365 settings, and list the IC receivable and payable accounts (comma-separated) under Intercompany > Accounts.

## Trial balance

Export the **Trial balance** list page (General ledger > Inquiries and reports > Trial balance) with the MainAccount dimension set only.

| Column | Required | Notes |
| --- | --- | --- |
| `LegalEntity` | yes, unless passed as `options.entity` | The list-page export has no entity column. Add it, or pass the option. |
| `Period` | yes, unless passed as `options.period` | `YYYY-MM`. |
| `MainAccount` (`Main account`) | yes | One row per account per entity and period. |
| `Name` | optional | |
| `OpeningBalance`, `Debit`, `Credit`, `ClosingBalance` | yes | Opening and closing are signed (debit positive). Debit and credit are non-negative. |

`erpTieOut(glLines, tbRows)` proves the two exports agree. It checks that the GL movement equals TB debit and credit per account, that closing = opening + debit − credit, that each TB sums to zero, and that each opening equals the prior period's closing. An empty array means they tie out.

## Canonical GL line

```js
{ entity, period, date, journal, voucher, lineId, mainAccount, ledgerAccount,
  dimensions: { BusinessUnit, Department, CostCenter },
  amount, debit, credit,            // integer pennies; amount signed, debit positive
  currency, transactionCurrency, description, postingType, documentNumber,
  source: 'd365-file', row }
```

`erpToLedgerGrid(lines)` turns canonical lines into a grid that the existing GL import (`dist/ledger10.js`) maps automatically, so D365 data goes through the same preview, duplicate and control-total checks.

## Synthetic dataset

`fixtures/d365/` holds fictional data in this format, generated by `node tools/make-d365-synthetic.cjs`. See `fixtures/d365/README.md`.

## Live OData adapter (worker only)

`dist/erp-d365-odata.js` provides `createD365ODataAdapter({base, tenant, client, secret, transport})`. It is a `kind: 'live'` adapter with the same `readGL` result as the file adapter, so the same validation applies: balanced vouchers, IsCredit sign, Current layer, duplicates, period and entity scope.

- `readGL({period: 'YYYY-MM', entities: ['LKUK']}, options)` gets an Entra ID client-credentials token, then pages through `GeneralJournalAccountEntries` with `cross-company=true`, a date-range filter, an optional company filter and a `PostingLayer = Current` filter. Next-page links must stay on the same environment. Page and line caps are enforced.
- The secret comes from the worker environment (`D365_CLIENT_SECRET`) and never appears in URLs, errors or results.
- `readTB` returns `not-supported`. Use the TB CSV for now.
- The collection, field names and posting-layer enum literal are configurable. **Confirm them against `<base>/data/$metadata` in a sandbox.** Only mocked responses have been tested so far.
- It is not wired into the worker or UI yet.

## Not yet done

- The GL import screen (Import GL) recognises a GL entries CSV by its `AccountingCurrencyAmount` and `IsCredit` headers and validates it here first. If the file is rejected, nothing is staged and the first 25 errors are listed. If it passes, the lines continue through the usual company-code matching and preview. After a D365 GL import, the GL screen shows **Check D365 TB**. It validates a trial balance export and ties it to the imported GL with `erpTieOut`, either with LegalEntity/Period columns or as a single-company list-page export named `TB-<code>-<YYYY-MM>.csv`. The check is read-only. Reconciliation balances are still set through Import trial balance. Excel (.xlsx) D365 exports still use the generic mapper.
- No live OData adapter. The worker's existing Dynamics reader (`worker.cjs`) covers posted expense lines only.
- GBP only. Single accounting currency per import.
