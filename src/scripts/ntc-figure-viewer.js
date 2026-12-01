// Shared, delegated image viewer: keeps the reading position and supports dynamic material figures.
(() => {
  if (!document.querySelector('.ntc-figure') || document.getElementById('ntcFigureZoom')) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'ntcFigureZoom';
  dialog.className = 'ntc-image-viewer';
  dialog.setAttribute('aria-labelledby', 'ntcZoomTitle');
  dialog.innerHTML = '<header><span id="ntcZoomTitle">图像预览</span><button type="button" data-close>关闭 · Esc</button></header><p role="status" class="ntc-zoom-status"></p><div class="ntc-zoom-viewport"><img alt=""></div><footer><button type="button" data-size aria-pressed="false">原始尺寸</button><a target="_blank" rel="noopener noreferrer">打开原图 ↗</a></footer>';
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  const status = dialog.querySelector('[role=status]');
  const size = dialog.querySelector('[data-size]');
  const viewport = dialog.querySelector('.ntc-zoom-viewport');
  function fit() {
    if (!dialog.open) return;
    const native = dialog.classList.contains('is-native');
    image.style.maxHeight = native ? 'none' : `${viewport.clientHeight}px`;
    image.style.maxWidth = native ? 'none' : `${viewport.clientWidth}px`;
  }
  new ResizeObserver(fit).observe(viewport);
  let version = 0, trigger = null, previousOverflow = '';
  function candidate(target) {
    const img = target.closest('img');
    if (!img || !img.matches('.ntc-figure img,.ntc-article .article-content img,.research-figure img')) return null;
    const link = img.closest('a');
    const src = link ? link.href : img.currentSrc || img.src;
    if (!/\.(?:svg|png|webp|jpe?g)(?:[?#]|$)/i.test(src)) return null;
    return {img, link, src};
  }
  async function show(item) {
    const ticket = ++version;
    trigger = item.link || item.img;
    dialog.classList.remove('is-native');
    image.style.visibility = 'hidden';
    image.alt = item.img.alt;
    dialog.querySelector('#ntcZoomTitle').textContent = item.img.alt || '图像预览';
    dialog.querySelector('footer a').href = item.src;
    size.textContent = '原始尺寸';
    size.setAttribute('aria-pressed', 'false');
    size.disabled = true;
    status.textContent = '正在加载原图…';
    if (!dialog.open) {
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      dialog.showModal();
    }
    fit();
    image.src = item.src;
    try {
      await image.decode();
      if (ticket !== version || !dialog.open) return;
      status.textContent = `${image.naturalWidth} × ${image.naturalHeight}`;
      image.style.visibility = 'visible';
      size.disabled = false;
    } catch {
      if (ticket === version && dialog.open) status.textContent = '图片加载失败，可使用下方链接打开原图。';
    }
  }
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const item = candidate(event.target);
    if (item) { event.preventDefault(); show(item); }
  });
  document.addEventListener('keydown', event => {
    if (!['Enter', ' '].includes(event.key) || event.target.tagName !== 'IMG') return;
    const item = candidate(event.target);
    if (item) { event.preventDefault(); show(item); }
  });
  const annotate = () => document.querySelectorAll('.ntc-figure img,.ntc-article .article-content img,.research-figure img').forEach(img => {
    if (!img.closest('a') && candidate(img)) { img.tabIndex = 0; img.setAttribute('role', 'button'); img.setAttribute('aria-label', `放大查看：${img.alt || '图片'}`); }
  });
  annotate();
  new MutationObserver(annotate).observe(document.querySelector('#representationFigure') || document.querySelector('.ntc-article') || document.body, {childList:true,subtree:true});
  dialog.querySelector('[data-close]').onclick = () => dialog.close();
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    ++version;
    document.documentElement.style.overflow = previousOverflow;
    trigger?.focus({preventScroll:true});
  });
  size.onclick = () => {
    const native = dialog.classList.toggle('is-native');
    size.textContent = native ? '适应窗口' : '原始尺寸';
    size.setAttribute('aria-pressed', String(native));
    fit();
  };
})();
