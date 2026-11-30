/* Google Maps API Key Auditor — painel JS do CodePen
 * Cada teste faz 1 pedido mínimo. Usa apenas em keys que tens autorização para testar.
 */

// ---------- Definição dos testes ----------
// kind: "legacy" (status JSON antigo), "gapi" (formato googleapis/HTTP), "image", "js"
// cost: preço de lista de referência em USD por 1000 pedidos (pode estar desatualizado)
const TESTS = [
  // --- Mapas / imagens ---
  { id: "staticmap", group: "Mapas & imagens", name: "Maps Static API", cost: 2, kind: "image",
    url: k => `https://maps.googleapis.com/maps/api/staticmap?center=41.1496,-8.611&zoom=12&size=123x77&key=${k}`,
    expect: [123, 77] },
  { id: "streetview", group: "Mapas & imagens", name: "Street View Static API", cost: 7, kind: "image",
    url: k => `https://maps.googleapis.com/maps/api/streetview?size=123x77&location=40.720032,-73.988354&fov=90&heading=235&pitch=10&key=${k}`,
    expect: [123, 77] },
  { id: "svmeta", group: "Mapas & imagens", name: "Street View Metadata", cost: 0, kind: "legacy",
    note: "grátis, mas confirma que Street View está ativa",
    url: k => `https://maps.googleapis.com/maps/api/streetview/metadata?location=40.720032,-73.988354&key=${k}` },
  { id: "tiles", group: "Mapas & imagens", name: "Map Tiles API (createSession)", cost: 0.6, kind: "gapi", method: "POST",
    url: k => `https://tile.googleapis.com/v1/createSession?key=${k}`,
    body: { mapType: "roadmap", language: "en-US", region: "US" } },

  // --- Rotas ---
  { id: "directions", group: "Rotas", name: "Directions API (legacy)", cost: 5, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/directions/json?origin=Porto&destination=Braga&key=${k}` },
  { id: "distancematrix", group: "Rotas", name: "Distance Matrix API (legacy)", cost: 5, kind: "legacy", note: "por elemento",
    url: k => `https://maps.googleapis.com/maps/api/distancematrix/json?origins=41.1496,-8.611&destinations=41.5454,-8.4265&key=${k}` },
  { id: "routes", group: "Rotas", name: "Routes API — computeRoutes", cost: 5, kind: "gapi", method: "POST",
    url: () => `https://routes.googleapis.com/directions/v2:computeRoutes`,
    headers: k => ({ "X-Goog-Api-Key": k, "X-Goog-FieldMask": "routes.duration,routes.distanceMeters" }),
    body: { origin: { address: "Porto" }, destination: { address: "Braga" }, travelMode: "DRIVE" } },
  { id: "routematrix", group: "Rotas", name: "Routes API — computeRouteMatrix", cost: 5, kind: "gapi", method: "POST", note: "por elemento",
    url: () => `https://routes.googleapis.com/distanceMatrix/v2:computeRouteMatrix`,
    headers: k => ({ "X-Goog-Api-Key": k, "X-Goog-FieldMask": "originIndex,destinationIndex,duration" }),
    body: { origins: [{ waypoint: { address: "Porto" } }], destinations: [{ waypoint: { address: "Braga" } }], travelMode: "DRIVE" } },
  { id: "nearestroads", group: "Rotas", name: "Roads API — nearestRoads", cost: 10, kind: "gapi",
    url: k => `https://roads.googleapis.com/v1/nearestRoads?points=60.170880,24.942795|60.170879,24.942796&key=${k}` },
  { id: "snaptoroads", group: "Rotas", name: "Roads API — snapToRoads", cost: 10, kind: "gapi",
    url: k => `https://roads.googleapis.com/v1/snapToRoads?path=-35.27801,149.12958|-35.28032,149.12907&interpolate=true&key=${k}` },

  // --- Geocoding & localização ---
  { id: "geocode", group: "Geocoding & localização", name: "Geocoding API", cost: 5, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/geocode/json?latlng=41.1496,-8.611&key=${k}` },
  { id: "geolocation", group: "Geocoding & localização", name: "Geolocation API", cost: 5, kind: "gapi", method: "POST",
    url: k => `https://www.googleapis.com/geolocation/v1/geolocate?key=${k}`, body: { considerIp: true } },
  { id: "elevation", group: "Geocoding & localização", name: "Elevation API", cost: 5, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/elevation/json?locations=39.7391536,-104.9847034&key=${k}` },
  { id: "timezone", group: "Geocoding & localização", name: "Time Zone API", cost: 5, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/timezone/json?location=39.603481,-119.682251&timestamp=1331161200&key=${k}` },
  { id: "addressvalidation", group: "Geocoding & localização", name: "Address Validation API", cost: 17, kind: "gapi", method: "POST",
    url: k => `https://addressvalidation.googleapis.com/v1:validateAddress?key=${k}`,
    body: { address: { regionCode: "US", addressLines: ["1600 Amphitheatre Pkwy, Mountain View, CA"] } } },

  // --- Places (legacy) ---
  { id: "findplace", group: "Places", name: "Places — Find Place (legacy)", cost: 17, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/place/findplacefromtext/json?input=Torre%20dos%20Clerigos&inputtype=textquery&fields=name,formatted_address&key=${k}` },
  { id: "autocomplete", group: "Places", name: "Places — Autocomplete (legacy)", cost: 2.83, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=Port&types=(cities)&key=${k}` },
  { id: "placedetails", group: "Places", name: "Places — Place Details (legacy)", cost: 17, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/place/details/json?place_id=ChIJN1t_tDeuEmsRUsoyG83frY4&fields=name,rating&key=${k}` },
  { id: "nearbysearch", group: "Places", name: "Places — Nearby Search (legacy)", cost: 32, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=41.1496,-8.611&radius=200&type=restaurant&key=${k}` },
  { id: "textsearch", group: "Places", name: "Places — Text Search (legacy)", cost: 32, kind: "legacy",
    url: k => `https://maps.googleapis.com/maps/api/place/textsearch/json?query=restaurants+in+Porto&key=${k}` },
  { id: "placesnew", group: "Places", name: "Places API (New) — searchText", cost: 32, kind: "gapi", method: "POST",
    url: () => `https://places.googleapis.com/v1/places:searchText`,
    headers: k => ({ "X-Goog-Api-Key": k, "X-Goog-FieldMask": "places.displayName" }),
    body: { textQuery: "pizza in Porto", maxResultCount: 1 } },
  { id: "placesnewac", group: "Places", name: "Places API (New) — autocomplete", cost: 2.83, kind: "gapi", method: "POST",
    url: () => `https://places.googleapis.com/v1/places:autocomplete`,
    headers: k => ({ "X-Goog-Api-Key": k }),
    body: { input: "Torre dos Cl" } },

  // --- Ambiente ---
  { id: "airquality", group: "Ambiente", name: "Air Quality API", cost: 5, kind: "gapi", method: "POST",
    url: k => `https://airquality.googleapis.com/v1/currentConditions:lookup?key=${k}`,
    body: { location: { latitude: 41.1496, longitude: -8.611 } } },
  { id: "pollen", group: "Ambiente", name: "Pollen API", cost: 10, kind: "gapi",
    url: k => `https://pollen.googleapis.com/v1/forecast:lookup?key=${k}&location.latitude=41.1496&location.longitude=-8.611&days=1` },
  { id: "solar", group: "Ambiente", name: "Solar API — buildingInsights", cost: 10, kind: "gapi",
    url: k => `https://solar.googleapis.com/v1/buildingInsights:findClosest?location.latitude=37.4450&location.longitude=-122.1390&key=${k}` },
  { id: "weather", group: "Ambiente", name: "Weather API", cost: 0.15, kind: "gapi",
    url: k => `https://weather.googleapis.com/v1/currentConditions:lookup?key=${k}&location.latitude=41.1496&location.longitude=-8.611` },

  // --- Maps JavaScript API (pedidos via JSONP/JS — não sofrem CORS) ---
  { id: "js_load", group: "Maps JavaScript API", name: "Maps JS — carregar mapa", cost: 7, kind: "js", js: "load",
    note: "Dynamic Maps por carregamento" },
  { id: "js_geocoder", group: "Maps JavaScript API", name: "JS → Geocoder", cost: 5, kind: "js", js: "geocoder" },
  { id: "js_directions", group: "Maps JavaScript API", name: "JS → DirectionsService", cost: 5, kind: "js", js: "directions" },
  { id: "js_distance", group: "Maps JavaScript API", name: "JS → DistanceMatrixService", cost: 5, kind: "js", js: "distance" },
  { id: "js_elevation", group: "Maps JavaScript API", name: "JS → ElevationService", cost: 5, kind: "js", js: "elevation" },
  { id: "js_places", group: "Maps JavaScript API", name: "JS → Place.searchByText", cost: 32, kind: "js", js: "places" },
];

const STATUS = {
  idle:       { label: "—",           cls: "" },
  running:    { label: "A TESTAR",    cls: "running" },
  vuln:       { label: "ACESSÍVEL",   cls: "vuln" },
  restricted: { label: "RESTRITA",    cls: "restricted" },
  disabled:   { label: "DESATIVADA",  cls: "disabled" },
  billing:    { label: "SEM BILLING", cls: "billing" },
  invalid:    { label: "INVÁLIDA",    cls: "invalid" },
  unknown:    { label: "CORS",        cls: "unknown" },
  error:      { label: "ERRO",        cls: "unknown" },
};

const state = {}; // id -> { status, message, raw, http, preview }

// ---------- Helpers ----------
const $ = s => document.querySelector(s);
const getKey = () => $("#apiKey").value.trim();
const getTimeout = () => Math.max(1000, +$("#timeout").value || 10000);

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove("show"), 2200);
}

