import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  LeadApiError,
  buildLeadPayload,
  submitLead,
  validateLeadPayload,
} from '../src/js/lead-api.js';

const validValues = {
  property_id: 'meridian-house',
  name: 'Ada Lovelace',
  email: 'ADA@example.com',
  phone: '',
  message: 'Private viewing, please.',
  consent: 'yes',
  website: '',
};

test('lead payload is bounded and normalized', () => {
  const payload = buildLeadPayload(validValues);
  assert.equal(payload.schema, 'lead-request.v1');
  assert.equal(payload.email, 'ada@example.com');
  assert.equal(payload.property_id, 'meridian-house');
  assert.equal(payload.consent, true);
  assert.equal(validateLeadPayload(payload), null);
});

test('honeypot and missing consent are rejected before network submission', async () => {
  const spam = buildLeadPayload({ ...validValues, website: 'https://spam.invalid' });
  assert.match(validateLeadPayload(spam), /Unable to submit/);

  let called = false;
  await assert.rejects(
    () => submitLead(spam, { fetchImpl: async () => { called = true; } }),
    LeadApiError
  );
  assert.equal(called, false);

  const noConsent = buildLeadPayload({ ...validValues, consent: false });
  assert.match(validateLeadPayload(noConsent), /confirm/);
});

test('only a real 2xx response is accepted', async () => {
  const payload = buildLeadPayload(validValues);
  const accepted = await submitLead(payload, {
    fetchImpl: async () => new Response(JSON.stringify({ accepted: true }), { status: 201 }),
  });
  assert.equal(accepted.accepted, true);

  await assert.rejects(
    () =>
      submitLead(payload, {
        fetchImpl: async () =>
          new Response(JSON.stringify({ error: 'The enquiry service is not configured yet.' }), {
            status: 503,
            headers: { 'content-type': 'application/json' },
          }),
      }),
    (error) => error instanceof LeadApiError && error.status === 503
  );
});
