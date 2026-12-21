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
| Bank lines matched | 2,929 | 94% | 98.8% |
| Bank amount slips, unposted bank items | 30 | 30 | 30 |
| Supplier ledger differences | 15 | 15 | 15 |

"Before" bank figures and misses come from the first run, on a slightly easier version of the data. The bank figure before is for the agent's rules. People had a simpler button that matched about half.

## Still missed or wrongly raised

- Equipment with no clue in its wording, such as "extension works stage 1".
- Missing accruals where the wording, the amount and the dimensions all change each month.
- Contracts that ended look the same as a missing bill, so all 6 were suggested as accruals. A person has to exclude them.
- Two real deliveries at the same price are raised as a possible duplicate (6 pairs).
- 104 movements were over the default £5,000 flux limit. Set a limit that suits the group.

The planted problems were designed by the same hand that improved the checks. Eight more data sets from other seeds gave the same result, but they share the same patterns. Real exports will have others.

# Second month: different errors

`node tools/make-messy-month-2.cjs <folder> <practice|unseen> [seed]` writes four companies, about 26,000 ledger lines and 133 planted items. Two companies have supplier names in their descriptions, one has supplier numbers and one has neither, only "Purchase invoice 12345". The two worlds have different names and wording. The checks were changed using the practice world and the first month only.

`test-messy-month-2.cjs` runs both worlds on every build, then has the bank rec agent sign in to the worker and prepare all eight reconciliations.

## Results, unseen world, 20 sets of numbers (seeds 121 to 140) run once after the checks were final

| Planted | Count | Before | After |
|---|---|---|---|
| Bill entered again a month later | 80 | 0 | 80 |
| Bill entered twice, two digits swapped or a nought lost | 80 | 0 | 80 |
| Same bill in two companies | 40 | 0 | 40 |
| Regular bill on the wrong account | 80 | 0 | 78 |
| Accrual never reversed | 80 | 0 | 80 |
| Missing monthly bill, same amount | 80 | 21 | 72 |
| Missing monthly bill, amount varies | 80 | 19 | 77 |
| Missing monthly bill, amount and wording vary | 80 | 0 | 75 |
| One weekly bill missing | 80 | 0 | 75 |
| Paid in advance, right amount to defer | 160 | 60 | 160 |
| Equipment booked to repairs | 160 | 120 | 100 |
| Payment runs matched to every payment in them | 240 | 0 | 240 |
| Paying-in slips matched to every receipt on them | 240 | 0 | 240 |
| Payment run that does not agree, difference named | 80 | 0 | 80 |
| Bank lines matched | 4,594 | 62% | 89% |
| Bank lines matched wrongly | | 0 | 0 |

Every bank line left open in both worlds of the build test was one a person has to look at. False alarms fell too: "may be an asset" went from 1,309 false vouchers to none, because "Purchase invoice" no longer counts as a purchase, and a bill that was credited and billed again is no longer called a duplicate (80 before). Accrual suggestions that matched nothing planted fell from 227 of 293 to 21 of 394.

## Still missed or wrongly raised in the second month

- Equipment is found by words, so it finds only the words it knows. It now finds less of the unseen equipment than before, when nearly every purchase invoice was flagged. "Bandsaw", "mezzanine floor" and "20 chrome books" were missed.
- A contract that ended with nothing in the ledger to say so looks like a late bill: 74 of 80 were suggested as accruals. When the last bill says it is final, none were.
- Most missing bills not found are in the company with neither names nor numbers, where another bill of similar size on the same account and dimensions hides them.
- Nearly half the bank matches (1,885) rest on amounts and dates alone and are listed for the reviewer to check.

## How far to trust this

The same hand wrote both worlds and the checks, and knew what was in the unseen one. The first unseen score used the same seed as the practice world, so its amounts were identical. It was discarded and new seeds were used. In this data the vouchers on a paying-in slip are numbered one after another, which makes slips easier to find than they may be in a real export.
