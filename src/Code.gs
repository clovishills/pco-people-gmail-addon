/**
 * PCO People Lookup — Gmail Add-on
 *
 * Entry triggers and shared helpers.
 */

/**
 * Fired when the user opens a Gmail message.
 */
function onGmailMessage(e) {
  try {
    // Verify admin has configured the OAuth client.
    try {
      getOAuthClientConfig_();
    } catch (configErr) {
      return buildConfigErrorCard_(configErr.message);
    }

    // Verify this user has connected their PCO account.
    const service = getPcoService_();
    if (!service.hasAccess()) {
      return buildAuthCard_(service.getAuthorizationUrl());
    }

    // Extract sender email from the message.
    GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken);
    const message = GmailApp.getMessageById(e.gmail.messageId);
    const fromHeader = message.getFrom();
    const senderEmail = extractEmail_(fromHeader);
    if (!senderEmail) {
      return buildErrorCard_('Could not parse the sender email.');
    }

    // Find the person in PCO.
    const personId = pcoLookupPersonByEmail_(senderEmail);
    if (!personId) {
      return buildNotFoundCard_(senderEmail, fromHeader);
    }

    // Fetch person profile + notes + active workflow cards.
    // Notes/cards are best-effort — if they fail (e.g. permission), still show the profile.
    const personPayload = pcoGetPerson_(personId);
    let notesPayload = null;
    let cardsPayload = null;
    try { notesPayload = pcoGetNotes_(personId, 3); } catch (err) { Logger.log('Notes fetch failed: ' + err); }
    try { cardsPayload = pcoGetActiveCards_(personId); } catch (err) { Logger.log('Cards fetch failed: ' + err); }

    return buildPersonCard_(
      personPayload.data,
      personPayload.included || [],
      notesPayload,
      cardsPayload
    );
  } catch (err) {
    Logger.log(err);
    return buildErrorCard_(err.message);
  }
}

/**
 * Fired when the add-on is opened with no email context (homepage).
 */
function onHomepage() {
  try {
    getOAuthClientConfig_();
  } catch (configErr) {
    return buildConfigErrorCard_(configErr.message);
  }

  const service = getPcoService_();
  if (!service.hasAccess()) {
    return buildAuthCard_(service.getAuthorizationUrl());
  }

  return buildHomeCard_();
}

function buildHomeCard_() {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('PCO People Lookup'))
    .addSection(
      CardService.newCardSection()
        .addWidget(CardService.newTextParagraph().setText(
          'Open any email to see the sender\'s PCO profile, recent notes, and active workflow cards. ' +
          'You can also add notes, workflow cards, or new profiles directly from the email view.'
        ))
        .addWidget(
          CardService.newTextButton()
            .setText('Disconnect from PCO')
            .setOnClickAction(CardService.newAction().setFunctionName('disconnectPco'))
        )
    )
    .build();
}

/**
 * Pulls "name@example.com" out of a "From" header like 'Jane Doe <jane@example.com>'.
 */
function extractEmail_(fromHeader) {
  if (!fromHeader) return null;
  const match = fromHeader.match(/<([^>]+)>/);
  const raw = match ? match[1] : fromHeader;
  return raw.trim().toLowerCase();
}
