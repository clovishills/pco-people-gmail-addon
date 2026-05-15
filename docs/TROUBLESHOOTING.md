# Troubleshooting

Common problems and how to fix them, organized by where you'll encounter them.

If you don't find your issue here, check the [Apps Script execution logs](https://script.google.com) (your project → **Executions** in the left sidebar) — most errors are logged with a stack trace that points to the actual cause.

---

## Initial setup

### "Setup needed" / "PCO OAuth is not configured"

The Script Properties aren't set, or the names are misspelled.

1. Apps Script → **Project Settings** (gear icon) → **Script Properties**.
2. Confirm both `PCO_CLIENT_ID` and `PCO_CLIENT_SECRET` exist.
3. Names are case-sensitive: must match exactly, including underscores.
4. Save and reload Gmail.

### "The script does not have permission to perform that action. Required permissions: https://www.googleapis.com/auth/script.locale"

Your `appsscript.json` is missing the `script.locale` scope, which is required by `useLocaleFromApp: true`.

Add to the `oauthScopes` array:
```
"https://www.googleapis.com/auth/script.locale"
```

Then **Deploy** → **Test deployments** → **Install** again. Reload Gmail and re-authorize when prompted.

### No PCO icon in Gmail

- Refresh Gmail completely.
- Confirm Test deployment shows as installed (Apps Script → **Deploy** → **Test deployments**).
- The right sidebar may be collapsed — click the small `>` arrow on the far right edge.
- Try a different email account if you're signed into multiple.

---

## OAuth flow (PCO connection)

### "redirect_uri_mismatch" during PCO authorization

The redirect URI registered in your PCO Developer Application doesn't match the one your script sends.

1. In Apps Script → **Project Settings** → copy the **Script ID**.
2. Your redirect URI must be exactly: `https://script.google.com/macros/d/SCRIPT_ID/usercallback`
3. Go to [api.planningcenteronline.com/oauth/applications](https://api.planningcenteronline.com/oauth/applications), edit your app, and verify the redirect URI matches character-for-character.

### "PCO authorization expired" repeatedly

Two possible causes:

1. **The OAuth library isn't linked.** In Apps Script, confirm `OAuth2` appears under **Libraries**. If not, add it (Library ID `1B7FSrk5Zi6L1rSxxTDgDEUsPzlukDsi4KGuTMorsTQHhGBzBkMun4iDF`).
2. **The user revoked the app in PCO.** Have them open the homepage card and click **Disconnect from PCO**, then reconnect.

### Authorization succeeds, then immediately shows "Connect to PCO" again

Usually the GCP project on your Apps Script doesn't match the GCP project hosting your Marketplace listing (if you've published one).

- Apps Script → **Project Settings** → check the **Google Cloud Platform (GCP) Project**.
- It should match the project where you set up the Marketplace SDK and OAuth consent screen.

---

## API calls

### "PCO API 403" when looking up a person

The connected PCO user doesn't have permission to view that person. Often a campus restriction or limited people permissions.

Adjust their access in PCO People settings, or have someone with broader access connect.

### "PCO API 422" when creating a note

PCO occasionally swaps the attribute name between `note` and `note_text` between API versions.

In `Pco.gs`, find `pcoCreateNote_` and try changing:
```
note: noteText
```
to:
```
note_text: noteText
```

### "PCO API 422" when creating a workflow card

The user isn't authorized as an assignee on that workflow.

Either grant them access in PCO (Workflow → Settings → assignees), or filter the dropdown to only workflows the user can use. To filter, you'd modify `pcoGetWorkflows_` in `Pco.gs` to add `?where[my_ready_card_count][gt]=0` or similar — but easiest is just granting access.

### "Hit PCO rate limit"

PCO rate-limits to 100 requests per 20 seconds per token. Unlikely to hit this in normal use. If you do, wait a minute and try again. If it's persistent, the cache may be misconfigured — verify `CacheService.getUserCache()` is being used in `pcoGetMe_` and `pcoGetCampuses_`.

---

## Marketplace publishing

### App not appearing in your Marketplace after publish

Wait the full 10 minutes after publishing. If still missing:

- Check **App Visibility** in the Marketplace SDK config — must be **Private**, not **Public** (Public kicks off a Google review queue, weeks long).
- Check that the GCP project where you published the Marketplace SDK matches the GCP project linked to your Apps Script.

### Install button greyed out for users

The user is signed into the wrong account. Confirm in the top-right of Google's UI — must be a Workspace account in the same org as the published app.

### "This app isn't verified" warning during install

For Internal apps in your own org, this shouldn't appear. If it does, the OAuth consent screen User Type is set to External — switch it to Internal in **APIs & Services** → **OAuth consent screen**.

### Missing scope warning at install time

The `oauthScopes` in `appsscript.json`, the consent screen scopes, and the Marketplace SDK OAuth Scopes must all contain the same five scopes. Order doesn't matter, contents do.

If they got out of sync (common after adding a scope), update all three to match, then create a new versioned deployment and update the Marketplace SDK with the new Deployment ID.

### Auth loop — users keep getting re-prompted

The Apps Script project's GCP project doesn't match the GCP project hosting the Marketplace listing. They have to be the same project.

Fix: Apps Script → **Project Settings** → **Google Cloud Platform (GCP) Project** → **Change project**, paste the project number from the GCP project where you created the Marketplace listing.

### Admin install isn't pushing to anyone

- Wait the full hour after enabling.
- Check Admin Console → **Apps** → **Google Workspace Marketplace apps** → your app:
  - **Distribution** must be ON for the right OU
  - **User access** must be **Automatically install the app**
- If still nothing, try uninstalling and reinstalling the Marketplace listing on the admin side.

---

## Updating after changes

### My code changes aren't showing up in Gmail

If you're using **Test deployment** mode: changes are live immediately, just reload Gmail.

If you're using a **published Marketplace** version: you must create a new versioned deployment AND update the Marketplace SDK with the new Deployment ID. Just saving code doesn't push to installed users.

1. Apps Script → **Deploy** → **New deployment** → versioned add-on
2. Copy the new Deployment ID
3. Cloud Console → Marketplace SDK → **App Configuration** → paste new Deployment ID → Save
4. Wait up to an hour

### A user reports an error nobody else has

1. Apps Script → **Executions** in left sidebar (you must be a developer on the project).
2. Filter by user (right side of the page).
3. Find the failing execution and look at the stack trace.
4. Most user-specific errors are PCO permission issues — check what scopes/permissions their PCO account has.

---

## Still stuck?

[Open an issue on GitHub](https://github.com/YOUR_USERNAME/pco-people-gmail-addon/issues) with:

- What you were trying to do
- What happened
- The relevant entry from Apps Script Executions (with any sensitive info redacted)
- Your setup: solo install vs. Marketplace, single campus vs. multi-campus, anything unusual

Please don't include client secrets, OAuth tokens, or PCO data in issues.
