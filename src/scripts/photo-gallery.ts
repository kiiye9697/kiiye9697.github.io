document.querySelectorAll<HTMLElement>('[data-photo-gallery]').forEach(root => {
  const entries = [...root.querySelectorAll<HTMLAnchorElement>('[data-photo-open]')];
  const dialog = root.querySelector<HTMLDialogElement>('dialog')!;
  const image = dialog.querySelector<HTMLImageElement>('.photo-dialog-image img')!;
  const loading = dialog.querySelector<HTMLElement>('[data-photo-loading]')!;
  const close = dialog.querySelector<HTMLButtonElement>('[data-photo-close]')!;
  let current: HTMLAnchorElement, opener: HTMLAnchorElement, oldOverflow = '';
  const visibleEntries = () => entries.filter(entry => !entry.closest<HTMLElement>('[data-place-category]')!.hidden);
  function show(entry: HTMLAnchorElement) {
    current = entry;
    const available = visibleEntries();
    dialog.querySelector('[data-photo-counter]')!.textContent = `${String(available.indexOf(entry) + 1).padStart(2, '0')} / ${String(available.length).padStart(2, '0')}`;
    dialog.querySelector('h2')!.textContent = entry.dataset.title!;
    dialog.querySelector('[data-photo-detail]')!.textContent = `${entry.dataset.kind} · ${entry.dataset.dimensions}`;
    const credit = entry.closest('figure')!.querySelector('.photo-credit')!;
    dialog.querySelector('[data-photo-credit]')!.replaceChildren(...[...credit.childNodes].map(node => node.cloneNode(true)));
    dialog.querySelector<HTMLAnchorElement>('[data-photo-original]')!.href = entry.href;
    loading.hidden = false;
    image.alt = entry.querySelector('img')!.alt;
    image.src = entry.href; // Request full resolution only when opened.
  }
  image.addEventListener('load', () => { loading.hidden = true; });
  image.addEventListener('error', () => { loading.hidden = false; loading.textContent = '大图加载失败，可点击「原尺寸」重试。'; });
  function step(direction: number) {
    const available = visibleEntries();
    loading.textContent = '正在加载大图…';
    show(available[(available.indexOf(current) + direction + available.length) % available.length]);
  }
  entries.forEach(entry => entry.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0 || typeof dialog.showModal !== 'function') return;
    event.preventDefault(); opener = entry;
    loading.textContent = '正在加载大图…';
    show(entry); oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; dialog.showModal(); close.focus();
  }));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { document.body.style.overflow = oldOverflow; opener?.focus({ preventScroll: true }); });
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
  dialog.querySelector('[data-photo-prev]')!.addEventListener('click', () => step(-1));
  dialog.querySelector('[data-photo-next]')!.addEventListener('click', () => step(1));
  dialog.addEventListener('keydown', event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); step(event.key === 'ArrowLeft' ? -1 : 1); } });
});
