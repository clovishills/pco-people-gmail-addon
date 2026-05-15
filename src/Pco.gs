/**
 * Thin wrapper around the Planning Center People API v2.
 * All requests use the current user's OAuth access token.
 */

const PCO_API_BASE = 'https://api.planningcenteronline.com';

function pcoRequest_(method, endpoint, payload) {
  const service = getPcoService_();
  const options = {
    method: method,
    headers: {
      Authorization: 'Bearer ' + service.getAccessToken(),
      'Content-Type': 'application/json',
    },
    muteHttpExceptions: true,
  };
  if (payload) options.payload = JSON.stringify(payload);

  const response = UrlFetchApp.fetch(PCO_API_BASE + endpoint, options);
  const code = response.getResponseCode();
  const body = response.getContentText();

  if (code === 401) {
    // Token revoked or expired beyond refresh — force reconnect.
    service.reset();
    throw new Error('PCO authorization expired. Open the add-on and reconnect.');
  }
  if (code === 429) {
    throw new Error('Hit PCO rate limit. Try again in a moment.');
  }
  if (code < 200 || code >= 300) {
    throw new Error('PCO API ' + code + ': ' + body.slice(0, 250));
  }
  return body ? JSON.parse(body) : {};
}

function pcoGet_(endpoint) { return pcoRequest_('get', endpoint); }
function pcoPost_(endpoint, payload) { return pcoRequest_('post', endpoint, payload); }

// ---------- Lookups ----------

/** Returns the person's ID if found by email, or null. */
function pcoLookupPersonByEmail_(email) {
  const data = pcoGet_('/people/v2/emails?where[address]=' + encodeURIComponent(email));
  if (!data.data || data.data.length === 0) return null;
  return data.data[0].relationships.person.data.id;
}

/** Returns the full person record with related contact info included. */
function pcoGetPerson_(personId) {
  const includes = ['phone_numbers', 'addresses', 'emails', 'households'].join(',');
  return pcoGet_('/people/v2/people/' + personId + '?include=' + includes);
}

/** Returns the most recent notes for a person, with category and author included. */
function pcoGetNotes_(personId, limit) {
  return pcoGet_(
    '/people/v2/people/' + personId + '/notes' +
    '?include=note_category,created_by' +
    '&order=-created_at' +
    '&per_page=' + (limit || 5)
  );
}

/** Returns active (non-completed) workflow cards for a person. */
function pcoGetActiveCards_(personId) {
  return pcoGet_(
    '/people/v2/people/' + personId + '/workflow_cards' +
    '?include=workflow,current_step,assignee' +
    '&per_page=25'
  );
}

function pcoGetNoteCategories_() {
  return pcoGet_('/people/v2/note_categories?per_page=100');
}

function pcoGetWorkflows_() {
  return pcoGet_('/people/v2/workflows?per_page=100');
}

/** Returns the org's campuses. Cached per user for 1h since they change rarely. */
function pcoGetCampuses_() {
  const cache = CacheService.getUserCache();
  const cached = cache.get('pco_campuses');
  if (cached) return JSON.parse(cached);

  const result = pcoGet_('/people/v2/campuses?per_page=100');
  cache.put('pco_campuses', JSON.stringify(result), 3600);
  return result;
}

/** The currently authenticated PCO user. Cached for 1h per user. */
function pcoGetMe_() {
  const cache = CacheService.getUserCache();
  const cached = cache.get('pco_me');
  if (cached) return JSON.parse(cached);

  const result = pcoGet_('/people/v2/me');
  cache.put('pco_me', JSON.stringify(result), 3600);
  return result;
}

// ---------- Mutations ----------

function pcoCreateNote_(personId, noteCategoryId, noteText) {
  const payload = {
    data: {
      type: 'Note',
      attributes: {
        note: noteText,
      },
      relationships: {
        person: { data: { type: 'Person', id: String(personId) } },
        note_category: { data: { type: 'NoteCategory', id: String(noteCategoryId) } },
      },
    },
  };
  return pcoPost_('/people/v2/notes', payload);
}

function pcoCreateWorkflowCard_(workflowId, personId, assigneeId) {
  const payload = {
    data: {
      type: 'Card',
      attributes: {
        person_id: parseInt(personId, 10),
        assignee_id: parseInt(assigneeId, 10),
      },
    },
  };
  return pcoPost_('/people/v2/workflows/' + workflowId + '/cards', payload);
}

/**
 * Creates a new Person record. At least one of first_name / last_name should be set.
 *
 * opts may include:
 *   - gender: "Male" | "Female" | other string accepted by your PCO config
 *   - campusId: PCO Campus id; sent as the primary_campus relationship
 */
function pcoCreatePerson_(firstName, lastName, opts) {
  opts = opts || {};
  const attributes = {};
  if (firstName) attributes.first_name = firstName;
  if (lastName) attributes.last_name = lastName;
  if (opts.gender) attributes.gender = opts.gender;

  const payload = {
    data: {
      type: 'Person',
      attributes: attributes,
    },
  };

  if (opts.campusId) {
    payload.data.relationships = {
      primary_campus: {
        data: { type: 'Campus', id: String(opts.campusId) },
      },
    };
  }

  return pcoPost_('/people/v2/people', payload);
}

/** Adds an email to an existing person. */
function pcoAddEmail_(personId, email, primary) {
  const payload = {
    data: {
      type: 'Email',
      attributes: {
        address: email,
        location: 'Home',
        primary: !!primary,
      },
    },
  };
  return pcoPost_('/people/v2/people/' + personId + '/emails', payload);
}

/** Adds a mobile phone number to an existing person. */
function pcoAddPhone_(personId, phoneNumber) {
  const payload = {
    data: {
      type: 'PhoneNumber',
      attributes: {
        number: phoneNumber,
        location: 'Mobile',
      },
    },
  };
  return pcoPost_('/people/v2/people/' + personId + '/phone_numbers', payload);
}
