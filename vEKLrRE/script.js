// --- CONFIGURAÇÃO GLOBAL ---
const API_BASE = "https://discord.com/api/v10";
let currentToken = "";

// --- GERENCIADOR DE ABAS ---
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    // Remove active
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    
    // Set active
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// --- HELPER DE LOGS ---
function log(msg, type = 'info') {
  const consoleDiv = document.getElementById('console-output');
  const div = document.createElement('div');
  div.className = `log-entry log-${type}`;
  div.innerHTML = `[${new Date().toLocaleTimeString()}] ${msg}`;
  consoleDiv.prepend(div);
}

// --- TOKEN INPUT HANDLING ---
document.getElementById('global-token').addEventListener('input', (e) => {
  currentToken = e.target.value;
  document.getElementById('api-status').innerText = currentToken ? "API: Token Pronto" : "API: Aguardando...";
  document.getElementById('api-status').style.color = currentToken ? "#22c55e" : "#e4e4e7";
});

// --- FUNÇÃO DE FETCH GENÉRICA ---
async function discordFetch(endpoint, options = {}) {
  if (!currentToken) {
    log("ERRO: Access Token não inserido no topo!", "error");
    return null;
  }

  const headers = {
    'Authorization': `Bearer ${currentToken}`,
    'Content-Type': 'application/json',
    ...options.headers
  };

  try {
    log(`Requisiçao: ${endpoint}...`);
    const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
    
    if (!res.ok) throw new Error(`Status ${res.status}`);
    
    const data = await res.json();
    log(`Sucesso! Dados recebidos de ${endpoint}`, "success");
    return data;
  } catch (err) {
    log(`Erro na requisição: ${err.message}`, "error");
    return null;
  }
}

// --- 01. DASHBOARD FUNCTIONS ---
async function getMe() {
  const user = await discordFetch('/users/@me');
  if (user) {
    const imgUrl = user.avatar 
      ? `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`
      : 'https://cdn.discordapp.com/embed/avatars/0.png';
      
    document.getElementById('avatar-img').src = imgUrl;
    document.getElementById('avatar-img').style.display = 'block';
    document.getElementById('profile-data').innerHTML = `
      <strong>ID:</strong> ${user.id}<br>
      <strong>Username:</strong> ${user.username}<br>
      <strong>Global:</strong> ${user.global_name}<br>
      <strong>Email:</strong> ${user.email} <span style="color:red">(Capturado)</span><br>
      <strong>MFA:</strong> ${user.mfa_enabled ? "Ativado" : "Desativado"}
    `;
  }
}

// --- 02. CONNECTIONS ---
async function getConnections() {
  const conns = await discordFetch('/users/@me/connections');
  const list = document.getElementById('connections-list');
  list.innerHTML = "";
  
  if (conns && conns.length > 0) {
    conns.forEach(c => {
      list.innerHTML += `
        <div class="data-item">
          <span>${c.type.toUpperCase()}</span>
          <span>${c.name} (Verificado: ${c.verified})</span>
        </div>`;
    });
  } else {
    list.innerHTML = "<div class='data-item'>Nenhuma conexão encontrada ou escopo faltando.</div>";
  }
}

// --- 03. GUILDS ---
async function getGuilds() {
  const guilds = await discordFetch('/users/@me/guilds');
  const list = document.getElementById('guilds-list');
  list.innerHTML = "";
  
  if (guilds) {
    guilds.forEach(g => {
      const isAdmin = (g.permissions & 0x8) === 0x8; // Checagem simples de bitwise
      list.innerHTML += `
        <div class="data-item ${isAdmin ? 'admin' : ''}">
          <span>${g.name}</span>
          <span>${isAdmin ? '👑 ADMIN' : 'Membro'}</span>
        </div>`;
    });
  }
}

// --- 04. FORCE JOIN (Bot Logic) ---
async function forceJoin() {
  const guildId = document.getElementById('target-guild-id').value;
  const userId = document.getElementById('target-user-id').value;
  const botToken = document.getElementById('bot-token').value;
  
  if (!guildId || !userId || !botToken || !currentToken) {
    log("Preencha TODOS os campos (Guild, User, Bot Token, Access Token)", "error");
    return;
  }

  // guilds.join usa um endpoint PUT especial que precisa do BOT Token no header
  // e o User Access Token no BODY.
  try {
    log(`Tentando injetar usuário ${userId} no server ${guildId}...`);
    const res = await fetch(`${API_BASE}/guilds/${guildId}/members/${userId}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bot ${botToken}`, // ATENÇÃO: Aqui usa o BOT TOKEN
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        access_token: currentToken // O token capturado vai aqui
      })
    });

    if (res.status === 201) log("SUCESSO! Usuário adicionado ao servidor.", "success");
    else if (res.status === 204) log("Usuário já estava no servidor.", "info");
    else {
      const err = await res.json();
      log(`Falha: ${JSON.stringify(err)}`, "error");
    }
  } catch (e) {
    log(`Erro crítico: ${e.message}`, "error");
  }
}

// --- 05. METADATA ---
async function pushMetadata() {
  const appId = prompt("Qual o ID da sua aplicação (Client ID)?");
  if(!appId) return;

  log("Enviando metadata para Linked Roles...");
  // Endpoint específico para atualizar dados do usuário para o app
  const res = await discordFetch(`/users/@me/applications/${appId}/role-connection`, {
    method: 'PUT',
    body: JSON.stringify({
      platform_name: "PingPong Hack",
      platform_username: "user_captura Verificada",
      metadata: {
        level: 99,
        wins: 1000
      }
    })
  });
}

// --- 07. FRIENDS (Bloqueado) ---
async function getFriends() {
  log("Tentando ler lista de amigos...", "info");
  // Isso quase sempre vai falhar sem Whitelist da Discord, mas o código está certo.
  const friends = await discordFetch('/users/@me/relationships');
  if(!friends) log("Falha: Escopo 'relationships.read' não autorizado ou negado.", "error");
}

// --- 08. REFRESH TOKEN ---
async function refreshToken() {
  const refresh = document.getElementById('refresh-token-input').value;
  if(!refresh) return alert("Insira o Refresh Token!");
  
  log("Simulando troca de token... (Isso deve ser feito no Backend)", "warning");
  
  // No frontend puro isso falharia por CORS e exporia o Client Secret.
  // Aqui apenas mostro o payload que você mandaria para sua Edge Function.
  const payload = {
    grant_type: 'refresh_token',
    refresh_token: refresh,
    client_id: 'SEU_CLIENT_ID',
    client_secret: 'SEU_CLIENT_SECRET'
  };
  
  document.getElementById('refresh-output').innerText = 
    "PAYLOAD PARA EDGE FUNCTION:\n" + JSON.stringify(payload, null, 2);
}