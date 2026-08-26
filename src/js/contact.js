import { trackEvent } from './analytics.js';
import { buildLeadPayload, submitLead } from './lead-api.js';

export function initContact() {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('contact-success');
  if (!form || !success) return;

  let started = false;
  const error = document.getElementById('contact-error');
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonText = submitButton?.textContent || 'Send request';

  const select = form.querySelector('select');
  const selectField = select?.closest('.field');
  select?.addEventListener('change', () => {
    selectField.classList.toggle('is-filled', Boolean(select.value));
  });

  form.addEventListener('focusin', () => {
    if (started) return;
    started = true;
    trackEvent('viewing_request_start', {
      property_id: form.elements.property_id?.value || 'general',
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    if (error) error.hidden = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Sending…';
    }

    const data = new FormData(form);
    const payload = buildLeadPayload({
      property_id: data.get('property_id'),
      name: data.get('name'),
      email: data.get('email'),
      phone: data.get('phone'),
      message: data.get('message'),
      consent: data.get('consent'),
      website: data.get('website'),
    });

    try {
      await submitLead(payload, { endpoint: form.action || '/api/leads' });
      form.hidden = true;
      success.hidden = false;
      success.focus();
      trackEvent('viewing_request_submitted', { property_id: payload.property_id });
    } catch (requestError) {
      if (error) {
        error.textContent = requestError.message;
        error.hidden = false;
        error.focus();
      }
    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
    }
  });
}
