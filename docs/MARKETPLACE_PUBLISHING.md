# Publishing to Your Workspace Marketplace

After you've completed [QUICK_INSTALL.md](QUICK_INSTALL.md) and confirmed the add-on works for you, this guide walks you through publishing it as a private app in your Google Workspace Marketplace, then deploying it to your team.

After this, the add-on shows up in Gmail for everyone in your org (or anyone you allow to install it) without each person needing access to the Apps Script project.

**Time required:** about 60–90 minutes the first time, mostly waiting on form fields and creating screenshots.

**You'll need:**

- A Google Cloud project, with your account as Owner or Editor
- Your Apps Script project linked to that GCP project (covered in Part 1 below if you haven't done it)
- Google Workspace **Super Admin** access for the final rollout step
- Three icon images (32×32, 96×96, 128×128 PNG) and at least one screenshot (1280×800)
- Your church/org website URL (for the support, privacy, and homepage links)
- A privacy policy and terms of service URL — see [PRIVACY_POLICY_TEMPLATE.md](PRIVACY_POLICY_TEMPLATE.md) and [TERMS_OF_SERVICE_TEMPLATE.md](TERMS_OF_SERVICE_TEMPLATE.md)

---

## Part 1 — Link Apps Script to a standard GCP project

Apps Script projects start out using a hidden default Cloud project. Marketplace publishing requires a standard project you control.

1. Go to [console.cloud.google.com](https://console.cloud.google.com) and create a new project (or use an existing one).
2. Note the **Project number** (digits) under **IAM & Admin** → **Settings**.
3. In your Apps Script project, click the gear icon → **Project Settings** → **Google Cloud Platform (GCP) Project** → **Change project**.
4. Paste the project number and save.

If you already did this during initial setup, just verify it still shows your project (not "Default project created by Apps Script").

## Part 2 — Configure the OAuth consent screen

1. In Google Cloud Console: **APIs & Services** → **OAuth consent screen**.
2. **User type:** **Internal** (only your Workspace org will see the app — no Google review needed).
3. Fill in the required fields:
   - **App name** (e.g., "PCO People Lookup")
   - **User support email**
   - **App logo** (optional)
   - **Application home page** — your org's website
   - **Application privacy policy** — your privacy policy URL
   - **Application terms of service** — your ToS URL
   - **Developer contact email**
4. Click **Save and Continue** to the **Scopes** step.
5. Click **Add or Remove Scopes**. The five scopes used by this add-on aren't in the suggestion list — scroll to **Manually add scopes** at the bottom and paste:
   ```
   https://www.googleapis.com/auth/gmail.addons.execute
   https://www.googleapis.com/auth/gmail.addons.current.message.metadata
   https://www.googleapis.com/auth/script.external_request
   https://www.googleapis.com/auth/script.storage
   https://www.googleapis.com/auth/script.locale
   ```
6. **Update**, then **Save and Continue** through the remaining steps.

> **Authorized Domains:** for Internal apps, this field can be left blank. If Google's validator complains, add your org's bare domain (e.g., `yourchurch.org` — no `https://`, no path).

## Part 3 — Create a versioned deployment

Marketplace listings can't point at the "test" deployment — they need a numbered version.

1. In Apps Script, click **Deploy** (top right) → **New deployment**.
2. Click the gear icon next to **Select type** → choose **Add-on**.
3. **Description:** something like `v1 — initial release`.
4. Click **Deploy**.
5. **Copy the Deployment ID** that appears in the success dialog.
6. Click **Done**.

Anytime you ship code changes after publishing, you'll come back here, create a new deployment, copy the new ID, and paste it into the SDK config.

## Part 4 — Enable the Google Workspace Marketplace SDK

1. In Google Cloud Console: **APIs & Services** → **Library**.
2. Search for **Google Workspace Marketplace SDK**.
3. Click the result, then **Enable**.

After it enables, click **Manage** to land on the SDK config page. (Or find it later under **APIs & Services** → **Enabled APIs & Services**.)

You'll see two tabs: **App Configuration** and **Store Listing**. Both need to be filled out before publishing.

## Part 5 — Fill out App Configuration

Click the **App Configuration** tab.

1. **App Visibility:** select **Private**.
2. **Installation Settings:**
   - **Admin install** — Super Admin pushes it to everyone (recommended for org-wide rollout)
   - **Individual + admin install** — users can also install themselves
3. **App Integration:** check **Google Workspace Add-on**.
4. **Add-on Deployment ID:** paste the ID from Part 3.
5. **OAuth Scopes:** add the same five scopes you registered on the consent screen.
6. **Developer Information:** developer name, website, email.
7. Click **Save**.

## Part 6 — Prepare assets for the Store Listing

Before filling out the Store Listing tab, get these files ready:

- **Three icons** at 32×32, 96×96, and 128×128 PNG. They can be the same image at three sizes. Tools like [favicon.io](https://favicon.io) can resize from a single source.
- **At least one screenshot** at 1280×800 PNG or JPEG. Open Gmail with the add-on visible, take a screenshot showing a profile card, then resize/pad to exactly 1280×800. Up to five total.
- **Three URLs:**
  - Homepage URL (your church website)
  - Privacy policy URL — see [PRIVACY_POLICY_TEMPLATE.md](PRIVACY_POLICY_TEMPLATE.md)
  - Terms of service URL — see [TERMS_OF_SERVICE_TEMPLATE.md](TERMS_OF_SERVICE_TEMPLATE.md)

> **Tip on hosting policies:** if your org doesn't have a website with editable pages, host the privacy policy and ToS as Google Docs set to "Anyone with the link · Viewer" — the Marketplace validator accepts those. The link must load anonymously (test in incognito).

## Part 7 — Fill out the Store Listing

Click the **Store Listing** tab.

1. **Application name:** "PCO People Lookup" (or whatever your team will see).
2. **Application icons:** upload all three sizes.
3. **Short description:** ~80 characters. "See PCO People profiles for email senders. Add notes and workflow cards from Gmail."
4. **Detailed description:** a paragraph or two describing what it does and how to use it.
5. **Category:** **Productivity**.
6. **Screenshots:** upload your 1280×800 image(s).
7. **Distribution:** select your country.
8. **Support URL, Privacy Policy URL, Terms of Service URL.**
9. Click **Save**.

If a required field is missing, the **Publish** button stays disabled. Save often — the form sometimes loses input on errors.

## Part 8 — Publish

1. With both tabs green, click **Publish** at the top.
2. Confirm the dialog.
3. Wait a few minutes. Private apps don't go through Google's review queue, so it should be live in your domain's Marketplace within ~10 minutes.

## Part 9 — Test the install yourself

1. Open [workspace.google.com/marketplace](https://workspace.google.com/marketplace) signed in to a Workspace account in your org.
2. Search for the app name.
3. You should see it with an "Internal app" or domain badge. Click it.
4. Click **Install**.
5. Approve the OAuth scopes.
6. Open Gmail and confirm:
   - The PCO icon appears in the right sidebar
   - Opening an email shows the profile card (or "Connect to PCO" the first time)
   - All actions work — Add note, Add workflow card, Add to PCO

If you previously installed via Apps Script's "Test deployments," that won't conflict, but you can clean it up at [myaccount.google.com/permissions](https://myaccount.google.com/permissions).

## Part 10 — Roll out to your team

This part requires a Super Admin. Open [admin.google.com](https://admin.google.com).

1. **Apps** → **Google Workspace Marketplace apps** → **Apps list**.
2. Find your app and click into its settings.
3. **Distribution:**
   - **ON for everyone** (org-wide)
   - Or scope to a specific organizational unit (e.g., just the staff OU)
4. **User access:**
   - **Automatically install the app** — appears in everyone's Gmail within ~1 hour, no user action needed
   - **Allow users to install** — shows up in their Marketplace but doesn't auto-push (gentler rollout)
5. **Save**.

Within an hour, the add-on rolls out per your settings. Each user still does the one-time **Connect to PCO** step the first time they open it — that's per-user OAuth and unavoidable.

---

## Updating the add-on later

When you change code in Apps Script:

1. **Deploy** → **New deployment** → bump the description.
2. Copy the new Deployment ID.
3. In the Marketplace SDK → **App Configuration**, paste the new Deployment ID over the old one.
4. **Save**.

That's it. No re-publish needed for code-only changes — installed users pick up the new version within an hour. You only re-publish (using **Publish**) when changing things on the Store Listing tab: name, descriptions, icons, screenshots.

## Common issues

See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for the full list. Most common publishing-related issues:

- **App not appearing in your Marketplace** — App Visibility set to Public instead of Private (Public requires Google review)
- **Install button greyed out** — user signed in with wrong account
- **Missing scope warning at install** — scopes in `appsscript.json`, OAuth consent screen, and Marketplace SDK are out of sync (must all match)
- **Auth loop after install** — Apps Script's GCP project doesn't match the Marketplace listing's GCP project
