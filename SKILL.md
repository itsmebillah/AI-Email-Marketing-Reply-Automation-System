---
name: AI Email Follow-Up & Reply Review for Gmail
description: "Run Gmail outreach from Google Sheets. Approve first emails, automate eligible replies in the original thread, and send important customer questions to a review queue."
version: 1.1
---

# AI Email Follow-Up & Reply Review for Gmail

Keep customer replies moving without giving up control of your inbox. Use one Google Sheet to prepare outreach, review drafts, and see which conversations need a person. You spend less time checking email and can focus on the replies that need your judgment.

## What you can do

- **Review the first email before it goes out.** Start with a reusable template, personalize it from the lead row, and approve the draft in the Sheet.
- **Send routine replies in the original Gmail thread.** Turn on auto-reply when you are ready, and use your own AI provider and product information.
- **Give important replies to a person.** Set keywords such as refund or contract change. Matching replies go to Human Review. Optional Telegram or WhatsApp alerts tell you when to look.
- **See what happened.** Check the lead status and send log, and use the suppression list to honor opt-outs.

## Who it helps

Built for founders and small sales or support teams that already work in Gmail and Google Sheets and want fewer manual inbox checks.

## What you get

A downloadable SKILL.md guide for your agent, the Apps Script source, and step-by-step installation and testing instructions. You set it up in your own private Google Sheet and authorize your own Gmail account.

## Prefer a starter Sheet copy?

After purchase, message me on Agensi to ask about a clean Google Sheets starter copy. If a copy is available, use File → Make a copy to bring the layout and attached Apps Script into your own Drive. You then authorize your own Gmail account and configure any AI or alert credentials you choose to use.

## What you need and where to set it up

| Service | What it does | Where to set it up |
| --- | --- | --- |
| Google Sheets and Apps Script | Store leads, templates, review rules and logs. Run the automation on a schedule. | Create a private Sheet in your Google account and install the included Apps Script files under Extensions > Apps Script. |
| Gmail | Send approved outreach and eligible replies, and read replies from the original thread. | Authorize the Google account that owns the Sheet and sends the emails. Use a dedicated mailbox if you want to keep outreach separate. |
| Google Drive | Check the Sheet's sharing permissions. | Authorize the included Drive service and keep workbook access set to Restricted. |
| One AI provider, optional | Draft replies using the relevant service or product information from your KnowledgeBase. Choose Groq, OpenAI, Gemini, Anthropic Claude, or OpenRouter. | Enter your own API key and model under AI Email System > Review queue > AI settings. Fees depend on the provider and plan. |
| Telegram, optional | Send review alerts to your chosen chat. Standard bot alerts are free. | In Settings, enable Telegram and add the chat ID. Store the bot token in Script Properties. |
| WhatsApp through Twilio, optional | Send review alerts on WhatsApp. Twilio messaging charges and applicable Meta fees are separate. | In Settings, enable WhatsApp and enter the Twilio account SID and WhatsApp numbers. Store the Twilio token in Script Properties. Add an approved template when required. |

The ZIP walks you through the setup. You provide your own Google account, AI credentials if you enable AI drafting, and any accounts you choose to use for alerts.
