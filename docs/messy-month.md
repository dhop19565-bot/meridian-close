# Testing against a messy month end

`node tools/make-messy-month.cjs <folder> [lines per company and month] [seed]` writes a fictional month end for six companies: three earlier months and December ledgers, a trial balance, six bank statements, a supplier ledger, three damaged files and `answers.json`, which lists everything planted. 4000 gives about 85,000 ledger lines and 12000 about 250,000. Do not commit the output.

The files mix ISO and UK dates, plain, comma-separated and bracketed amounts, upper and lower case company codes, blank dimensions, supplier names typed several ways, quoted commas, accents and HTML in descriptions, and bank descriptions cut off at 18 characters.

`test-messy-month.cjs` runs a smaller version of the month on every build.

## Results, 84,746 lines, December 2026

| Planted | Count | Before | After |
|---|---|---|---|
| Damaged files refused | 3 | 3 | 3 |
| Duplicate supplier invoices | 24 | 0 | 24 |
| Equipment booked to repairs | 6 | 0 | 5 |
| Missing monthly accruals | 6 | 6 | 6 |
| Missing accruals, wording changes each month | 6 | 0 | 3 |
| Annual bills to defer, right amount | 12 | 12 | 12 |
| Unusual movements | 6 | 6 | 6 |
| Intercompany mismatches | 6 | 6 | 6 |
| Bank lines matched | 2,929 | about 93% | 98.8% |
| Bank amount slips, unposted bank items | 30 | 30 | 30 |
| Supplier ledger differences | 15 | 15 | 15 |

"Before" bank figures and misses come from the first run, on a slightly easier version of the data. The bank figure before is for the agent's rules. People had a simpler button that matched about half.

## Still missed or wrongly raised

- Equipment with no clue in its wording, such as "extension works stage 1".
- Missing accruals where both the wording and the amount change each month.
- Contracts that ended look the same as a missing bill, so all 6 were suggested as accruals. A person has to exclude them.
- Two real deliveries at the same price are raised as a possible duplicate (6 pairs).
- Receipts banked as one batch are not split. Link them by hand in Cash matching.
- 104 movements were over the default £5,000 flux limit. Set a limit that suits the group.

The planted problems were designed by the same hand that improved the checks. Eight more data sets from other seeds gave the same result, but they share the same patterns. Real exports will have others.
