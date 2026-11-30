/* ═══════════════════════════════════════════════════════════════════════════
   JSON PRUNER + CSV FLATTENER
   ═══════════════════════════════════════════════════════════════════════════ */

/* ─── STATE ─────────────────────────────────────────────────────────────── */
const S = {
  raw: null,          // dados originais parseados
  selectedKeys: {},   // { "dotted.path": true/false }
  expandedPaths: new Set(), // fix to not close
  previewTab: "formatted",
  flatOptions: {
    sep: ".",
    customSep: "",
    arrMode: "index",
    arrJoinSep: "|",
    nullMode: "empty",
    delim: ",",
    enc: "utf8",
  },
  flatResult: null,   // { headers:[], rows:[[]] }
  flatCols: {},       // { col: true/false }
};

/* ─── HELPERS ────────────────────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const fmtBytes = b => b < 1024 ? b + " B" : b < 1048576 ? (b/1024).toFixed(1) + " KB" : (b/1048576).toFixed(2) + " MB";

/* ─── UPLOAD / PARSE ─────────────────────────────────────────────────────── */
function initUpload() {
  const box = $("drop-box");

  box.addEventListener("dragover",  e => { e.preventDefault(); box.classList.add("drag"); });
  box.addEventListener("dragleave", () => box.classList.remove("drag"));
  box.addEventListener("drop", e => {
    e.preventDefault(); box.classList.remove("drag");
    const f = e.dataTransfer.files[0];
    if (f) readFile(f);
  });

  $("drop-choose-btn").onclick = e => { e.stopPropagation(); $("file-input").click(); };
  $("file-input").onchange = e => { if (e.target.files[0]) readFile(e.target.files[0]); };
  $("paste-btn").onclick = () => processText($("paste-area").value.trim());

  // whole box click = open file
  box.onclick = e => {
    if (e.target === box || e.target.classList.contains("drop-glyph") || e.target.classList.contains("drop-title") || e.target.classList.contains("drop-sub"))
      $("file-input").click();
  };
}

function readFile(file) {
  const r = new FileReader();
  r.onload = e => processText(e.target.result);
  r.readAsText(file, "utf-8");
}

function processText(text) {
  $("drop-error").textContent = "";
  if (!text) return;
  try {
    const parsed = JSON.parse(text);
    S.raw = parsed;
    // build selected keys from schema (all checked by default)
    S.selectedKeys = {};
    S.expandedPaths = new Set(); // ← ADICIONE ESTA LINHA AQUI TAMBÉM    
    buildSchema(parsed, "").forEach(path => { S.selectedKeys[path] = true; });
    launchApp();
  } catch (e) {
    $("drop-error").textContent = "JSON inválido: " + e.message;
  }
}

/* ─── SCHEMA EXTRACTION ──────────────────────────────────────────────────── */
// Returns array of all dotted leaf + branch paths found in the data
function buildSchema(data, prefix) {
  const paths = new Set();
  const sample = Array.isArray(data) ? data.slice(0, 50) : [data];

  function walk(node, path) {
    if (node === null || typeof node !== "object") {
      paths.add(path);
      return;
    }
    if (Array.isArray(node)) {
      paths.add(path); // array node itself
      node.slice(0, 20).forEach(item => walk(item, path + "[]"));
    } else {
      Object.keys(node).forEach(k => {
        const p = path ? path + "." + k : k;
        paths.add(p);
        walk(node[k], p);
      });
    }
  }

  sample.forEach(item => walk(item, prefix));
  return [...paths].filter(p => p !== "");
}

// Get top-level keys of the schema (for the tree, 1 level)
function getSchemaTree(data) {
  const sample = Array.isArray(data) ? data.slice(0, 100) : [data];
  const tree = new Map(); // key -> { type, children: Map }

  function walk(node, map) {
    if (!node || typeof node !== "object") return;
    const items = Array.isArray(node) ? node.slice(0, 20) : [node];
    items.forEach(item => {
      if (!item || typeof item !== "object" || Array.isArray(item)) return;
      Object.keys(item).forEach(k => {
        if (!map.has(k)) map.set(k, { type: inferType(item[k]), children: new Map(), count: 0 });
        map.get(k).count++;
        if (item[k] && typeof item[k] === "object" && !Array.isArray(item[k]))
          walk(item[k], map.get(k).children);
        else if (Array.isArray(item[k]))
          item[k].slice(0, 10).forEach(sub => { if (sub && typeof sub === "object") walk(sub, map.get(k).children); });
      });
    });
  }
  walk(Array.isArray(data) ? { _root: data } : data, tree);
  // if root is array of objects, walk those objects
  if (Array.isArray(data)) {
    tree.clear();
    data.slice(0, 100).forEach(item => {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        Object.keys(item).forEach(k => {
          if (!tree.has(k)) tree.set(k, { type: inferType(item[k]), children: new Map(), count: 0 });
          tree.get(k).count++;
          if (item[k] && typeof item[k] === "object" && !Array.isArray(item[k]))
            walk(item[k], tree.get(k).children);
        });
      }
    });
  }
  return tree;
}

