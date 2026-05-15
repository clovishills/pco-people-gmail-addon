/**
 * Card builders and form handlers.
 */

// ---------- Person profile card ----------

function buildPersonCard_(person, included, notesPayload, cardsPayload) {
  const a = person.attributes;
  const card = CardService.newCardBuilder();

  // Header with avatar
  const header = CardService.newCardHeader()
    .setTitle(a.name || 'Unknown')
    .setSubtitle([a.membership, a.status].filter(Boolean).join(' • '))
    .setImageStyle(CardService.ImageStyle.CIRCLE);
  if (a.avatar) header.setImageUrl(a.avatar);
  card.setHeader(header);

  // Profile section
  const profile = CardService.newCardSection().setHeader('Profile');
  let profileHasContent = false;
  if (a.birthdate) { profile.addWidget(kv_('Birthday', formatBirthday_(a.birthdate))); profileHasContent = true; }
  if (a.anniversary) { profile.addWidget(kv_('Anniversary', formatBirthday_(a.anniversary))); profileHasContent = true; }
  if (a.gender) { profile.addWidget(kv_('Gender', a.gender)); profileHasContent = true; }
  if (a.school) { profile.addWidget(kv_('School', a.school)); profileHasContent = true; }
  if (a.grade !== null && a.grade !== undefined && a.grade !== '') {
    profile.addWidget(kv_('Grade', String(a.grade)));
    profileHasContent = true;
  }
  if (profileHasContent) card.addSection(profile);

  // Contact section
  const phones = included.filter(i => i.type === 'PhoneNumber');
  const emails = included.filter(i => i.type === 'Email');
  const addresses = included.filter(i => i.type === 'Address');
  if (phones.length || emails.length || addresses.length) {
    const contact = CardService.newCardSection().setHeader('Contact');
    sortPrimaryFirst_(phones).forEach(p => {
      const label = (p.attributes.location || 'Phone') + (p.attributes.primary ? ' · primary' : '');
      contact.addWidget(kv_(label, p.attributes.number));
    });
    sortPrimaryFirst_(emails).forEach(em => {
      const label = (em.attributes.location || 'Email') + (em.attributes.primary ? ' · primary' : '');
      contact.addWidget(kv_(label, em.attributes.address));
    });
    addresses.forEach(addr => {
      const aa = addr.attributes;
      const lines = [
        aa.street_line_1,
        aa.street_line_2,
        [aa.city, aa.state, aa.zip].filter(Boolean).join(', '),
      ].filter(Boolean).join('\n');
      contact.addWidget(
        CardService.newKeyValue()
          .setTopLabel(aa.location || 'Address')
          .setContent(lines || '—')
          .setMultiline(true)
      );
    });
    card.addSection(contact);
  }

  // Household section
  const households = included.filter(i => i.type === 'Household');
  if (households.length) {
    const section = CardService.newCardSection().setHeader('Household');
    households.forEach(h => {
      section.addWidget(kv_(h.attributes.name, h.attributes.member_count + ' members'));
    });
    card.addSection(section);
  }

  // Active workflow cards
  if (cardsPayload && cardsPayload.data) {
    const activeCards = cardsPayload.data.filter(c => c.attributes.stage !== 'completed');
    if (activeCards.length) {
      const section = CardService.newCardSection().setHeader('Active workflow cards');
      activeCards.slice(0, 5).forEach(c => {
        const workflow = lookupRelated_(cardsPayload.included, c.relationships.workflow, 'Workflow');
        const step = lookupRelated_(cardsPayload.included, c.relationships.current_step, 'WorkflowStep');
        const assignee = lookupRelated_(cardsPayload.included, c.relationships.assignee, 'Person');
        const detail = [
          c.attributes.stage,
          step ? step.attributes.name : null,
          assignee ? 'assigned to ' + assignee.attributes.name : null,
        ].filter(Boolean).join(' • ');
        section.addWidget(kv_(workflow ? workflow.attributes.name : 'Workflow', detail));
      });
      card.addSection(section);
    }
  }

  // Recent notes
  if (notesPayload && notesPayload.data && notesPayload.data.length) {
    const section = CardService.newCardSection().setHeader('Recent notes');
    notesPayload.data.slice(0, 3).forEach(n => {
      const cat = lookupRelated_(notesPayload.included, n.relationships.note_category, 'NoteCategory');
      const author = lookupRelated_(notesPayload.included, n.relationships.created_by, 'Person');
      const label = [
        cat ? cat.attributes.name : 'Note',
        author ? author.attributes.name : null,
        formatDate_(n.attributes.created_at),
      ].filter(Boolean).join(' • ');
      section.addWidget(
        CardService.newKeyValue()
          .setTopLabel(label)
          .setContent(truncate_(stripHtml_(n.attributes.note), 220))
          .setMultiline(true)
      );
    });
    card.addSection(section);
  }

  // Add note / Add card buttons
  const params = { personId: person.id, personName: a.name || 'this person' };
  card.addSection(
    CardService.newCardSection().addWidget(
      CardService.newButtonSet()
        .addButton(
          CardService.newTextButton()
            .setText('Add note')
            .setOnClickAction(
              CardService.newAction().setFunctionName('showAddNoteForm').setParameters(params)
            )
        )
        .addButton(
          CardService.newTextButton()
            .setText('Add workflow card')
            .setOnClickAction(
              CardService.newAction().setFunctionName('showAddCardForm').setParameters(params)
            )
        )
    )
  );

  // Universal "open in PCO" action
  card.addCardAction(
    CardService.newCardAction()
      .setText('Open in Planning Center')
      .setOpenLink(
        CardService.newOpenLink().setUrl('https://people.planningcenteronline.com/people/' + person.id)
      )
  );

  return card.build();
}

