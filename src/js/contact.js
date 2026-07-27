export function initContact() {
  const form = document.getElementById('contact-form');
  const success = document.getElementById('contact-success');
  if (!form || !success) return;

  const select = form.querySelector('select');
  const selectField = select?.closest('.field');
  select?.addEventListener('change', () => {
    selectField.classList.toggle('is-filled', Boolean(select.value));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    form.hidden = true;
    success.hidden = false;
  });
}