function inferType(v) {
  if (v === null) return "null";
  if (Array.isArray(v)) return "array";
  return typeof v;
}

function typeColor(t) {
  return { string:"t-string", number:"t-number", boolean:"t-boolean", null:"t-null", object:"t-object", array:"t-array" }[t] || "";
}

/* ─── LAUNCH APP ─────────────────────────────────────────────────────────── */
function launchApp() {
  $("drop-overlay").style.display = "none";
  $("app").style.display = "";
  updateHeaderMeta();
  buildKeyTree();
  renderPrunerPreview();
  renderOutputStats();
  buildFlatColList();

  // nav tabs
  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".nav-tab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-content").forEach(tc => tc.classList.remove("active"));
      $("tab-" + btn.dataset.tab).classList.add("active");
    };
  });

  // reload
  $("reload-btn").onclick = () => {
    S.raw = null; S.selectedKeys = {}; S.flatResult = null;
    $("file-input").value = ""; $("paste-area").value = ""; $("drop-error").textContent = "";
    $("drop-overlay").style.display = ""; $("app").style.display = "none";
    $("drop-overlay").querySelector(".drop-box").classList.remove("drag");
  };

  // export / copy pruner
  $("export-json-btn").onclick = exportPrunedJSON;
  $("copy-json-btn").onclick = copyPrunedJSON;

  // flattener buttons
  $("run-flatten-btn").onclick = runFlatten;
  $("export-csv-btn").onclick = exportCSV;
  $("copy-csv-btn").onclick = copyCSV;

  // preview tabs
  document.querySelectorAll(".ptab").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".ptab").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      S.previewTab = btn.dataset.ptab;
      renderPrunerPreview();
    };
  });

  // flatten options: sep
  document.querySelectorAll("[data-sep]").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll("[data-sep]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      if (btn.dataset.sep === "custom") {
        $("custom-sep-input").style.display = "";
        S.flatOptions.sep = "custom";
      } else {
        $("custom-sep-input").style.display = "none";
        S.flatOptions.sep = btn.dataset.sep;
      }
    };
  });
  $("custom-sep-input").oninput = e => { S.flatOptions.customSep = e.target.value; };

  // flatten options: delim
  document.querySelectorAll("[data-delim]").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll("[data-delim]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      S.flatOptions.delim = btn.dataset.delim;
    };
  });

  // flatten options: enc
  document.querySelectorAll("[data-enc]").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll("[data-enc]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      S.flatOptions.enc = btn.dataset.enc;
    };
  });

  // flatten options: radio
  document.querySelectorAll("[name='arr-mode']").forEach(r => {
    r.onchange = () => { S.flatOptions.arrMode = r.value; };
  });
  document.querySelectorAll("[name='null-mode']").forEach(r => {
    r.onchange = () => { S.flatOptions.nullMode = r.value; };
  });
  $("arr-join-sep").oninput = e => { S.flatOptions.arrJoinSep = e.target.value || "|"; };

  // key search
  $("key-search").oninput = e => filterKeyTree(e.target.value);

  // select all / none / invert
  $("select-all").onclick = () => { Object.keys(S.selectedKeys).forEach(k => S.selectedKeys[k] = true); buildKeyTree(); renderPrunerPreview(); renderOutputStats(); };
  $("select-none").onclick = () => { Object.keys(S.selectedKeys).forEach(k => S.selectedKeys[k] = false); buildKeyTree(); renderPrunerPreview(); renderOutputStats(); };
  $("invert-sel").onclick = () => { Object.keys(S.selectedKeys).forEach(k => S.selectedKeys[k] = !S.selectedKeys[k]); buildKeyTree(); renderPrunerPreview(); renderOutputStats(); };

  // flat col search
  $("flat-col-search").oninput = e => filterFlatCols(e.target.value);
}