function buildNotFoundCard_(email, fromHeader) {
  const name = extractNameFromHeader_(fromHeader);
  const params = {
    email: email,
    firstName: name.firstName,
    lastName: name.lastName,
  };

  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('No PCO match'))
    .addSection(
      CardService.newCardSection()
        .addWidget(CardService.newTextParagraph().setText(
          'No person in PCO People has the email <b>' + email + '</b>.'
        ))
        .addWidget(
          CardService.newButtonSet()
            .addButton(
              CardService.newTextButton()
                .setText('Add to PCO')
                .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
                .setOnClickAction(
                  CardService.newAction()
                    .setFunctionName('showAddPersonForm')
                    .setParameters(params)
                )
            )
            .addButton(
              CardService.newTextButton()
                .setText('Search PCO')
                .setOpenLink(
                  CardService.newOpenLink().setUrl(
                    'https://people.planningcenteronline.com/people?search=' + encodeURIComponent(email)
                  )
                )
            )
        )
    )
    .build();
}

function buildErrorCard_(message) {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Error'))
    .addSection(
      CardService.newCardSection().addWidget(
        CardService.newTextParagraph().setText(message)
      )
    )
    .build();
}

// ---------- Add Person flow ----------

function showAddPersonForm(e) {
  const email = e.parameters.email;
  const firstName = e.parameters.firstName || '';
  const lastName = e.parameters.lastName || '';

  // Best-effort campus fetch — if it fails or there's only one campus, hide the dropdown.
  let campuses = [];
  try {
    const campusResult = pcoGetCampuses_();
    campuses = campusResult.data || [];
  } catch (err) {
    Logger.log('Could not fetch campuses: ' + err);
  }

  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Add to PCO'));

  const section = CardService.newCardSection()
    .addWidget(
      CardService.newTextInput()
        .setFieldName('first_name')
        .setTitle('First name')
        .setValue(firstName)
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName('last_name')
        .setTitle('Last name')
        .setValue(lastName)
    )
    .addWidget(
      CardService.newSelectionInput()
        .setType(CardService.SelectionInputType.DROPDOWN)
        .setTitle('Gender')
        .setFieldName('gender')
        .addItem('Not specified', '', true)
        .addItem('Male', 'Male', false)
        .addItem('Female', 'Female', false)
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName('email')
        .setTitle('Email')
        .setValue(email)
        .setHint('Set as primary email. Clear to skip.')
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName('phone')
        .setTitle('Mobile phone (optional)')
    );

  // Campus dropdown — only useful with 2+ campuses.
  if (campuses.length >= 2) {
    const campusInput = CardService.newSelectionInput()
      .setType(CardService.SelectionInputType.DROPDOWN)
      .setTitle('Campus')
      .setFieldName('campus_id')
      .addItem('(not set)', '', true);
    campuses.forEach(c => {
      campusInput.addItem(c.attributes.name, c.id, false);
    });
    section.addWidget(campusInput);
  }

  section.addWidget(
    CardService.newTextButton()
      .setText('Create person')
      .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
      .setOnClickAction(
        CardService.newAction().setFunctionName('submitAddPerson')
      )
  );

  card.addSection(section);

  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card.build()))
    .build();
}

