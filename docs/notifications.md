# Slack and Teams notifications

The local worker can post to one Slack or Teams channel. It is off by default, and it sends information outside your computer, so check that your organisation allows it.

## What is sent

- **Updates**, within about a minute: work ready for review, sent back or reassigned, review notes and replies, information requests and answers, journals and adjustments to review, and months opened, locked or unlocked.
- **A daily list** on working days from the hour you choose (UK time): what each person has late, due today or waiting for their review.

Messages carry task names, company names, people and dates. They never carry amounts, evidence or the text of notes.

## Set it up

1. Create the webhook.
   - Slack: create an app with Incoming Webhooks and add it to a channel.
   - Teams: in the Workflows app, create a flow that posts to a channel when a webhook request is received. Microsoft retired the older Office 365 connectors in May 2026.
2. Add `notify` to `config.json` in the worker's data folder. See `config.example.json`. Set `kind` to `slack` or `teams`. `notify.workspace` is only needed if it differs from `workspace`.
3. Put the webhook address in the `MERIDIAN_NOTIFY_WEBHOOK` environment variable, not in a file. Anyone who has it can post to your channel.
4. Restart the worker.

To mention people in Slack, map names to member IDs: `"mentions": {"Maya Patel": "U012ABCDEF"}`.

## Limits

- One channel for each worker. Nobody gets a direct message, and there is no email yet.
- A failed send is tried five times, then dropped and written to the audit log. The log never holds the webhook address.
- Changes made while the worker is off are not announced afterwards.
- Tested against a stand-in receiver, not a real Slack or Teams channel.
