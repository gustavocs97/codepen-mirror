// Descobre os pens direto da estrutura do repo (API do GitHub):
// cada pasta de primeiro nível = 1 pen. Lê <pasta>/codepen.json se existir.
// Se a API do GitHub falhar (limite de 60 req/h sem login), usa o pens.json.

// Usado quando a página não está em usuario.github.io/repo (ex.: teste local)
const CONFIG = { owner: 'gustavocs97', repo: 'codepen-mirror' };

const REPO = (() => {
  const m = location.hostname.match(/^([^.]+)\.github\.io$/);
  const repo = location.pathname.split('/').filter(Boolean)[0];
  return m && repo ? { owner: m[1], repo } : CONFIG;
})();

const repoBase = `https://github.com/${REPO.owner}/${REPO.repo}/tree/HEAD/`;
const rawBase = `https://raw.githubusercontent.com/${REPO.owner}/${REPO.repo}/HEAD/`;
const onPages = /\.github\.io$/.test(location.hostname);
// No Pages lê os arquivos pelo próprio site; fora dele, pelo raw do GitHub
const fileUrl = (path) => (onPages ? new URL(path, location.href).href : rawBase + path);

const BINARY = /\.(png|jpe?g|gif|webp|avif|svg|ico|bmp|mp3|wav|ogg|mp4|webm|mov|woff2?|ttf|otf|eot|zip|pdf|glb|gltf|bin)$/i;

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

/* ---------- Descoberta dos pens ---------- */

// Lista todos os arquivos do repo numa única chamada (cache de 5 min na sessão)
async function listRepoFiles() {
  const key = `tree:${REPO.owner}/${REPO.repo}`;
  try {
    const c = JSON.parse(sessionStorage.getItem(key));
    if (c && Date.now() - c.t < 5 * 60 * 1000) return c.paths;
  } catch { /* sem cache */ }

  const r = await fetch(
    `https://api.github.com/repos/${REPO.owner}/${REPO.repo}/git/trees/HEAD?recursive=1`,
    { headers: { Accept: 'application/vnd.github+json' } }
  );
  if (!r.ok) throw new Error(`GitHub API: ${r.status}`);
  const data = await r.json();
  const paths = (data.tree || []).filter(t => t.type === 'blob').map(t => t.path);

  try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), paths })); } catch { /* ok */ }
  return paths;
}

// Agrupa por pasta de primeiro nível; ignora arquivos da raiz e pastas ocultas
function groupByFolder(paths) {
  const map = new Map();
  for (const p of paths) {
    const i = p.indexOf('/');
    if (i < 0) continue;
    const folder = p.slice(0, i);
    if (folder.startsWith('.') || folder.startsWith('_')) continue;
    if (!map.has(folder)) map.set(folder, []);
    map.get(folder).push(p.slice(i + 1));
  }
  return map;
}

// Plano B: pastas listadas no pens.json (lista antiga ou mapa novo)
async function foldersFromPensJson() {
  const map = new Map();
  try {
    const data = await fetchJson(fileUrl('pens.json'));
    const entries = Array.isArray(data) ? data.map(id => [id, { folder: id }]) : Object.entries(data);
    for (const [id, p] of entries) map.set((p && p.folder) || id, null);
  } catch { /* nada */ }
  return map;
}

function isUuid(s) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(s);
}

async function buildPen(folder, files) {
  let meta = {};
  if (!files || files.includes('codepen.json')) {
    try { meta = await fetchJson(fileUrl(`${folder}/codepen.json`)); } catch { /* sem metadados */ }
  }
  const allFiles = files || (Array.isArray(meta.files) ? meta.files : ['index.html', 'style.css', 'script.js']);

  // Ordem: screenshot.png do repo -> URL do CodePen salva no codepen.json -> URL montada pelo ID
  const screenshots = [
    (!files || files.includes('screenshot.png')) ? fileUrl(`${folder}/screenshot.png`) : '',
    meta.screenshot || '',
    !isUuid(folder) ? `https://codepen.io/${REPO.owner}/pen/${folder}/image/large.png` : ''
  ].filter(Boolean);

  return {
    folder,
    title: meta.title || folder,
    description: meta.description || '',
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    created_at: meta.created_at || null,
    updated_at: meta.updated_at || null,
    url: meta.url || (!isUuid(folder) ? `https://codepen.io/${REPO.owner}/pen/${folder}` : ''),
    screenshots,
    editor: meta.editor || (isUuid(folder) ? 'V2' : ''),
    files: allFiles
  };
}

async function load() {
  let folders;
  try {
    folders = groupByFolder(await listRepoFiles());
  } catch (err) {
    console.warn('Falha na API do GitHub, usando pens.json:', err);
    folders = await foldersFromPensJson();
  }

  if (!folders.size) {
    el.status.textContent = 'Nenhum pen encontrado no repositório.';
    return;
  }

  state.pens = await Promise.all([...folders].map(([folder, files]) => buildPen(folder, files)));

  fillTags();
  render();
  openFromHash();
}

/* ---------- Lista ---------- */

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
  const list = state.pens.filter(p => {
    if (state.tag && !p.tags.includes(state.tag)) return false;
    if (!q) return true;
    return [p.title, p.description, p.folder, ...p.tags].join(' ').toLowerCase().includes(q);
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
  // tenta cada fonte em ordem; se todas falharem, mostra a inicial do título
  const sources = [...p.screenshots];
  const next = () => {
    const src = sources.shift();
    if (src) img.src = src;
    else thumb.classList.add('no-img');
  };
  img.alt = p.title;
  img.addEventListener('error', next);
  next();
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

  node.querySelector('.link-code').href = repoBase + p.folder;

  const linkPen = node.querySelector('.link-pen');
  if (p.url) linkPen.href = p.url;
  else linkPen.remove();

  return node;
}

/* ---------- Modal: preview + código ---------- */

function codeFiles(p) {
  return p.files.filter(f => !f.startsWith('.') && !f.includes('/.') && f !== 'codepen.json' && !BINARY.test(f));
}

async function buildPreview(p) {
  const base = fileUrl(`${p.folder}/`);
  const html = await fetchText(base + 'index.html');

  // Pen 2.0 com documento completo: abre o index.html direto (só funciona servido pelo Pages)
  if (onPages && /<!doctype|<html[\s>]/i.test(html)) {
    el.preview.removeAttribute('srcdoc');
    el.preview.src = base + 'index.html';
    return;
  }

  // Pen Classic (ou fora do Pages): monta o documento com CSS e JS embutidos
  const [css, js] = await Promise.all([fetchText(base + 'style.css'), fetchText(base + 'script.js')]);
  const safeJs = js.replace(/<\/script/gi, '<\\/script');
  el.preview.removeAttribute('src');

  if (/<!doctype|<html[\s>]/i.test(html)) {
    el.preview.srcdoc = html.replace(/<head([^>]*)>/i, `<head$1><base href="${base}">`);
  } else {
    el.preview.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><base href="${base}"><style>${css}</style></head><body>${html}<script>${safeJs}<\/script></body></html>`;
  }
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
  codeEl.textContent = (await fetchText(fileUrl(`${p.folder}/${file}`))) || '(vazio)';
}

function openPen(p, { updateHash = true } = {}) {
  el.modalTitle.textContent = p.title;

  el.modalLinks.replaceChildren();
  if (p.url) el.modalLinks.append(link('Abrir no CodePen ↗', p.url));
  el.modalLinks.append(link('Código no GitHub ↗', repoBase + p.folder));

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