function maskKey(k) {
  if (!k) return "";
  return k.length > 12 ? `${k.slice(0, 6)}…${k.slice(-4)}` : "***";
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error(`timeout ${ms}ms`)), ms)),
  ]);
}

// Classifica uma mensagem de erro em texto (comum a legacy, gapi e JS)
function classifyMessage(msg = "") {
  const m = msg.toLowerCase();
  if (/billing|enable billing|billing_disabled/.test(m)) return "billing";
  if (/invalid|api_key_invalid|not valid|keyinvalid/.test(m) && !/request/.test(m.replace("invalid_request", ""))) {
    if (/api key|api_key|key not valid|provided api key/.test(m)) return "invalid";
  }
  if (/referer|referrer|ip address|android|ios app|api_key_.*_blocked|service_blocked|are blocked|restricted|not allowed/.test(m)) return "restricted";
  if (/not authorized to use this api|not activated|has not been used|is disabled|service_disabled|apinotactivated|not enabled/.test(m)) return "disabled";
  if (/expired/.test(m)) return "invalid";
  return null;
}

// Respostas no formato antigo { status: "OK" | "REQUEST_DENIED" ... }
function classifyLegacy(data) {
  const s = data?.status;
  if (!s) return { status: "error", message: "Resposta sem campo status" };
  if (["OK", "ZERO_RESULTS", "NOT_FOUND", "MAX_ELEMENTS_EXCEEDED", "MAX_WAYPOINTS_EXCEEDED", "INVALID_REQUEST", "MAX_ROUTE_LENGTH_EXCEEDED"].includes(s))
    return { status: "vuln", message: `status=${s}` };
  if (s === "OVER_QUERY_LIMIT" || s === "OVER_DAILY_LIMIT") {
    const c = classifyMessage(data.error_message);
    return { status: c === "billing" ? "billing" : "vuln", message: `${s}: ${data.error_message || ""}` };
  }
  const c = classifyMessage(data.error_message || "");
  return { status: c || "restricted", message: `${s}: ${data.error_message || ""}` };
}

