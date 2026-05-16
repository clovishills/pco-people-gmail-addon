# PCO People Lookup for Gmail

A Gmail add-on for churches using **Planning Center People**. When you open an email, it shows the sender's PCO profile, recent notes, and active workflow cards in the Gmail sidebar — and lets you add notes, workflow cards, or new profiles without leaving Gmail.

> Built and used by [Clovis Hills Community Church](https://www.hillsonline.org). Free for any church to deploy in their own Google Workspace and PCO accounts. MIT licensed.

---

## What it does

When you open an email and click the add-on icon in Gmail's right sidebar:

- **Sender already in PCO?** You see their profile, contact info, household, the 3 most recent notes (with category, author, date), and any active workflow cards (with stage, current step, and assignee).
- **Sender not in PCO?** You get an "Add to PCO" button that opens a form pre-filled with their name (parsed from the From header) and email. Optionally set gender and campus.

From any profile, you can also:

- **Add a note** — pick a category, type, save. Appears immediately on the card.
- **Add a workflow card** — pick a workflow, you become the assignee.

Everything uses each user's own PCO login via OAuth, so people only see and modify what they already have permission to in PCO.

## How it's built

- **Google Apps Script** — runs on Google's infrastructure, no servers to maintain.
- **PCO People API v2** with per-user OAuth.
- **No third-party services** beyond Google and Planning Center.
- ~1000 lines of JavaScript across four `.gs` files. Easy to read, easy to modify.

## Installation paths

There are two ways to deploy this in your church:

### Option A — Quick install for a small team (15 min)

If you have ~5 staff or fewer, the simplest path is to share an Apps Script project with them. Each person clicks "Install" once and connects their PCO account.

→ [docs/QUICK_INSTALL.md](docs/QUICK_INSTALL.md)

### Option B — Workspace Marketplace (60–90 min)

For larger teams or proper deployment, publish it as a private Workspace Marketplace app. Admins push it to everyone, users get auto-install, code updates roll out without each user reinstalling.

→ [docs/MARKETPLACE_PUBLISHING.md](docs/MARKETPLACE_PUBLISHING.md)

Both paths share the same setup steps for the Apps Script project itself.

## Quick start

1. Read [docs/QUICK_INSTALL.md](docs/QUICK_INSTALL.md) — it'll walk you through:
   - Creating the Apps Script project
   - Pasting in the code from `src/`
   - Adding the OAuth2 library
   - Creating a PCO Developer Application
   - Setting Script Properties
2. Install for yourself, connect your PCO account, open an email, and see if the profile appears.
3. If you want to deploy to a wider team, follow [docs/MARKETPLACE_PUBLISHING.md](docs/MARKETPLACE_PUBLISHING.md).

If you hit something unexpected, see [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md) before opening an issue.

## What you'll need

- A Google Workspace account (or any Google account, but Workspace is needed for org-wide deployment)
- A Planning Center account with **Manage People** permissions to create the OAuth application
- ~30 minutes for solo install, ~90 minutes for org-wide Marketplace deployment

## Repository layout

```
src/                              Apps Script files (paste these into your project)
├── appsscript.json               Manifest with scopes and triggers
├── Code.gs                       Entry triggers
├── OAuth.gs                      PCO OAuth flow
├── Pco.gs                        PCO API wrapper
└── Cards.gs                      All UI card builders and form handlers

docs/
├── QUICK_INSTALL.md              Step-by-step setup, individual install
├── MARKETPLACE_PUBLISHING.md     Publishing to Workspace Marketplace
├── TROUBLESHOOTING.md            Common problems and fixes
├── ARCHITECTURE.md               How the code is organized, for contributors
├── PRIVACY_POLICY_TEMPLATE.md    Template you can adapt for your org
└── TERMS_OF_SERVICE_TEMPLATE.md  Template you can adapt for your org

CONTRIBUTING.md                   How to propose changes
CODE_OF_CONDUCT.md                Be excellent to each other
LICENSE                           MIT
```

## License

MIT. See [LICENSE](LICENSE). Translation: do whatever you want with it, just don't blame us if something breaks.

## A note on support

This is a community resource, not a commercial product. The maintainers are church staff who built this for their own team and shared it because we figured other churches could use it. We'll do our best to respond to issues and review pull requests, but please don't expect SLA-grade support.

If you build something cool on top of it, [open a PR](CONTRIBUTING.md) and share it with the community.

## Microsoft Outlook / M365 version?

Several people have asked. The short answer: not from me, at least not right now. This started as an internal tool for my own team, and maintaining the Gmail version is the commitment I can sustain.
The PCO API wrapper in this repo (src/Pco.gs) is the trickiest part and ports cleanly to any platform — anyone wanting to build an Outlook version is welcome to fork it, use it as a starting point, or open a discussion thread to find collaborators. If a community-maintained Outlook version emerges, I’m happy to link to it from here.

## Not affiliated with Planning Center or Google

This project is independent, not endorsed by or affiliated with Planning Center Online or Google. "Planning Center" and "Gmail" are trademarks of their respective owners and are used here only to describe what this add-on integrates with.
