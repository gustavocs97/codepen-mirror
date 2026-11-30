// Lê pens.json + <pasta>/codepen.json gerados pelo workflow do n8n
// e monta a galeria. Tudo com caminhos relativos, funciona no GitHub Pages.

const state = { pens: [], q: '', tag: '', sort: 'updated' };

const el = {
  grid: document.getElementById('grid'),
  status: document.getElementById('status'),
  search: document.getElementById('search'),
  tag: document.getElementById('tag'),
  sort: document.getElementById('sort'),
  tpl: document.getElementById('card-tpl'),
  modal: document.getElementById('modal'),
  modalTitle: document.getElementById('modal-title'),
  modalLinks: document.getElementById('modal-links'),
  modalClose: document.getElementById('modal-close'),
  tabs: document.getElementById('tabs'),
  preview: document.getElementById('preview'),
  code: document.getElementById('code')
};

// Link para a pasta no GitHub (quando servido em usuario.github.io/repo)
const repoBase = (() => {
  const m = location.hostname.match(/^([^.]+)\.github\.io$/);
  if (!m) return null;
  const repo = location.pathname.split('/').filter(Boolean)[0];
  return repo ? `https://github.com/${m[1]}/${repo}/tree/main/` : null;
})();

const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' });
};

async function fetchJson(url) {
  const r = await fetch(url, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  return r.json();
}

async function fetchText(url) {
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    return r.ok ? await r.text() : '';
  } catch {
    return '';
  }
}

async function load() {
  try {
    const map = await fetchJson('pens.json');
    const entries = Array.isArray(map)
      ? map.map(id => [id, { folder: id }]) // formato antigo
      : Object.entries(map);

    state.pens = await Promise.all(entries.map(async ([id, p]) => {
      const folder = p.folder || id;
      let meta = {};
      try { meta = await fetchJson(`${folder}/codepen.json`); } catch { /* sem metadados */ }
      return {
        id,
        folder,
        title: meta.title || p.title || folder,
        description: meta.description || '',
        tags: Array.isArray(meta.tags) ? meta.tags : [],
        created_at: meta.created_at || null,
        updated_at: meta.updated_at || p.updated_at || null,
        url: meta.url || p.url || '',
        screenshot: meta.screenshot || '',
        editor: meta.editor || p.editor || '',
        files: Array.isArray(meta.files) ? meta.files : []
      };
    }));

    fillTags();
    render();
    openFromHash();
  } catch (err) {
    el.status.textContent = 'Não foi possível carregar pens.json.';
    console.error(err);
  }
}

function fillTags() {
  const tags = [...new Set(state.pens.flatMap(p => p.tags))].sort((a, b) => a.localeCompare(b));
  for (const t of tags) {
    const opt = document.createElement('option');
    opt.value = t;
    opt.textContent = t;
    el.tag.append(opt);
  }
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = state.pens.filter(p => {
    if (state.tag && !p.tags.includes(state.tag)) return false;
    if (!q) return true;
    return [p.title, p.description, ...p.tags].join(' ').toLowerCase().includes(q);
  });

  const by = {
    updated: (a, b) => (b.updated_at || '').localeCompare(a.updated_at || ''),
    created: (a, b) => (b.created_at || '').localeCompare(a.created_at || ''),
    title: (a, b) => a.title.localeCompare(b.title)
  };
  return list.sort(by[state.sort] || by.updated);
}

function render() {
  const list = filtered();
  el.grid.replaceChildren(...list.map(card));
  el.status.textContent = list.length
    ? `${list.length} de ${state.pens.length} pens`
    : 'Nenhum pen encontrado.';
}

function card(p) {
  const node = el.tpl.content.firstElementChild.cloneNode(true);
  const thumb = node.querySelector('.thumb');
  const img = thumb.querySelector('img');

  thumb.querySelector('.thumb-fallback').textContent = (p.title[0] || '?').toUpperCase();
  thumb.querySelector('.badge').textContent = p.editor === 'V2' ? '2.0' : '';
  thumb.setAttribute('aria-label', `Abrir ${p.title}`);
  if (p.screenshot) {
    img.src = p.screenshot;
    img.alt = p.title;
    img.addEventListener('error', () => thumb.classList.add('no-img'), { once: true });
  } else {
    thumb.classList.add('no-img');
  }
  thumb.addEventListener('click', () => openPen(p));

  node.querySelector('.card-title').textContent = p.title;
  node.querySelector('.card-desc').textContent = p.description;

  const ul = node.querySelector('.tags');
  for (const t of p.tags) {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t;
    b.addEventListener('click', () => { state.tag = t; el.tag.value = t; render(); });
    li.append(b);
    ul.append(li);
  }

  const time = node.querySelector('time');
  time.textContent = fmtDate(p.updated_at);
  if (p.updated_at) time.dateTime = p.updated_at;

  const linkCode = node.querySelector('.link-code');
  if (repoBase) linkCode.href = repoBase + p.folder;
  else linkCode.href = `${p.folder}/`;

  const linkPen = node.querySelector('.link-pen');
  if (p.url) linkPen.href = p.url;
  else linkPen.remove();

  return node;
}

