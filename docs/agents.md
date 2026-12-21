# Close agents

Four roles, kept apart so that no one part both does the work and signs it off.

| Role | Who | State |
|---|---|---|
| Organiser (plans) | Fixed rules, `dist/organiser50.js` | Built |
| Preparer (does the work) | Bank rec agent, `dist/bankrec51.js` | Built |
| Pre-reviewer (challenges it) | A second agent that sees only the work and its evidence | Later |
| Approver | A named person | Always |

## What the bank rec agent does

It takes bank reconciliations it has been given, when the organiser says they are ready:

1. Matches the statement to the ledger with fixed rules, strictest first. Lines that fit equally well are left alone.
2. If AI is switched on, asks a model about the lines left over. A proposed match is used only if the lines exist and are unused, the amounts agree to the penny, the dates are within 10 days and the wording it relies on is in every line. The reviewer is told which matches came from AI.
3. Updates the reconciliation: the entered closing balance is the support, and unmatched lines become open items.
4. Raises a review note for each line that needs a person: not posted, posted twice, a different amount, in the ledger but never on the statement. Ordinary timing differences near month end stay as open items without a note.
5. Submits it, unless something is unexplained or missing. Then it stops, says why, and the organiser passes it to the close lead.

It does not run again on a task until the statement, closing balance, matches or ledger change.

## What its sign-in cannot do

The worker checks every save against `reviewAgent` in `agents.cjs`. The agent can only add matches, update and submit reconciliations it prepares, and raise notes. Everything else is refused and logged as `agent refused`: approving, clearing notes, changing balances, other tasks, the team, imported data or settings. The worker redoes the reconciliation from the matches, so a plugged figure or invented open item is refused as well. No one can make an agent a reviewer.

The API key stays in the worker. The agent sends the leftover lines to `/bank-ai`, the worker makes the call and records it (`agent asked AI`). Only the date, amount and description of leftover lines go out. Descriptions can contain customer names.

## Set it up

Try it without a server: open the HTML, then Finance desk > Organiser > Agents > **Add a bank rec agent**. This uses rules only and simulated roles.

With sign-in:

1. Stop the worker. Run `node worker.cjs --add-agent "<workspace id>" "Bank rec agent"`.
2. Add a login to the access file with `"role":"agent"`, `"person":"Bank rec agent"` and its own `passwordHash`. Start the worker.
3. Import the bank statement with its closing balance in Cash matching. In Organiser > Agents, give the reconciliation to the agent.
4. Set `MERIDIAN_AGENT_LOGIN` and `MERIDIAN_AGENT_PASSWORD`, then run `node worker.cjs --bank-agent`. Add `--watch` to check every 15 minutes.

For AI, set `MERIDIAN_AGENT_AI=openai`, `OPENAI_API_KEY` and `OPENAI_MODEL` where the **worker** runs, not where the agent runs. Never put a key in the project.

## How it was tested

`test-bank-agent.cjs` plants errors in 150 random months built from the fictional ledger and counts what is caught, missed, invented and matched to the wrong line. Any miss, invention or wrong match fails the build. The same author wrote the errors and the rules, and the statement wording comes from the ledger, so real statements will do worse. When payments take up to 6 days to clear and 40% of statement lines have no name, it still caught every planted error but raised many unnecessary questions.

AI replies are simulated. No live model has been used, so the quality of its suggestions is unknown.