/* ─── HEADER META ────────────────────────────────────────────────────────── */
function updateHeaderMeta() {
  const isArr = Array.isArray(S.raw);
  const items = isArr ? S.raw.length : 1;
  const keys = Object.keys(S.selectedKeys).length;
  $("header-meta").textContent = `${isArr ? items.toLocaleString() + " registros" : "objeto"} · ${keys} chaves`;
}

/* ─── KEY TREE ───────────────────────────────────────────────────────────── */
function buildKeyTree() {
  const tree = getSchemaTree(S.raw);
  const container = $("key-tree");
  container.innerHTML = "";
  renderTreeLevel(tree, container, "");
}

function renderTreeLevel(treeMap, container, parentPath) {
  treeMap.forEach((info, key) => {
    const path = parentPath ? parentPath + "." + key : key;
    const hasChildren = info.children.size > 0;

    const node = el("div", "key-node");
    const row = el("div", "key-row");

    // determina o estado do checkbox
    const state = getCheckState(path, info);
    if (state === "checked") row.classList.add("checked");
    else if (state === "partial") row.classList.add("partial");

    const cb = el("div", "key-cb"); row.appendChild(cb);

    // Verifica se este nó estava aberto antes do rebuild
    const isExpanded = S.expandedPaths.has(path);
    const arrow = el("span", "key-arrow" + (isExpanded ? " open" : ""), hasChildren ? "▶" : "");
    row.appendChild(arrow);

    const name = el("span", "key-name", key);
    row.appendChild(name);

    const type = el("span", "key-type " + typeColor(info.type), info.type);
    row.appendChild(type);

    node.appendChild(row);

    // Contêiner dos filhos já aplica o estado correto
    const childrenDiv = el("div", "key-children" + (isExpanded ? "" : " collapsed"));
    if (hasChildren) renderTreeLevel(info.children, childrenDiv, path);
    node.appendChild(childrenDiv);

    // Toggle expand (Salva ou remove o caminho do Set de expansão)
    if (hasChildren) {
      arrow.onclick = e => {
        e.stopPropagation();
        const willOpen = !arrow.classList.contains("open");
        if (willOpen) {
          arrow.classList.add("open");
          childrenDiv.classList.remove("collapsed");
          S.expandedPaths.add(path); 
        } else {
          arrow.classList.remove("open");
          childrenDiv.classList.add("collapsed");
          S.expandedPaths.delete(path);
        }
      };
    }

    // Clique para selecionar/deselecionar
    row.onclick = () => {
      const newVal = state !== "checked";
      setPathAndDescendants(path, info, newVal);
      buildKeyTree();
      renderPrunerPreview();
      renderOutputStats();
    };

    container.appendChild(node);
  });
}

function getCheckState(path, info) {
  // leaf
  if (info.children.size === 0) {
    return S.selectedKeys[path] ? "checked" : "unchecked";
  }
  // branch: check descendants
  const desc = getDescendantPaths(path, info);
  const checked = desc.filter(p => S.selectedKeys[p]);
  if (checked.length === 0) return "unchecked";
  if (checked.length === desc.length) return "checked";
  return "partial";
}

function getDescendantPaths(path, info) {
  const paths = [path];
  info.children.forEach((child, key) => {
    paths.push(...getDescendantPaths(path + "." + key, child));
  });
  return paths;
}

function setPathAndDescendants(path, info, val) {
  S.selectedKeys[path] = val;
  info.children.forEach((child, key) => setPathAndDescendants(path + "." + key, child, val));
}

function filterKeyTree(q) {
  const rows = document.querySelectorAll("#key-tree .key-node");
  if (!q) { rows.forEach(n => n.style.display = ""); return; }
  rows.forEach(node => {
    const name = node.querySelector(".key-name")?.textContent.toLowerCase() || "";
    node.style.display = name.includes(q.toLowerCase()) ? "" : "none";
  });
}

/* ─── PRUNE ──────────────────────────────────────────────────────────────── */
function pruneValue(node, allowedKeys, prefix) {
  if (node === null || typeof node !== "object") return node;
  if (Array.isArray(node)) return node.map(item => pruneValue(item, allowedKeys, prefix));

  const result = {};
  Object.keys(node).forEach(k => {
    const path = prefix ? prefix + "." + k : k;
    // include if the key itself OR any descendant is selected
    const relevant = allowedKeys.some(ak => ak === path || ak.startsWith(path + ".") || ak.startsWith(path + "[]"));
    if (!relevant) return;
    const val = node[k];
    if (val && typeof val === "object") {
      result[k] = pruneValue(val, allowedKeys, path);
    } else {
      result[k] = val;
    }
  });
  return result;
}

