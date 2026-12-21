# Slack, Teams and email notifications

The local worker can post to one Slack or Teams channel, and can email or message each person directly. It is off by default, and it sends information outside your computer, so check that your organisation allows it.

## What is sent

- **Updates**, within about a minute: work ready for review, sent back or reassigned, review notes and replies, information requests and answers, journals and adjustments to review, and months opened, locked or unlocked.
- **A daily list** on working days from the hour you choose (UK time): what each person has late, due today or waiting for their review.

Messages carry task names, company names, people and dates. They never carry amounts, evidence or the text of notes.

## Set up a channel

1. Create the webhook.
   - Slack: create an app with Incoming Webhooks and add it to a channel.
   - Teams: in the Workflows app, create a flow that posts to a channel when a webhook request is received. Microsoft retired the older Office 365 connectors in May 2026.
2. Add `notify` to `config.json` in the worker's data folder. See `config.example.json`. Set `kind` to `slack` or `teams`. `notify.workspace` is only needed if it differs from `workspace`.
3. Put the webhook address in the `MERIDIAN_NOTIFY_WEBHOOK` environment variable, not in a file. Anyone who has it can post to your channel.
4. Restart the worker.

To mention people in Slack, map names to member IDs: `"mentions": {"Maya Patel": "U012ABCDEF"}`.

## Email each person

```json
"notify": {
  "kind": "email",
  "host": "smtp.example.org",
  "port": 587,
  "user": "close@example.org",
  "from": "close@example.org",
  "people": {"Maya Patel": "maya@example.org"}
}
```

- Put the password in the `MERIDIAN_SMTP_PASSWORD` environment variable. Leave out `user` if your server accepts mail without one.
- The connection is always encrypted. Port 465 starts encrypted, and any other port must offer STARTTLS.
- People not listed get nothing.
- Microsoft is retiring password sign-in for sending mail through Exchange Online. On Microsoft 365, ask your administrator for a mail relay.

## Message each person in Slack

Create a Slack app with a bot token and the `chat:write` scope, and install it. Set `"kind": "slack-direct"` and `"people": {"Maya Patel": "U012ABCDEF"}`, and put the token in `MERIDIAN_SLACK_TOKEN`.

## Use more than one

Make `notify` a list, with each kind once: `"notify": [{"kind": "slack"}, {"kind": "email", ...}]`.

## Limits

- One channel for each worker. Teams direct messages are not supported.
- A failed send is tried five times, then dropped and written to the audit log. If one person's message fails, only that person's is tried again. The log never holds addresses, tokens or passwords.
- Changes made while the worker is off are not announced afterwards.
- Tested against stand-ins, including a local mail server with real encryption. Not tried with a live Slack, Teams or mail account.
