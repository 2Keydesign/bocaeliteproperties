const KEY = 'vesper:saved';

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function write(ids) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage blocked (private mode) — saving just won't persist */
  }
}

export function isSaved(id) {
  return read().includes(id);
}

export function toggleSaved(id) {
  const ids = read();
  const i = ids.indexOf(id);
  if (i === -1) ids.push(id);
  else ids.splice(i, 1);
  write(ids);
  document.dispatchEvent(new CustomEvent('vesper:saved-changed', { detail: { ids } }));
  return ids.includes(id);
}

export function savedIds() {
  return read();
}

/** Wires every [data-save-btn] on the page and keeps them in sync. */
export function initSaveButtons() {
  const sync = () => {
    document.querySelectorAll('[data-save-btn]').forEach((btn) => {
      const on = isSaved(btn.dataset.saveBtn);
      btn.classList.toggle('is-saved', on);
      btn.setAttribute('aria-pressed', String(on));
      const label = btn.querySelector('[data-save-label]');
      if (label) label.textContent = on ? 'Saved' : 'Save';
    });
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-save-btn]');
    if (!btn) return;
    e.preventDefault();
    toggleSaved(btn.dataset.saveBtn);
  });

  document.addEventListener('vesper:saved-changed', sync);
  sync();
}