// Respostas googleapis { error: { code, status, message, details:[{reason}] } }
function classifyGapi(http, data) {
  if (http >= 200 && http < 300) return { status: "vuln", message: `HTTP ${http}` };
  const err = data?.error || {};
  const reasons = [
    ...(err.details || []).map(d => d.reason).filter(Boolean),
    ...(err.errors || []).map(e => e.reason).filter(Boolean),
  ].join(" ");
  const text = `${err.status || ""} ${reasons} ${err.message || ""}`;
  // 400 sem razão de key = key aceite, só o pedido é que estava mal → API acessível
  if (http === 400 && !/key|api_key/i.test(text)) return { status: "vuln", message: `HTTP 400 (key aceite): ${err.message || ""}` };
  const c = classifyMessage(text);
  return { status: c || (http === 403 ? "restricted" : "error"), message: `HTTP ${http} ${err.status || ""} ${reasons} — ${err.message || ""}`.trim() };
}

// ---------- Execução por tipo ----------
async function runFetch(test, key) {
  const url = test.url(key);
  const headers = { ...(test.headers ? test.headers(key) : {}) };
  const opts = { method: test.method || "GET", headers };
  if (test.body) {
    headers["Content-Type"] = "application/json";
    opts.body = JSON.stringify(test.body);
  }
  let res;
  try {
    res = await withTimeout(fetch(url, opts), getTimeout());
  } catch (e) {
    if (e.message.startsWith("timeout")) return { status: "error", message: e.message };
    // TypeError: Failed to fetch → quase sempre CORS (resposta existe, mas o browser esconde-a)
    return { status: "unknown", message: "Bloqueado por CORS no browser — corre o curl para confirmar" };
  }
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = null; }
  const out = test.kind === "legacy" && data?.status
    ? classifyLegacy(data)
    : classifyGapi(res.status, data);
  return { ...out, http: res.status, raw: data ? JSON.stringify(data, null, 2).slice(0, 4000) : text.slice(0, 2000) };
}