function getPrunedData() {
  const allowed = Object.entries(S.selectedKeys).filter(([,v]) => v).map(([k]) => k);
  if (Array.isArray(S.raw)) return S.raw.map(item => pruneValue(item, allowed, ""));
  return pruneValue(S.raw, allowed, "");
}

/* ─── PREVIEW ────────────────────────────────────────────────────────────── */

// Retorna apenas uma pequena amostra para o DOM não travar #5
function getPrunedPreviewData() {
  const allowed = Object.entries(S.selectedKeys).filter(([,v]) => v).map(([k]) => k);
  const sampleData = Array.isArray(S.raw) ? S.raw.slice(0, 5) : S.raw;
  if (Array.isArray(sampleData)) return sampleData.map(item => pruneValue(item, allowed, ""));
  return pruneValue(sampleData, allowed, "");
}


function renderPrunerPreview() {
  const prunedPreview = getPrunedPreviewData(); // Usa a amostra rápida
  const container = $("preview-content");
  container.innerHTML = "";

  if (S.previewTab === "formatted") {
    const pre = el("div", "json-block");
    pre.innerHTML = syntaxHighlight(JSON.stringify(prunedPreview, null, 2));
    container.appendChild(pre);
  } else if (S.previewTab === "compact") {
    const pre = el("div", "json-block");
    pre.textContent = JSON.stringify(prunedPreview);
    container.appendChild(pre);
  } else if (S.previewTab === "diff") {
    renderDiff(container);
  }

  // Adiciona um aviso visual amigável se os dados foram cortados no preview
  if (Array.isArray(S.raw) && S.raw.length > 5 && S.previewTab !== "diff") {
    const note = el("p", "no-data", `… preview limitado a 5 de ${S.raw.length.toLocaleString()} registros para performance.`);
    container.appendChild(note);
  }
}

function syntaxHighlight(json) {
  return json
    .replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+\.?\d*([eE][+\-]?\d+)?)/g, match => {
      if (/^"/.test(match)) {
        if (/:$/.test(match)) return `<span class="jk">${match}</span>`;
        return `<span class="jstr">${match}</span>`;
      }
      if (/true|false/.test(match)) return `<span class="jbol">${match}</span>`;
      if (/null/.test(match)) return `<span class="jnul">${match}</span>`;
      return `<span class="jnum">${match}</span>`;
    });
}

function renderDiff(container) {
  const allKeys = Object.keys(S.selectedKeys);
  const list = el("div", "diff-list");
  allKeys.sort().forEach(k => {
    const kept = S.selectedKeys[k];
    const row = el("div", "diff-row " + (kept ? "kept" : "removed"));
    const kEl = el("span", "diff-key", k);
    const badge = el("span", "diff-badge " + (kept ? "kept" : "removed"), kept ? "✓ manter" : "✗ remover");
    row.appendChild(kEl); row.appendChild(badge);
    list.appendChild(row);
  });
  container.appendChild(list);
}

/* ─── OUTPUT STATS ───────────────────────────────────────────────────────── */
function renderOutputStats() {
  const pruned = getPrunedData();
  const origStr = JSON.stringify(S.raw);
  const prunedStr = JSON.stringify(pruned);
  const origSize = new Blob([origStr]).size;
  const prunedSize = new Blob([prunedStr]).size;
  const pct = origSize > 0 ? Math.round((prunedSize / origSize) * 100) : 100;
  const saving = 100 - pct;
  const kept = Object.values(S.selectedKeys).filter(Boolean).length;
  const total = Object.keys(S.selectedKeys).length;

  const div = $("output-stats");
  div.innerHTML = `
    <div class="stat-block">
      <div class="stat-block-label">Tamanho</div>
      <div class="bar-bg"><div class="bar-fill ${saving > 0 ? "green" : "yellow"}" style="width:${pct}%"></div></div>
      <div class="bar-info"><span>original: <b>${fmtBytes(origSize)}</b></span><span>resultado: <b>${fmtBytes(prunedSize)}</b></span></div>
      <div style="margin-top:5px;font-size:11px;color:var(--accent)">−${saving}% do tamanho original</div>
    </div>
    <div class="kpi-grid">
      <div class="kpi-card"><div class="kpi-num green">${kept}</div><div class="kpi-lbl">chaves mantidas</div></div>
      <div class="kpi-card"><div class="kpi-num red">${total - kept}</div><div class="kpi-lbl">chaves removidas</div></div>
      <div class="kpi-card"><div class="kpi-num blue">${Array.isArray(S.raw) ? S.raw.length.toLocaleString() : 1}</div><div class="kpi-lbl">${Array.isArray(S.raw) ? "registros" : "objeto"}</div></div>
      <div class="kpi-card"><div class="kpi-num yellow">${pct}%</div><div class="kpi-lbl">do tamanho</div></div>
    </div>
  `;
}

