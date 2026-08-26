export class LeadApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'LeadApiError';
    this.status = status;
  }
}

const clean = (value, max) => String(value ?? '').trim().slice(0, max);

export function buildLeadPayload(values) {
  return {
    schema: 'lead-request.v1',
    property_id: clean(values.property_id, 80) || 'general',
    name: clean(values.name, 120),
    email: clean(values.email, 254).toLowerCase(),
    phone: clean(values.phone, 64),
    message: clean(values.message, 4_000),
    consent: values.consent === true || values.consent === 'yes',
    website: clean(values.website, 200),
  };
}

export function validateLeadPayload(payload) {
  if (payload.website) return 'Unable to submit this request.';
  if (payload.name.length < 2) return 'Please enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(payload.email)) return 'Please enter a valid email address.';
  if (!payload.consent) return 'Please confirm that we may respond to your enquiry.';
  return null;
}

export async function submitLead(payload, options = {}) {
  const validationError = validateLeadPayload(payload);
  if (validationError) throw new LeadApiError(validationError, 400);

  const fetchImpl = options.fetchImpl || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new LeadApiError('The enquiry service is unavailable.');

  const response = await fetchImpl(options.endpoint || '/api/leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify(payload),
    signal: options.signal,
  });

  if (!response.ok) {
    let message = 'We could not send your request. Please try again shortly.';
    try {
      const result = await response.json();
      if (typeof result?.error === 'string' && response.status < 500) message = result.error;
    } catch {
      // Keep the generic, non-misleading error.
    }
    throw new LeadApiError(message, response.status);
  }

  try {
    return await response.json();
  } catch {
    return { accepted: true };
  }
}
