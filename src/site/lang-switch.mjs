// Progressive enhancement for the static <details class="lang-switcher"> menu.
// Preserves window.location.hash (#v=1&...) seamlessly when switching between locales,
// and closes the archival dropdown on outside click or Escape key. Zero network requests.

export function initLangSwitcher() {
  const switcher = document.querySelector('.lang-switcher');
  if (!switcher || switcher.dataset.langBound === '1') return;
  switcher.dataset.langBound = '1';

  const links = switcher.querySelectorAll('a.lang-link');

  const syncHashes = () => {
    const hash = window.location.hash || '';
    for (const link of links) {
      const base = link.getAttribute('data-base-href') || link.getAttribute('href').split('#')[0];
      link.setAttribute('data-base-href', base);
      link.setAttribute('href', hash ? `${base}${hash}` : base);
    }
  };

  syncHashes();
  window.addEventListener('hashchange', syncHashes);
  switcher.addEventListener('toggle', () => {
    if (switcher.open) syncHashes();
  });

  for (const link of links) {
    link.addEventListener('click', (e) => {
      syncHashes();
      // If user clicked the current locale, just close menu
      if (link.getAttribute('aria-current') === 'true') {
        e.preventDefault();
        switcher.removeAttribute('open');
      }
    });
  }

  document.addEventListener('click', (e) => {
    if (switcher.open && !switcher.contains(e.target)) {
      switcher.removeAttribute('open');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && switcher.open) {
      switcher.removeAttribute('open');
      switcher.querySelector('summary')?.focus();
    }
  });
}

// Auto-boot on non-simulator pages (e.g. /methodology/) when loaded directly
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLangSwitcher);
} else {
  initLangSwitcher();
}
