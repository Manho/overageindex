// On-demand cinema modal controller for OverageIndex promo videos.
// Zero initial MP4 load; idempotent pause & unload on close, cancel (including Chromium 145
// closedby="any" backdrop dismiss after Escape -> reopen), or open-attribute removal.

export function bindPromoVideoDialog({ trigger, dialog, video, hasClosedBy, ObserverCtor } = {}) {
  if (!trigger || !dialog || !video) return;

  const stopAndUnload = () => {
    if (!video.paused) {
      video.pause();
    }
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
    if (dialog.returnValue) {
      dialog.returnValue = '';
    }
  };

  trigger.addEventListener('click', () => {
    const src = trigger.dataset.videoSrc || '';
    if (!src.startsWith('/assets/video/') || !src.endsWith('.mp4')) return;
    if (video.getAttribute('src') !== src) {
      video.src = src;
    }
    video.preload = 'metadata';
    if (!dialog.open) {
      dialog.showModal();
    }
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }
  });

  dialog.addEventListener('close', stopAndUnload);

  // Some Chromium builds fire `cancel` and close <dialog closedby="any"> on backdrop dismiss
  // without firing `close` after an Escape -> reopen cycle; ensure playback always unloads.
  dialog.addEventListener('cancel', (e) => {
    if (e.defaultPrevented) return;
    queueMicrotask(() => {
      if (!dialog.open) {
        stopAndUnload();
      }
    });
  });

  const MO = ObserverCtor ?? (typeof MutationObserver !== 'undefined' ? MutationObserver : null);
  if (MO && typeof dialog.nodeType === 'number') {
    const observer = new MO(() => {
      if (!dialog.open) {
        stopAndUnload();
      }
    });
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  }

  const supportsClosedBy =
    hasClosedBy !== undefined
      ? hasClosedBy
      : typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

  if (!supportsClosedBy) {
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}