function submitAddPerson(e) {
  const firstName = (e.formInput.first_name || '').trim();
  const lastName = (e.formInput.last_name || '').trim();
  const email = (e.formInput.email || '').trim();
  const phone = (e.formInput.phone || '').trim();
  const gender = (e.formInput.gender || '').trim();
  const campusId = (e.formInput.campus_id || '').trim();

  if (!firstName && !lastName) {
    return notify_('Please provide at least a first or last name.');
  }

  let personId;
  try {
    const result = pcoCreatePerson_(firstName, lastName, {
      gender: gender,
      campusId: campusId,
    });
    personId = result.data.id;
  } catch (err) {
    return notify_('Could not create person: ' + err.message);
  }

  // Email and phone are best-effort — if they fail, we still created the person.
  const warnings = [];
  if (email) {
    try { pcoAddEmail_(personId, email, true); }
    catch (err) { warnings.push('email'); Logger.log('Email add failed: ' + err); }
  }
  if (phone) {
    try { pcoAddPhone_(personId, phone); }
    catch (err) { warnings.push('phone'); Logger.log('Phone add failed: ' + err); }
  }

  const message = warnings.length
    ? 'Person created, but ' + warnings.join(' and ') + ' could not be saved. Edit in PCO.'
    : 'Person created in PCO.';

  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText(message))
    .setNavigation(CardService.newNavigation().popToRoot())
    .setStateChanged(true)
    .build();
}

// ---------- Add Note flow ----------

function showAddNoteForm(e) {
  const personId = e.parameters.personId;
  const personName = e.parameters.personName;

  let categories;
  try {
    categories = pcoGetNoteCategories_();
  } catch (err) {
    return notify_('Could not load note categories: ' + err.message);
  }

  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Add note').setSubtitle(personName));
  const section = CardService.newCardSection();

  if (!categories.data || categories.data.length === 0) {
    section.addWidget(CardService.newTextParagraph().setText(
      'No note categories exist in your PCO account. Create one in PCO People first.'
    ));
  } else {
    const dropdown = CardService.newSelectionInput()
      .setType(CardService.SelectionInputType.DROPDOWN)
      .setTitle('Category')
      .setFieldName('category_id');
    categories.data.forEach((c, i) => {
      dropdown.addItem(c.attributes.name, c.id, i === 0);
    });
    section.addWidget(dropdown);

    section.addWidget(
      CardService.newTextInput()
        .setFieldName('note_text')
        .setTitle('Note')
        .setMultiline(true)
        .setHint('Plain text. Newlines are preserved.')
    );

    section.addWidget(
      CardService.newTextButton()
        .setText('Save note')
        .setOnClickAction(
          CardService.newAction()
            .setFunctionName('submitAddNote')
            .setParameters({ personId: personId })
        )
    );
  }

  card.addSection(section);

  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card.build()))
    .build();
}

function submitAddNote(e) {
  const personId = e.parameters.personId;
  const categoryId = e.formInput.category_id;
  const noteText = (e.formInput.note_text || '').trim();

  if (!categoryId) return notify_('Pick a category.');
  if (!noteText) return notify_('Note cannot be empty.');

  try {
    pcoCreateNote_(personId, categoryId, noteText);
  } catch (err) {
    return notify_('Error: ' + err.message);
  }

  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText('Note saved.'))
    .setNavigation(CardService.newNavigation().popToRoot())
    .setStateChanged(true)
    .build();
}

