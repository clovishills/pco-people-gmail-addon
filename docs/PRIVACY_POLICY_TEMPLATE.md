# Privacy Policy — PCO People Lookup for Gmail

> **Template note:** This is a starting draft you can adapt for your church or organization. Before publishing it as your privacy policy, replace all `[BRACKETED]` placeholders, review it for accuracy with your specific deployment, and ideally have someone with legal experience in your jurisdiction look it over. The maintainers of this project are not lawyers and this document is not legal advice.

_Last updated: [DATE]_

This privacy policy explains what data the **PCO People Lookup** Gmail add-on accesses, what it does with that data, and where it is stored. The add-on is an internal tool maintained by [YOUR ORGANIZATION NAME] for use by our staff and volunteers.

## Who this policy applies to

This policy applies to authorized users at [YOUR ORGANIZATION NAME] who install and use the PCO People Lookup add-on inside Google Workspace. The add-on is not available to the general public.

## Who maintains this add-on

[YOUR ORGANIZATION NAME]
[MAILING ADDRESS, optional]
Contact: [SUPPORT EMAIL]

## What the add-on does

When you open an email in Gmail and click the PCO People Lookup icon, the add-on:

1. Reads the **From** address of the email you're viewing.
2. Searches your organization's Planning Center People account for a person with that email address.
3. If a match is found, displays the person's PCO profile, recent notes, and active workflow cards inside the Gmail sidebar.
4. Optionally lets you add notes, add workflow cards, or create new PCO profiles without leaving Gmail.

## What data the add-on accesses

**From your Gmail account:**

- The **sender email address** of whichever message you have open. The add-on does not read message bodies, attachments, recipient lists, subject lines, or any other email content.
- A short-lived access token Google provides so the add-on can read that single message's metadata. The token expires automatically and is not stored.

**From your Planning Center People account:**

- The OAuth access and refresh tokens issued to you when you connect your PCO account. These let the add-on make requests to PCO on your behalf.
- Whatever PCO data your own PCO account has permission to see — typically person profiles, contact info, notes, workflow cards, campuses, and workflows. The add-on cannot see anything in PCO that you cannot see when logged in directly.

**About you, as a user:**

- Your Google identity (used by Google Workspace to authenticate you to the add-on).
- Your PCO user ID (cached for up to one hour to assign workflow cards correctly).

## What the add-on does *not* do

- The add-on does not read email message bodies, attachments, subject lines, recipients, or any other Gmail content beyond the visible sender address.
- The add-on does not transmit Gmail data to Planning Center or to any third party.
- The add-on does not share your data with [YOUR ORGANIZATION NAME] beyond what you can already access through your existing PCO account.
- The add-on does not use your data for analytics, advertising, marketing, profiling, or training machine-learning models.
- The add-on does not sell, rent, or trade your data with anyone.

## Where data is stored

The add-on runs on Google Apps Script infrastructure and does not use any servers operated by [YOUR ORGANIZATION NAME].

- **OAuth tokens** for your PCO connection are stored in Google's encrypted per-user storage (`PropertiesService.getUserProperties`). Only your own copy of the add-on can access your tokens.
- **Cached lookups** (your PCO user info, your org's list of campuses) are stored in Google's encrypted per-user cache (`CacheService.getUserCache`) for up to one hour, then purged automatically.
- **OAuth client credentials** (the application-level identifiers used to talk to PCO) are stored in Google's encrypted Script Properties storage and are accessible only to administrators of the Apps Script project.
- **No logs of email senders, lookup results, or PCO content** are kept by the add-on. Apps Script does retain transient operational logs (errors, request counts) on Google's infrastructure for normal debugging purposes; these logs are accessible only to add-on administrators.

## Third parties involved

The add-on talks to two services on your behalf:

- **Google Workspace** — the add-on runs inside Gmail and uses Google's APIs to read the sender address of the open message. Subject to [Google's Privacy Policy](https://policies.google.com/privacy).
- **Planning Center Online** — the add-on calls PCO's People API to look up and modify records in your organization's PCO account. Subject to [Planning Center's Privacy Policy](https://www.planningcenter.com/privacy).

No other third parties are involved.

## Your choices and controls

- **Disconnect anytime.** Open the add-on's homepage card in Gmail and click **Disconnect from PCO** to revoke the add-on's access to your PCO account. You can also revoke it directly inside PCO at [api.planningcenteronline.com/oauth/applications](https://api.planningcenteronline.com/oauth/applications).
- **Uninstall the add-on.** Visit [myaccount.google.com/permissions](https://myaccount.google.com/permissions) to remove the add-on's access to your Google account.
- **Request data deletion.** Because the add-on stores data only in Google's per-user storage tied to your account, disconnecting and uninstalling removes everything. If you have additional questions, contact [SUPPORT EMAIL].

## Data retention

- OAuth tokens persist as long as you remain connected to PCO, up until you click **Disconnect** or revoke access in PCO.
- Cached PCO data is retained for at most one hour before automatic purge.
- The add-on creates no other persistent records.

## Children's privacy

The add-on is intended for staff and volunteers who are 18 or older. It is not designed for use by children, and we do not knowingly collect data about anyone through this add-on without their consent.

## Compliance with Google's API Services User Data Policy

PCO People Lookup's use and transfer of information received from Google APIs to any other app will adhere to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements.

Specifically:

- The add-on uses Gmail data (the sender's email address) only to provide the user-facing feature of looking up that sender in PCO.
- The add-on does not transfer Gmail data to others except as needed to provide or improve user-facing features that are prominent in the requesting app's user interface.
- The add-on does not use Gmail data to serve advertising.
- Humans do not read Gmail data unless required for security purposes, to comply with applicable law, or with explicit consent of the affected user.

## Changes to this policy

If we change how the add-on handles data, we'll update this page and notify users at [YOUR ORGANIZATION NAME] before the new behavior takes effect.

## Contact

Questions about this policy or the data the add-on accesses?

[SUPPORT EMAIL]
[YOUR ORGANIZATION NAME]
