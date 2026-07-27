/** Small shared page-chrome behaviours used on every page. */
export function initChrome() {
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}
