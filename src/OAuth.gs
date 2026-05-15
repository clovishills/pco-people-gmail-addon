/**
 * OAuth integration with Planning Center.
 *
 * Uses the apps-script-oauth2 library:
 *   Library ID: 1B7FSrk5Zi6L1rSxxTDgDEUsPzlukDsi4KGuTMorsTQHhGBzBkMun4iDF
 *   Identifier: OAuth2
 *
 * Add it to your project: Editor → Libraries → + → paste the ID above → select
 * the latest stable version → identifier "OAuth2".
 */

const PCO_AUTH_URL = 'https://api.planningcenteronline.com/oauth/authorize';
const PCO_TOKEN_URL = 'https://api.planningcenteronline.com/oauth/token';
const PCO_SCOPE = 'people';

/**
 * Returns this user's OAuth2 service for PCO. Tokens are stored per-user.
 */
function getPcoService_() {
  const config = getOAuthClientConfig_();
  return OAuth2.createService('pco')
    .setAuthorizationBaseUrl(PCO_AUTH_URL)
    .setTokenUrl(PCO_TOKEN_URL)
    .setClientId(config.clientId)
    .setClientSecret(config.clientSecret)
    .setCallbackFunction('pcoAuthCallback')
    .setPropertyStore(PropertiesService.getUserProperties())
    .setCache(CacheService.getUserCache())
    .setScope(PCO_SCOPE);
}

/**
 * OAuth callback. PCO redirects here after the user approves access.
 * Must be a top-level (publicly named) function — referenced by name in
 * setCallbackFunction above.
 */
function pcoAuthCallback(request) {
  const service = getPcoService_();
  const authorized = service.handleCallback(request);
  const message = authorized
    ? 'Connected to Planning Center. You can close this tab and return to Gmail.'
    : 'Authorization failed. Close this tab and try again from Gmail.';
  return HtmlService.createHtmlOutput(
    '<div style="font-family:Roboto,Arial,sans-serif;padding:32px;font-size:16px;line-height:1.5;">' +
    message + '</div>'
  );
}

/**
 * Reads the OAuth client config from Script Properties (set once by an admin,
 * shared across users).
 */
function getOAuthClientConfig_() {
  const props = PropertiesService.getScriptProperties();
  const clientId = props.getProperty('PCO_CLIENT_ID');
  const clientSecret = props.getProperty('PCO_CLIENT_SECRET');
  if (!clientId || !clientSecret) {
    throw new Error(
      'PCO OAuth is not configured. An admin needs to set PCO_CLIENT_ID and ' +
      'PCO_CLIENT_SECRET in Script Properties (Project Settings → Script Properties).'
    );
  }
  return { clientId: clientId, clientSecret: clientSecret };
}

/**
 * Disconnects the current user's PCO authorization. Wired up to a button
 * on the homepage card.
 */
function disconnectPco() {
  try {
    getPcoService_().reset();
  } catch (err) {
    // If config is missing, there's nothing to reset, but don't crash.
  }
  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText('Disconnected from PCO.'))
    .setNavigation(CardService.newNavigation().popToRoot())
    .setStateChanged(true)
    .build();
}

/**
 * Card shown when the current user has not yet connected their PCO account.
 */
function buildAuthCard_(authUrl) {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Connect to Planning Center'))
    .addSection(
      CardService.newCardSection()
        .addWidget(CardService.newTextParagraph().setText(
          'To look up email senders in PCO People, connect your Planning Center account. ' +
          'You\'ll only need to do this once.'
        ))
        .addWidget(
          CardService.newTextButton()
            .setText('Connect to PCO')
            .setOpenLink(CardService.newOpenLink().setUrl(authUrl))
        )
    )
    .build();
}

/**
 * Card shown when the OAuth client config is missing in Script Properties.
 */
function buildConfigErrorCard_(message) {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Setup needed'))
    .addSection(
      CardService.newCardSection().addWidget(
        CardService.newTextParagraph().setText(message)
      )
    )
    .build();
}
