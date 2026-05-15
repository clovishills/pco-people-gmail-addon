# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - [5/15/2026]

### Added

- Initial public release.
- Gmail sidebar add-on that looks up email senders in PCO People.
- Person profile card showing avatar, name, status, contact info, household, recent notes, and active workflow cards.
- "Add note" action with category dropdown.
- "Add workflow card" action — current PCO user is set as assignee.
- "Add to PCO" action when sender is not yet a person record, with name pre-filled from email From header. Optional gender, campus, and phone.
- Per-user OAuth via the apps-script-oauth2 library.
- Admin-configured OAuth client via Script Properties (`PCO_CLIENT_ID`, `PCO_CLIENT_SECRET`).
- Documentation: quick install guide, Marketplace publishing guide, troubleshooting guide, architecture overview.
- Privacy policy and terms of service templates.
