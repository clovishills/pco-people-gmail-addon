# Architecture

A quick orientation for anyone wanting to read or modify the code.

## File structure

The add-on is four `.gs` files plus a manifest. Apps Script treats all `.gs` files in a project as a single namespace, so the split is purely organizational.

```
src/
├── appsscript.json     Manifest: scopes, triggers, add-on metadata
├── Code.gs             Entry triggers (onGmailMessage, onHomepage)
├── OAuth.gs            PCO OAuth wiring via apps-script-oauth2 library
├── Pco.gs              Wrapper functions for PCO People API v2
└── Cards.gs            All UI: card builders + form action handlers
```

## Data flow

When a user opens an email:

```
Gmail → onGmailMessage(e) in Code.gs
        ├─ getOAuthClientConfig_()   verify admin set Script Properties
        ├─ getPcoService_()          per-user OAuth via apps-script-oauth2
        ├─ extractEmail_()           parse From header
        ├─ pcoLookupPersonByEmail_() PCO API → person ID or null
        ├─ pcoGetPerson_()           full profile + included contact info
        ├─ pcoGetNotes_()            recent 3 notes (best-effort)
        ├─ pcoGetActiveCards_()      non-completed workflow cards (best-effort)
        └─ buildPersonCard_()        renders the sidebar card
```

When a user clicks "Add note" / "Add workflow card" / "Add to PCO":

```
Button → showAddXxxForm(e) in Cards.gs
         ├─ pcoGetXxx_() to populate dropdowns
         └─ returns ActionResponse.pushCard(formCard)

Submit → submitAddXxx(e) in Cards.gs
         ├─ pcoCreateXxx_() in Pco.gs
         └─ returns ActionResponse.popToRoot().setStateChanged(true)
            (re-runs onGmailMessage so the new data appears)
```

## Storage model

The add-on uses three layers of Google-managed storage:

| Layer | What's stored | Lifetime |
|---|---|---|
| **Script Properties** | `PCO_CLIENT_ID`, `PCO_CLIENT_SECRET` | Permanent, admin-controlled |
| **User Properties** | Per-user OAuth access + refresh tokens | Until user disconnects |
| **User Cache** | PCO `me`, campuses list | 1 hour |

All three are managed by Google. The add-on never writes to its own logs, databases, or external storage.

## Why each file exists

### `Code.gs` — triggers and shared helpers

Two things must live at the top level: the trigger functions named in `appsscript.json` (`onGmailMessage`, `onHomepage`). Co-locating shared helpers like `extractEmail_()` and the home card builder keeps the entry-point logic readable.

### `OAuth.gs` — PCO authentication

Wraps the `apps-script-oauth2` library with PCO-specific configuration. The library is referenced by the identifier `OAuth2` (set when adding it to the project). The callback function `pcoAuthCallback` must be top-level because it's referenced by name in `setCallbackFunction()`.

The `getOAuthClientConfig_()` helper centralizes "are we configured?" checks — every other function relies on it to fail fast with a useful message if Script Properties are missing.

### `Pco.gs` — PCO API wrapper

All HTTP calls to PCO funnel through `pcoRequest_()`, which:

- Pulls the user's access token from `getPcoService_()`
- Handles common error cases (401 = expired auth, 429 = rate limit)
- Throws JS errors with readable messages, so callers don't need to inspect HTTP codes

Read functions (`pcoGet*_`) and create functions (`pcoCreate*_`) are split clearly. `pcoGetMe_` and `pcoGetCampuses_` are the only cached calls; everything else is fetched fresh because the data changes too frequently to cache safely.

### `Cards.gs` — UI and form handling

All `CardService` calls happen here. Functions are grouped by feature:

- `buildPersonCard_`, `buildNotFoundCard_`, `buildErrorCard_` — main display cards
- `showAddPersonForm` + `submitAddPerson` — Add to PCO flow
- `showAddNoteForm` + `submitAddNote` — Add note flow
- `showAddCardForm` + `submitAddCard` — Add workflow card flow
- Helpers (`kv_`, `lookupRelated_`, `extractNameFromHeader_`, etc.) at the bottom

Every `showXxxForm` returns `ActionResponse.pushCard()` to navigate to the form. Every `submitXxx` returns `ActionResponse.popToRoot().setStateChanged(true)` so the parent card refreshes with new data.

## Conventions

- **Trailing underscore** on function names (`pcoGet_`, `extractEmail_`) means "private to this script" — Apps Script's convention for marking helpers that shouldn't be called as triggers or libraries.
- **No trailing underscore** on functions that need to be callable from outside: trigger functions, OAuth callbacks, and form action handlers (since they're referenced by name in `setFunctionName()`).
- **Best-effort fetches** (`pcoGetNotes_`, `pcoGetActiveCards_`) are wrapped in try/catch so a permission failure on one section doesn't break the whole card.
- **Form parameters** are passed via `Action.setParameters({...})` and read via `e.parameters.xxx`. Form inputs are read via `e.formInput.xxx`.

## Adding a new feature

If you wanted to, say, show recent giving from PCO Giving:

1. Add a `pcoGetRecentGifts_(personId)` function to `Pco.gs` calling the Giving API.
2. Add a section to `buildPersonCard_` in `Cards.gs` rendering the data.
3. If the Giving API needs a separate scope, add it to:
   - `appsscript.json` `oauthScopes`
   - The `PCO_SCOPE` constant in `OAuth.gs`
   - The OAuth consent screen and Marketplace SDK (if published)
4. Have all users disconnect and reconnect to grant the new scope.

## Things deliberately not done

- **No client-side framework.** Apps Script's `CardService` is the entire UI layer. Don't reach for HTML/CSS/React — it doesn't render in Gmail's add-on sidebar.
- **No external dependencies beyond `OAuth2`.** Adding more libraries means more risk of one going stale and breaking everyone's install.
- **No background jobs.** The add-on is purely request-response. There are no time-driven triggers, no incoming webhooks, no scheduled syncs. Everything happens when a user opens an email or clicks a button.
- **No persistent app-level data.** All state lives in Google's per-user storage. There's no Cloud SQL, no Firestore, no S3 bucket. Easier to reason about, easier to delete a user's data (uninstall = gone).
