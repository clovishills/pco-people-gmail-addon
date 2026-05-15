# Quick Install Guide

This walks you through deploying the add-on for yourself or a small team. After this, you'll have a working Gmail add-on that you and a few teammates can install individually.

For larger team rollout, complete this guide first, then continue to [MARKETPLACE_PUBLISHING.md](MARKETPLACE_PUBLISHING.md).

**Time required:** about 20–30 minutes for the initial setup. Each team member then takes ~30 seconds to connect their own PCO account.

**You'll need:**

- A Google account that will own the Apps Script project
- The five files from this repo's `src/` directory: `appsscript.json`, `Code.gs`, `OAuth.gs`, `Pco.gs`, `Cards.gs`
- Access to a PCO account that can create developer applications (typically an admin)

---

## Part 1 — Create the Apps Script project

1. Go to [script.google.com](https://script.google.com).
2. Click **New project** in the top left.
3. Click "Untitled project" at the top and rename it to **PCO People Lookup**.

A default `Code.gs` file with a blank `myFunction()` will be visible. We'll replace its contents in Part 3.

## Part 2 — Show the manifest file

By default, Apps Script hides `appsscript.json`. We need it visible.

1. Click the gear icon (**Project Settings**) in the left sidebar.
2. Check **Show "appsscript.json" manifest file in editor**.
3. Click the `<>` icon to return to the editor.

`appsscript.json` should now appear in the file list.

## Part 3 — Add the code

**Replace `Code.gs`:**

1. Click `Code.gs` in the file list.
2. Select all (Cmd/Ctrl+A) and delete.
3. Paste the contents of `src/Code.gs` from this repo.

**Replace `appsscript.json`:**

1. Click `appsscript.json`.
2. Select all and delete.
3. Paste the contents of `src/appsscript.json`.
4. (Optional) Change the `timeZone` from `Etc/UTC` to your local IANA timezone, e.g. `America/Los_Angeles`. This affects how note dates are formatted.

**Add the three new files:**

For each of `OAuth`, `Pco`, and `Cards`:

1. Click the **+** next to **Files** → **Script**.
2. Name it (e.g., `OAuth`) — Apps Script adds `.gs` automatically.
3. Delete the default `myFunction()` stub.
4. Paste the contents of the corresponding file from `src/`.

Save the project (Cmd/Ctrl+S or the floppy icon). You should end up with five files: `appsscript.json`, `Cards.gs`, `Code.gs`, `OAuth.gs`, `Pco.gs`.

## Part 4 — Add the OAuth2 library

This library handles the OAuth flow with PCO.

1. In the file list on the left, click the **+** next to **Libraries**.
2. Paste this script ID into the **Add a library** dialog:
   ```
   1B7FSrk5Zi6L1rSxxTDgDEUsPzlukDsi4KGuTMorsTQHhGBzBkMun4iDF
   ```
3. Click **Look up**.
4. Pick the highest version number from the dropdown.
5. Leave the identifier as `OAuth2` (the code references it by this name).
6. Click **Add**.

`OAuth2` should now appear under Libraries.

## Part 5 — Build your redirect URL

PCO needs to know where to send users after they authorize. The URL is based on your script's ID.

1. Click **Project Settings** (gear icon).
2. Under **IDs**, copy the **Script ID** — it's a long string like `1abcDEF...xyz`.
3. Your redirect URL is:
   ```
   https://script.google.com/macros/d/YOUR_SCRIPT_ID/usercallback
   ```
   Substitute your actual script ID for `YOUR_SCRIPT_ID`. Keep this URL handy for the next part.

## Part 6 — Create a PCO OAuth application

1. Go to [api.planningcenteronline.com/oauth/applications](https://api.planningcenteronline.com/oauth/applications).
2. Sign in to PCO if asked.
3. Find the **Developer Applications** section (not Personal Access Tokens) and click **Add New Application**.
4. Fill in the form:
   - **Application Type:** **Confidential** — your client secret will be stored server-side in Google's encrypted Script Properties, not exposed in a browser.
   - **Name:** PCO People Lookup (or whatever you want users to see when authorizing)
   - **App URL:** your church's website (shown to users on the consent screen)
   - **Support URL:** can be a `mailto:` link to your IT contact, or your support page
   - **Redirect URI:** paste the URL from Part 5
   - **Scopes:** check **people**
5. Submit.
6. The next screen shows a **Client ID** and **Client Secret**. Keep this tab open — you'll need both in Part 7.

> **Don't share the Client Secret publicly.** Treat it like a password. Anyone with both pieces can impersonate the app.

## Part 7 — Set Script Properties

Now we'll store those credentials in the script. They live in Script Properties (one place, shared across all users). Each user's personal access token gets stored separately in User Properties when they connect, so people can only act as themselves.

1. Back in Apps Script, click **Project Settings** (gear icon).
2. Scroll to **Script Properties** at the bottom.
3. Click **Edit script properties** → **Add script property**, twice:

   | Property | Value |
   |---|---|
   | `PCO_CLIENT_ID` | (Client ID from PCO) |
   | `PCO_CLIENT_SECRET` | (Client Secret from PCO) |

4. Click **Save script properties**.

Property names are case-sensitive — they must match exactly.

## Part 8 — Install the add-on for testing

1. In Apps Script, click **Deploy** (top right) → **Test deployments**.
2. In the dialog, click **Install**.
3. Click **Done**.
4. Open or refresh Gmail.
5. Look for the PCO icon in the right sidebar of Gmail. If the sidebar is collapsed, click the small `>` arrow on the far right edge to expand it.

The first time you click the icon, Google will ask you to authorize the script. The permissions cover Gmail message metadata, external HTTP requests (to PCO), and per-user storage. Approve them.

## Part 9 — Connect your PCO account

1. With Gmail open, click the PCO icon in the sidebar.
2. You'll see a "Connect to Planning Center" card. Click **Connect to PCO**.
3. A new tab opens to PCO's authorization page. Sign in if needed and click **Authorize**.
4. You'll see a confirmation. Close the tab and return to Gmail.
5. Open any email from someone whose email is in PCO People.
6. Click the PCO icon — their profile, recent notes, and active workflow cards should appear.

Try clicking **Add note** and **Add workflow card** to confirm those flows work end to end.

## Part 10 — Roll out to your team (small team option)

For ~5 teammates or fewer:

1. In Apps Script, click **Share** (top right).
2. Add teammates' email addresses with **Editor** access.
3. Each teammate opens the project link and runs **Deploy** → **Test deployments** → **Install**.
4. They reload Gmail, click the PCO icon, and complete the **Connect to PCO** flow with their own account.

For more than ~5 people, or if you'd rather not give everyone Editor access to the script, continue to [MARKETPLACE_PUBLISHING.md](MARKETPLACE_PUBLISHING.md) instead.

---

## Common issues

If something doesn't work, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md). The most frequent first-install issues are:

- **"Setup needed" card on first launch** — Script Properties not set or names misspelled
- **"redirect_uri_mismatch" during PCO authorization** — redirect URI in PCO doesn't match the script ID
- **No PCO icon in Gmail** — refresh Gmail, confirm Test deployment is installed, expand the sidebar