/* ---------- Modal: preview + código ---------- */

function codeFiles(p) {
  return p.files.filter(f => !f.startsWith('.') && f !== 'codepen.json');
}

async function buildPreview(p) {
  const base = new URL(`${p.folder}/`, location.href).href;
  const html = await fetchText(base + 'index.html');

  // Pen 2.0 com documento completo: abre o index.html direto
  if (/<!doctype|<html[\s>]/i.test(html)) {
    el.preview.removeAttribute('srcdoc');
    el.preview.src = base + 'index.html';
    return;
  }

  // Pen Classic: o index.html é só o corpo, então monta o documento
  const [css, js] = await Promise.all([fetchText(base + 'style.css'), fetchText(base + 'script.js')]);
  const safeJs = js.replace(/<\/script/gi, '<\\/script');
  el.preview.removeAttribute('src');
  el.preview.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><base href="${base}"><style>${css}</style></head><body>${html}<script>${safeJs}<\/script></body></html>`;
}

function selectTab(btn) {
  for (const b of el.tabs.children) b.setAttribute('aria-selected', String(b === btn));
}

function showPreview(btn) {
  selectTab(btn);
  el.code.hidden = true;
  el.preview.hidden = false;
}

async function showCode(p, file, btn) {
  selectTab(btn);
  el.preview.hidden = true;
  el.code.hidden = false;
  const codeEl = el.code.querySelector('code');
  codeEl.textContent = 'Carregando…';
  codeEl.textContent = (await fetchText(`${p.folder}/${file}`)) || '(vazio)';
}

function openPen(p, { updateHash = true } = {}) {
  el.modalTitle.textContent = p.title;

  el.modalLinks.replaceChildren();
  if (p.url) el.modalLinks.append(link('Abrir no CodePen ↗', p.url));
  el.modalLinks.append(link('Código no GitHub ↗', repoBase ? repoBase + p.folder : `${p.folder}/`));

  el.tabs.replaceChildren();
  const previewBtn = tab('Resultado', () => showPreview(previewBtn));
  for (const f of codeFiles(p)) {
    const b = tab(f, () => showCode(p, f, b));
  }

  showPreview(previewBtn);
  buildPreview(p);

  if (!el.modal.open) el.modal.showModal();
  if (updateHash) history.replaceState(null, '', `#/${encodeURIComponent(p.folder)}`);
}

function tab(label, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('role', 'tab');
  b.textContent = label;
  b.addEventListener('click', onClick);
  el.tabs.append(b);
  return b;
}

function link(text, href) {
  const a = document.createElement('a');
  a.textContent = text;
  a.href = href;
  a.target = '_blank';
  a.rel = 'noopener';
  return a;
}

function closeModal() {
  if (el.modal.open) el.modal.close();
}

el.modal.addEventListener('close', () => {
  el.preview.removeAttribute('src');
  el.preview.removeAttribute('srcdoc');
  history.replaceState(null, '', location.pathname + location.search);
});

el.modalClose.addEventListener('click', closeModal);
el.modal.addEventListener('click', (e) => { if (e.target === el.modal) closeModal(); });

function openFromHash() {
  const folder = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  if (!folder) return;
  const p = state.pens.find(x => x.folder === folder);
  if (p) openPen(p, { updateHash: false });
}

window.addEventListener('hashchange', openFromHash);

/* ---------- Controles ---------- */

el.search.addEventListener('input', (e) => { state.q = e.target.value; render(); });
el.tag.addEventListener('change', (e) => { state.tag = e.target.value; render(); });
el.sort.addEventListener('change', (e) => { state.sort = e.target.value; render(); });

load();
