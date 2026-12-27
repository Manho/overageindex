// Progressive enhancement for the static <details class="lang-switcher"> menu and topic code-copy buttons.
// Preserves window.location.hash (#v=1&...) seamlessly when switching between locales,
// closes the archival dropdown on outside click or Escape key, and copies CLI/MCP snippets locally.
// Zero network requests; zero inline style mutations.

function copyTextFallback(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.className = 'sr-copy-buffer';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(ta);
  return ok;
}

export function initCodeCopy() {
  const buttons = document.querySelectorAll('.code-copy-btn');
  for (const btn of buttons) {
    if (btn.dataset.copyBound === '1') continue;
    btn.dataset.copyBound = '1';
    btn.addEventListener('click', async () => {
      const block = btn.closest('.code-block');
      const codeEl = block ? block.querySelector('pre code') : null;
      const feedback = block ? block.querySelector('.copy-feedback') : null;
      if (!codeEl) return;
      const raw = codeEl.textContent || '';
      let copied = false;
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
          await navigator.clipboard.writeText(raw);
          copied = true;
        } catch {
          copied = copyTextFallback(raw);
        }
      } else {
        copied = copyTextFallback(raw);
      }
      if (feedback) {
        feedback.textContent = copied ? '' : 'Select text to copy';
      }
      btn.textContent = copied ? 'Copied' : 'Copy';
      window.setTimeout(() => {
        btn.textContent = 'Copy';
        if (feedback) feedback.textContent = '';
      }, 2000);
    });
  }
}

export function initLangSwitcher() {
  initCodeCopy();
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

// Auto-boot on non-simulator pages (e.g. /methodology/ and topic pages) when loaded directly
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLangSwitcher);
} else {
  initLangSwitcher();
}
