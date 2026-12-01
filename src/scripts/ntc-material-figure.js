// Commit the selected material's complete figure together, without relabelling stale images.
(() => {
  const root = document.getElementById('representationFigure');
  const dataset = document.getElementById('ntcMaterialFigures');
  if (!root || !dataset) return;
  const figures = JSON.parse(dataset.textContent);
  const status = document.createElement('p');
  status.className = 'ntc-representation-status';
  status.setAttribute('role', 'status');
  root.before(status);
  let revision = 0;
  async function show(name) {
    if (!figures[name]) return;
    const current = ++revision;
    status.replaceChildren();
    root.removeAttribute('aria-busy');
    const template = document.createElement('template');
    template.innerHTML = figures[name];
    const rect = root.getBoundingClientRect();
    if (rect.top >= innerHeight || rect.bottom <= 0) {
      root.replaceChildren(template.content);
      return;
    }
    root.setAttribute('aria-busy', 'true');
    status.textContent = `正在加载 ${name} 的贴图与特征…`;
    try {
      const images = [...template.content.querySelectorAll('img')];
      images.forEach(img => { img.loading = 'eager'; });
      // Template contents belong to an inert document. Decode active-document
      // probes instead, then commit the cached images as one figure.
      await Promise.all(images.map(img => {
        const probe = new Image();
        probe.decoding = 'async';
        probe.src = new URL(img.getAttribute('src'), document.baseURI).href;
        return probe.decode();
      }));
      if (current !== revision) return;
      root.replaceChildren(template.content);
      status.replaceChildren();
    } catch {
      if (current !== revision) return;
      status.textContent = `${name} 加载失败；当前保留上一组配对图片。 `;
      const retry = document.createElement('button');
      retry.type = 'button'; retry.textContent = '重试';
      retry.onclick = () => show(name);
      status.append(retry);
    } finally {
      if (current === revision) root.removeAttribute('aria-busy');
    }
  }
  window.addEventListener('ntc-material-change', event => show(event.detail.name));
})();