// ---------- Add Workflow Card flow ----------

function showAddCardForm(e) {
  const personId = e.parameters.personId;
  const personName = e.parameters.personName;

  let workflows;
  try {
    workflows = pcoGetWorkflows_();
  } catch (err) {
    return notify_('Could not load workflows: ' + err.message);
  }

  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle('Add to workflow').setSubtitle(personName));
  const section = CardService.newCardSection();

  if (!workflows.data || workflows.data.length === 0) {
    section.addWidget(CardService.newTextParagraph().setText(
      'No workflows found in your PCO account.'
    ));
  } else {
    const dropdown = CardService.newSelectionInput()
      .setType(CardService.SelectionInputType.DROPDOWN)
      .setTitle('Workflow')
      .setFieldName('workflow_id');
    workflows.data.forEach((w, i) => {
      dropdown.addItem(w.attributes.name, w.id, i === 0);
    });
    section.addWidget(dropdown);

    section.addWidget(CardService.newTextParagraph().setText(
      'You\'ll be assigned to this card. The card starts at the workflow\'s first step.'
    ));

    section.addWidget(
      CardService.newTextButton()
        .setText('Add card')
        .setOnClickAction(
          CardService.newAction()
            .setFunctionName('submitAddCard')
            .setParameters({ personId: personId })
        )
    );
  }

  card.addSection(section);

  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card.build()))
    .build();
}

function submitAddCard(e) {
  const personId = e.parameters.personId;
  const workflowId = e.formInput.workflow_id;

  if (!workflowId) return notify_('Pick a workflow.');

  try {
    const me = pcoGetMe_();
    const myId = me.data.id;
    pcoCreateWorkflowCard_(workflowId, personId, myId);
  } catch (err) {
    return notify_('Error: ' + err.message);
  }

  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText('Workflow card created.'))
    .setNavigation(CardService.newNavigation().popToRoot())
    .setStateChanged(true)
    .build();
}

// ---------- Helpers ----------

function kv_(label, content) {
  return CardService.newKeyValue().setTopLabel(label).setContent(content || '—');
}

/** Returns a transient toast-style response. */
function notify_(message) {
  return CardService.newActionResponseBuilder()
    .setNotification(CardService.newNotification().setText(message))
    .build();
}

/** JSON:API "included" lookup by relationship pointer + type. */
function lookupRelated_(included, relationship, expectedType) {
  if (!included || !relationship || !relationship.data) return null;
  const ref = relationship.data;
  if (expectedType && ref.type !== expectedType) return null;
  for (let i = 0; i < included.length; i++) {
    if (included[i].type === ref.type && included[i].id === ref.id) return included[i];
  }
  return null;
}

function sortPrimaryFirst_(items) {
  return items.slice().sort((x, y) => (y.attributes.primary ? 1 : 0) - (x.attributes.primary ? 1 : 0));
}

/**
 * Pulls "Jane Doe" out of 'Jane Doe <jane@example.com>' or '"Jane Doe" <jane@example.com>'.
 * Returns { firstName, lastName } — both empty strings if no name is present.
 */
function extractNameFromHeader_(fromHeader) {
  const empty = { firstName: '', lastName: '' };
  if (!fromHeader) return empty;

  const match = fromHeader.match(/^(.*?)\s*<[^>]+>\s*$/);
  if (!match) return empty;

  let name = match[1].trim().replace(/^["']|["']$/g, '').trim();
  if (!name) return empty;

  const parts = name.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

function stripHtml_(html) {
  return (html || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function truncate_(text, max) {
  if (!text) return '—';
  return text.length > max ? text.slice(0, max - 1) + '…' : text;
}

function formatBirthday_(iso) {
  const parts = (iso || '').split('-');
  if (parts.length !== 3) return iso;
  return parts[1] + '/' + parts[2] + '/' + parts[0];
}

function formatDate_(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso);
    return Utilities.formatDate(d, Session.getScriptTimeZone(), 'MMM d, yyyy');
  } catch (e) {
    return iso.split('T')[0];
  }
}
