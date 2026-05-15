# Contributing

Thanks for your interest in improving PCO People Lookup. This is a community project — bug reports, fixes, feature additions, and documentation improvements are all welcome.

## Before you start

**For bug fixes:** open an issue first if it's not already there. Sometimes the bug is actually a configuration problem, and we can save you a PR.

**For new features:** open an issue or discussion first describing what you want to build and why. Some features that sound good in isolation conflict with the project's "small and easy to deploy" philosophy. A 2-minute conversation up front saves a multi-hour PR that doesn't get merged.

**For docs/typos:** just send a PR.

## Development workflow

This is an Apps Script project. There's no `npm install` or build step.

1. Fork the repo and clone your fork.
2. Set up the add-on in your own Apps Script project following [docs/QUICK_INSTALL.md](docs/QUICK_INSTALL.md).
3. To test changes: edit the local files, paste them into Apps Script, save, then reload Gmail. Test deployments are live as soon as you save.
4. When you're happy, copy the updated files back to your fork and open a PR against `main`.

If you're comfortable with [`clasp`](https://github.com/google/clasp), you can sync between local files and Apps Script automatically. Not required.

## What we'll merge

**Yes please:**

- Bug fixes with a clear reproduction
- Improvements that work for any PCO org (not just yours)
- New PCO field display (e.g., showing additional profile attributes)
- Better error messages
- Documentation improvements
- Accessibility improvements to the cards
- Translations of user-facing strings (with appropriate i18n scaffolding)

**Probably yes, talk to us first:**

- New write actions (e.g., editing existing notes, completing workflow cards)
- Caching changes
- Adding support for other PCO products (Giving, Check-Ins, etc.)
- Optional features behind Script Properties flags

**Probably no:**

- Org-specific features hardcoded for one church's setup
- Pulling in third-party libraries beyond `apps-script-oauth2`
- Adding telemetry or analytics
- Anything that requires running infrastructure outside Apps Script
- Significant rewrites for stylistic reasons

## Code style

- Match the existing style. If a function uses `_` suffix for private, do that too.
- 2 spaces for indentation, single quotes for strings.
- Functions stay focused — if a function is doing 4 things, split it.
- Comment the *why*, not the *what*. Explain when behavior is non-obvious.
- All PCO API responses go through `pcoRequest_` — don't bypass it.
- All cards go through `CardService.newCardBuilder` — no raw HTML.

## PR checklist

Before opening a PR:

- [ ] Tested in your own Gmail with a real PCO account
- [ ] No hardcoded references to your specific org (campus IDs, workflow names, etc.)
- [ ] Existing functionality still works (open an email with a known person, add a note, add a workflow card, create a new person)
- [ ] If you added a new OAuth scope: updated `appsscript.json` AND noted it in your PR description so we know to update marketplace listings
- [ ] If you changed the Apps Script API surface: updated [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [ ] If user-facing behavior changed: updated [README.md](README.md) and/or [docs/QUICK_INSTALL.md](docs/QUICK_INSTALL.md)
- [ ] Updated [CHANGELOG.md](CHANGELOG.md) under "Unreleased"

## Reporting bugs

[Open an issue](../../issues/new) using the bug template. Please include:

- What you were trying to do
- What happened
- The relevant entry from Apps Script Executions (sensitive info redacted)
- Whether you're on solo install or Marketplace deployment
- Any unusual aspects of your PCO setup (multi-campus, restricted permissions, etc.)

**Don't include** client secrets, OAuth tokens, or actual PCO data in issues. If a stack trace contains a person's email or name, redact it.

## Reporting security issues

If you find a security vulnerability — something that could expose user data, allow privilege escalation, or be exploited maliciously — **do not open a public issue.**

Email the maintainers directly at help@hillsonline.org. We'll acknowledge within 72 hours and work with you on a coordinated disclosure if needed.

## Code of Conduct

By participating in this project you agree to abide by the [Code of Conduct](CODE_OF_CONDUCT.md). Be kind, be patient, assume good faith.

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE) that covers the project.