/* ─── EXPORT PRUNER ──────────────────────────────────────────────────────── */
function exportPrunedJSON() {
  const str = JSON.stringify(getPrunedData(), null, 2);
  downloadFile(str, "pruned.json", "application/json");
}

function copyPrunedJSON() {
  const str = JSON.stringify(getPrunedData(), null, 2);
  navigator.clipboard.writeText(str).then(() => flashBtn($("copy-json-btn"), "✓ Copiado!"));
}

/* ═══════════════════════════════════════════════════════════════════════════
   FLATTENER
   ═══════════════════════════════════════════════════════════════════════════ */

/* ─── FLATTEN ENGINE ─────────────────────────────────────────────────────── */
function getSep() {
  if (S.flatOptions.sep === "custom") return S.flatOptions.customSep || "_";
  return S.flatOptions.sep;
}

function flattenObject(obj, prefix, sep, opts) {
  // Returns array of flat objects (expand mode can produce multiple rows per input object)
  const rows = [{}];
  const joinSep = opts.arrJoinSep || "|";

  function walk(node, path) {
    if (node === null || node === undefined) {
      rows.forEach(r => r[path] = nullVal(opts));
      return;
    }
    if (Array.isArray(node)) {
      if (opts.arrMode === "index") {
        node.forEach((item, i) => walk(item, path + sep + i));
      } else if (opts.arrMode === "join") {
        rows.forEach(r => r[path] = node.map(x => (x !== null && typeof x === "object") ? JSON.stringify(x) : String(x ?? "")).join(joinSep));
      } else if (opts.arrMode === "first") {
        walk(node[0] !== undefined ? node[0] : null, path);
      } else if (opts.arrMode === "expand") {
        // expand: multiply current rows by node.length
        if (node.length === 0) {
          rows.forEach(r => r[path] = nullVal(opts));
        } else {
          const base = rows.splice(0);
          node.forEach(item => {
            base.forEach(baseRow => {
              const copy = { ...baseRow };
              rows.push(copy);
              // temporarily point walk output to copy
              const prev = rows;
              const fake = [copy];
              // simpler: just set on copy
              if (item !== null && typeof item === "object" && !Array.isArray(item)) {
                Object.keys(item).forEach(k => {
                  const v = item[k];
                  if (v !== null && typeof v === "object") copy[path + sep + k] = JSON.stringify(v);
                  else copy[path + sep + k] = v === null ? nullVal(opts) : String(v);
                });
              } else {
                copy[path] = item === null ? nullVal(opts) : String(item);
              }
            });
          });
        }
      }
      return;
    }
    if (typeof node === "object") {
      Object.keys(node).forEach(k => walk(node[k], path ? path + sep + k : k));
      return;
    }
    rows.forEach(r => r[path] = node);
  }

  const keys = typeof obj === "object" && !Array.isArray(obj) ? Object.keys(obj) : [];
  keys.forEach(k => walk(obj[k], prefix ? prefix + sep + k : k));
  return rows;
}

function nullVal(opts) {
  if (opts.nullMode === "null") return "null";
  if (opts.nullMode === "na") return "N/A";
  return "";
}

function runFlatten() {
  const sep = getSep();
  const opts = S.flatOptions;
  const data = Array.isArray(S.raw) ? S.raw : [S.raw];

  const allRows = [];
  data.forEach(item => {
    const rows = flattenObject(item, "", sep, opts);
    allRows.push(...rows);
  });

  // collect all headers (union)
  const headerSet = new Set();
  allRows.forEach(r => Object.keys(r).forEach(k => headerSet.add(k)));
  const headers = [...headerSet];

  S.flatResult = { headers, rows: allRows };

  // init col selection (all checked)
  headers.forEach(h => { if (!(h in S.flatCols)) S.flatCols[h] = true; });
  // remove stale cols
  Object.keys(S.flatCols).forEach(k => { if (!headers.includes(k)) delete S.flatCols[k]; });

  buildFlatColList();
  renderFlatPreview();
  $("export-csv-btn").disabled = false;
  $("copy-csv-btn").disabled = false;
}