function runImage(test, key) {
  return new Promise(resolve => {
    const url = test.url(key);
    const img = new Image();
    const timer = setTimeout(() => resolve({ status: "error", message: "timeout" }), getTimeout());
    img.onload = () => {
      clearTimeout(timer);
      const [w, h] = test.expect;
      const ok = img.naturalWidth === w && img.naturalHeight === h;
      resolve(ok
        ? { status: "vuln", message: `Imagem ${w}x${h} devolvida`, preview: url }
        : { status: "restricted", message: `Imagem de erro (${img.naturalWidth}x${img.naturalHeight}) — vê o curl para a mensagem`, preview: url });
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve({ status: "restricted", message: "Pedido recusado (403/erro) — corre o curl para ver o motivo" });
    };
    img.src = url;
  });
}

// ---------- Maps JavaScript API ----------
let gm = { key: null, promise: null, authFailed: false };

function loadMapsJs(key) {
  if (gm.key && gm.key !== key) {
    return Promise.reject(new Error("Maps JS já foi carregada com outra key — clica em Run no CodePen para recarregar"));
  }
  if (gm.promise) return gm.promise;
  gm.key = key;
  gm.promise = new Promise((resolve, reject) => {
    window.gm_authFailure = () => { gm.authFailed = true; };
    window.__gmInit = () => resolve(window.google);
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&callback=__gmInit&loading=async&v=weekly`;
    s.async = true;
    s.onerror = () => reject(new Error("Falha ao carregar o script da Maps JS"));
    document.head.appendChild(s);
  });
  return gm.promise;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function runJs(test, key) {
  let google;
  try {
    google = await withTimeout(loadMapsJs(key), getTimeout());
  } catch (e) {
    return { status: "error", message: e.message };
  }
  const g = google.maps;
  try {
    switch (test.js) {
      case "load": {
        new g.Map($("#map"), { center: { lat: 41.1496, lng: -8.611 }, zoom: 12 });
        await sleep(3000); // gm_authFailure dispara de forma assíncrona
        return gm.authFailed
          ? { status: "restricted", message: "gm_authFailure — key recusada (vê a consola para o código exato)" }
          : { status: "vuln", message: "Mapa carregou sem gm_authFailure" };
      }
      case "geocoder": {
        const r = await new g.Geocoder().geocode({ address: "Porto, Portugal" });
        return { status: "vuln", message: `${r.results.length} resultado(s)`, raw: JSON.stringify(r.results[0]?.formatted_address) };
      }
      case "directions": {
        const r = await new g.DirectionsService().route({ origin: "Porto", destination: "Braga", travelMode: g.TravelMode.DRIVING });
        return { status: "vuln", message: `Rota: ${r.routes[0]?.legs[0]?.distance?.text || "ok"}` };
      }
      case "distance": {
        const r = await new g.DistanceMatrixService().getDistanceMatrix({ origins: ["Porto"], destinations: ["Braga"], travelMode: g.TravelMode.DRIVING });
        return { status: "vuln", message: `Elemento: ${r.rows[0]?.elements[0]?.status}` };
      }
      case "elevation": {
        const r = await new g.ElevationService().getElevationForLocations({ locations: [{ lat: 41.1496, lng: -8.611 }] });
        return { status: "vuln", message: `Elevação: ${r.results[0]?.elevation?.toFixed(1)} m` };
      }
      case "places": {
        const { Place } = await g.importLibrary("places");
        const r = await Place.searchByText({ textQuery: "pizza in Porto", fields: ["displayName"], maxResultCount: 1 });
        return { status: "vuln", message: `${r.places?.length || 0} lugar(es)` };
      }
    }
  } catch (e) {
    const msg = `${e.code || ""} ${e.message || e}`;
    if (gm.authFailed) return { status: "restricted", message: `gm_authFailure — ${msg}` };
    return { status: classifyMessage(msg) || "restricted", message: msg };
  }
}

// ---------- curl ----------
function shq(s) { return `'${String(s).replace(/'/g, `'\\''`)}'`; }

function curlFor(test, key) {
  if (test.kind === "js") return "# Teste feito via Maps JavaScript API no browser — sem equivalente curl direto";
  const ref = $("#referer").value.trim();
  const parts = ["curl -s -i"];
  if (test.method === "POST") parts.push("-X POST");
  if (ref) parts.push(`-H ${shq("Referer: " + ref)}`);
  const h = test.headers ? test.headers(key) : {};
  for (const [k, v] of Object.entries(h)) parts.push(`-H ${shq(`${k}: ${v}`)}`);
  if (test.body) {
    parts.push(`-H 'Content-Type: application/json'`);
    parts.push(`-d ${shq(JSON.stringify(test.body))}`);
  }
  parts.push(shq(test.url(key)));
  return parts.join(" ");
}

// ---------- UI ----------
function render() {
  const filter = $("#filter").value.toLowerCase();
  const key = getKey() || "API_KEY";
  const groups = {};
  for (const t of TESTS) {
    if (t.kind === "js" && !$("#incJs").checked) continue;
    if (filter && !`${t.name} ${t.group}`.toLowerCase().includes(filter)) continue;
    (groups[t.group] ||= []).push(t);
  }
  const html = Object.entries(groups).map(([g, tests]) => `
    <div class="group-title">${escapeHtml(g)}</div>
    ${tests.map(t => {
      const s = state[t.id] || { status: "idle" };
      const st = STATUS[s.status];
      return `
      <div class="test" data-id="${t.id}">
        <input type="checkbox" class="sel" data-id="${t.id}" ${s.unchecked ? "" : "checked"} />
        <div class="name"><b>${escapeHtml(t.name)}</b>${t.note ? `<small>${escapeHtml(t.note)}</small>` : ""}</div>
        <div class="cost">${t.cost ? `~$${t.cost}/1k` : "grátis"}</div>
        <div><span class="pill ${st.cls}">${st.label}</span></div>
        <div class="msg" title="${escapeHtml(s.message)}">${escapeHtml(s.message || "")}</div>
        <div class="btns">
          <button class="small run1" data-id="${t.id}">▶</button>
          <button class="small toggle" data-id="${t.id}">⋯</button>
        </div>
        <div class="detail ${s.open ? "open" : ""}">
          ${s.preview ? `<img src="${escapeHtml(s.preview)}" alt="preview" />` : ""}
          <div class="label">curl</div>
          <pre>${escapeHtml(curlFor(t, key))}</pre>
          <button class="small copy1" data-id="${t.id}">Copiar curl</button>
          ${s.raw ? `<div class="label">Resposta${s.http ? ` (HTTP ${s.http})` : ""}</div><pre>${escapeHtml(s.raw)}</pre>` : ""}
        </div>
      </div>`;
    }).join("")}
  `).join("");
  $("#results").innerHTML = html || `<p class="hint">Nenhum teste corresponde ao filtro.</p>`;
  updateSummary();
}

function updateSummary() {
  const counts = { vuln: 0, restricted: 0, disabled: 0, billing: 0, unknown: 0 };
  let cost = 0;
  for (const t of TESTS) {
    const s = state[t.id]?.status;
    if (s === "vuln") cost += t.cost || 0;
    if (s === "error") counts.unknown++;
    else if (s in counts) counts[s]++;
  }
  $("#sVuln").textContent = counts.vuln;
  $("#sRestricted").textContent = counts.restricted;
  $("#sDisabled").textContent = counts.disabled;
  $("#sBilling").textContent = counts.billing;
  $("#sUnknown").textContent = counts.unknown;
  $("#sCost").textContent = `$${cost.toFixed(2)}`;
}

function checkKeyFormat() {
  const k = getKey();
  const el = $("#keyFormat");
  if (!k) { el.textContent = ""; el.className = "hint"; return; }
  const ok = /^AIza[0-9A-Za-z_-]{35}$/.test(k);
  el.textContent = ok ? "✓ Formato de key Google válido (AIza… 39 caracteres)" : "⚠ Não parece uma key Google padrão (AIza + 35 caracteres) — vou testar na mesma";
  el.className = `hint ${ok ? "ok" : "bad"}`;
}

async function runTest(test) {
  const key = getKey();
  if (!key) { toast("Cola a API key primeiro"); return; }
  state[test.id] = { ...(state[test.id] || {}), status: "running", message: "", raw: "", preview: "" };
  render();
  let result;
  try {
    result = test.kind === "image" ? await runImage(test, key)
           : test.kind === "js"    ? await runJs(test, key)
           : await runFetch(test, key);
  } catch (e) {
    result = { status: "error", message: e.message };
  }
  state[test.id] = { ...state[test.id], ...result };
  render();
}

async function runMany(tests) {
  if (!getKey()) { toast("Cola a API key primeiro"); return; }
  const buttons = document.querySelectorAll("#runAll, #runSelected");
  buttons.forEach(b => (b.disabled = true));
  const queue = [...tests];
  const total = queue.length;
  let done = 0;
  const bar = $("#progressBar");
  bar.style.width = "0";
  const worker = async () => {
    while (queue.length) {
      const t = queue.shift();
      await runTest(t);
      done++;
      bar.style.width = `${(done / total) * 100}%`;
    }
  };
  const n = Math.min(10, Math.max(1, +$("#concurrency").value || 4));
  await Promise.all(Array.from({ length: n }, worker));
  buttons.forEach(b => (b.disabled = false));
  const v = tests.filter(t => state[t.id]?.status === "vuln").length;
  toast(`Concluído: ${v} API(s) acessível(eis) em ${total}`);
}

function activeTests() {
  return TESTS.filter(t => !(t.kind === "js" && !$("#incJs").checked));
}

// ---------- Exportar ----------
function copy(text, msg = "Copiado") {
  navigator.clipboard.writeText(text).then(() => toast(msg), () => toast("Não consegui copiar"));
}

function buildMarkdown() {
  const key = getKey();
  const shown = $("#maskKey").checked ? maskKey(key) : key;
  const tests = activeTests().filter(t => state[t.id] && state[t.id].status !== "idle");
  const vuln = tests.filter(t => state[t.id].status === "vuln");
  const cost = vuln.reduce((a, t) => a + (t.cost || 0), 0);
  const lines = [
    `# Relatório — Google Maps API key exposta`,
    ``,
    `- **Key:** \`${shown}\``,
    `- **Data:** ${new Date().toISOString()}`,
    `- **APIs acessíveis:** ${vuln.length} de ${tests.length} testadas`,
    `- **Custo de referência somado:** ~US$ ${cost.toFixed(2)} por cada 1000 pedidos a cada API acessível (preços de lista, antes de quotas gratuitas)`,
    ``,
    `## Resultados`,
    ``,
    `| API | Estado | Custo ref. /1000 | Detalhe |`,
    `|---|---|---|---|`,
    ...tests.map(t => {
      const s = state[t.id];
      return `| ${t.name} | ${STATUS[s.status].label} | ${t.cost ? "$" + t.cost : "—"} | ${(s.message || "").replace(/\|/g, "\\|").slice(0, 140)} |`;
    }),
    ``,
  ];
  if (vuln.length) {
    lines.push(`## Prova de conceito (APIs acessíveis)`, ``);
    for (const t of vuln) {
      if (t.kind === "js") continue;
      let c = curlFor(t, key);
      if ($("#maskKey").checked) c = c.split(key).join("<API_KEY>");
      lines.push(`### ${t.name}`, "```bash", c, "```", ``);
    }
  }
  lines.push(
    `## Recomendações`,
    ``,
    `1. Rodar (regenerar) a key na Google Cloud Console e apagar a antiga.`,
    `2. Aplicar **restrições de aplicação** (HTTP referrers para uso web, IPs para uso servidor).`,
    `3. Aplicar **restrições de API**: permitir só as APIs que o produto realmente usa.`,
    `4. Usar keys separadas para frontend (Maps JS / Static) e backend (web services).`,
    `5. Definir quotas diárias e alertas de orçamento no Cloud Billing.`,
  );
  return lines.join("\n");
}

function download(name, content, type) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ---------- Eventos ----------
$("#runAll").onclick = () => runMany(activeTests());
$("#runSelected").onclick = () => runMany(activeTests().filter(t => !state[t.id]?.unchecked));
$("#toggleKey").onclick = () => { const i = $("#apiKey"); i.type = i.type === "password" ? "text" : "password"; };
$("#apiKey").addEventListener("input", () => { checkKeyFormat(); render(); });
$("#referer").addEventListener("input", render);
$("#filter").addEventListener("input", render);
$("#incJs").addEventListener("change", render);
$("#selectAll").addEventListener("change", e => {
  for (const t of TESTS) state[t.id] = { ...(state[t.id] || { status: "idle" }), unchecked: !e.target.checked };
  render();
});

$("#results").addEventListener("click", e => {
  const id = e.target.dataset.id;
  if (!id) return;
  const test = TESTS.find(t => t.id === id);
  if (e.target.classList.contains("run1")) runTest(test);
  else if (e.target.classList.contains("toggle")) {
    state[id] = { ...(state[id] || { status: "idle" }), open: !state[id]?.open };
    render();
  } else if (e.target.classList.contains("copy1")) copy(curlFor(test, getKey() || "API_KEY"), "curl copiado");
});
$("#results").addEventListener("change", e => {
  if (!e.target.classList.contains("sel")) return;
  const id = e.target.dataset.id;
  state[id] = { ...(state[id] || { status: "idle" }), unchecked: !e.target.checked };
});

$("#copyCurl").onclick = () => {
  const key = getKey() || "API_KEY";
  const all = activeTests().filter(t => t.kind !== "js")
    .map(t => `# ${t.name}\n${curlFor(t, key)}\n`).join("\n");
  copy(all, "Todos os curl copiados");
};
$("#exportMd").onclick = () => download("maps-key-report.md", buildMarkdown(), "text/markdown");
$("#exportJson").onclick = () => {
  const key = getKey();
  const data = {
    key: $("#maskKey").checked ? maskKey(key) : key,
    date: new Date().toISOString(),
    results: activeTests().map(t => ({
      id: t.id, api: t.name, costPer1000: t.cost,
      status: state[t.id]?.status || "idle",
      http: state[t.id]?.http, message: state[t.id]?.message,
    })),
  };
  download("maps-key-report.json", JSON.stringify(data, null, 2), "application/json");
};

render();