/* ─── FLAT COL LIST ──────────────────────────────────────────────────────── */
function buildFlatColList() {
  const container = $("flat-col-list");
  container.innerHTML = "";
  if (!S.flatResult) return;

  S.flatResult.headers.forEach(h => {
    const item = el("div", "col-item" + (S.flatCols[h] !== false ? " checked" : ""));
    const cb = el("div", "col-cb");
    const name = el("span", "col-name", h);
    item.appendChild(cb); item.appendChild(name);
    item.onclick = () => {
      S.flatCols[h] = !S.flatCols[h];
      item.classList.toggle("checked", S.flatCols[h]);
      renderFlatPreview();
    };
    container.appendChild(item);
  });
}

function filterFlatCols(q) {
  document.querySelectorAll("#flat-col-list .col-item").forEach(item => {
    const name = item.querySelector(".col-name")?.textContent.toLowerCase() || "";
    item.style.display = (!q || name.includes(q.toLowerCase())) ? "" : "none";
  });
}

/* ─── FLAT PREVIEW ───────────────────────────────────────────────────────── */
function renderFlatPreview() {
  const container = $("flat-preview-content");
  if (!S.flatResult) { container.innerHTML = `<p class="no-data">Configure as opções e clique em "Achatar agora".</p>`; return; }

  const cols = S.flatResult.headers.filter(h => S.flatCols[h] !== false);
  const rows = S.flatResult.rows;

  $("flat-preview-meta").textContent = `${rows.length.toLocaleString()} linhas · ${cols.length} colunas`;

  // Show first 2
  const preview = rows.slice(0, 5);

  const wrap = el("div", "csv-table-wrap");
  const table = el("table", "csv-table");

  const thead = el("thead");
  const trh = el("tr");
  const thNum = el("th", "row-num", "#");
  trh.appendChild(thNum);
  cols.forEach(c => { const th = el("th", "", c); trh.appendChild(th); });
  thead.appendChild(trh);
  table.appendChild(thead);

  const tbody = el("tbody");
  preview.forEach((row, i) => {
    const tr = el("tr");
    const tdNum = el("td", "row-num", String(i + 1));
    tr.appendChild(tdNum);
    cols.forEach(c => {
      const val = row[c];
      const td = el("td");
      if (val === "" || val === undefined || val === null) {
        td.textContent = "";
        td.classList.add("empty");
      } else {
        td.textContent = String(val);
      }
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  container.innerHTML = "";
  container.appendChild(wrap);

  if (rows.length > 200) {
    const note = el("p", "no-data", `… mostrando 200 de ${rows.length.toLocaleString()} linhas`);
    container.appendChild(note);
  }
}

/* ─── BUILD CSV STRING ───────────────────────────────────────────────────── */
function buildCSVString() {
  if (!S.flatResult) return "";
  const delim = S.flatOptions.delim;
  const cols = S.flatResult.headers.filter(h => S.flatCols[h] !== false);
  const rows = S.flatResult.rows;

  const escape = v => {
    const s = v === null || v === undefined ? "" : String(v);
    if (s.includes('"') || s.includes(delim) || s.includes("\n")) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  };

  const lines = [cols.map(escape).join(delim)];
  rows.forEach(row => lines.push(cols.map(c => escape(row[c])).join(delim)));
  return lines.join("\r\n");
}

function exportCSV() {
  const csv = buildCSVString();
  const bom = S.flatOptions.enc === "utf8bom" ? "\uFEFF" : "";
  downloadFile(bom + csv, "flattened.csv", "text/csv;charset=utf-8");
}

function copyCSV() {
  navigator.clipboard.writeText(buildCSVString()).then(() => flashBtn($("copy-csv-btn"), "✓ Copiado!"));
}

/* ─── UTILS ──────────────────────────────────────────────────────────────── */
function downloadFile(content, filename, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function flashBtn(btn, msg) {
  const orig = btn.textContent;
  btn.textContent = msg;
  btn.classList.add("flash");
  setTimeout(() => { btn.textContent = orig; btn.classList.remove("flash"); }, 1500);
}

/* ─── INIT ───────────────────────────────────────────────────────────────── */
initUpload();
