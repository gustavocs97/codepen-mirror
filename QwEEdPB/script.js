// A lista completa que você extraiu (abreviada aqui, mas o código percorre tudo)
const allKeys = ["KEY_ESC", "KEY_1", "KEY_2", "KEY_TAB", "KEY_ENTER", "KEY_LEFTCTRL", "KEY_LEFTSHIFT", "KEY_SPACE", "KEY_MUTE", "KEY_VOLUMEUP", "KEY_VOLUMEDOWN"]; 
// Dica: No seu CodePen, você pode colar todos os nomes do seu grep aqui.

const mouseConfig = [
  { id: 0, label: "BOTÃO ESQUERDO" },
  { id: 1, label: "BOTÃO DIREITO" },
  { id: 2, label: "CLIQUE SCROLL" },
  { id: 9, label: "G9 (CIMA)" },
  { id: 10, label: "G10 (BAIXO)" },
  { id: 4, label: "G4 (LATERAL FRONT)" },
  { id: 7, label: "G7 (VOLTAR)" },
  { id: 8, label: "G8 (AVANÇAR)" }
];

// Popular lista de teclas
const keysContainer = document.getElementById('keys-list');
allKeys.forEach(k => {
    const div = document.createElement('div');
    div.className = 'block';
    div.textContent = k;
    div.dataset.key = k;
    keysContainer.appendChild(div);
});

// Criar Slots
const slotsContainer = document.getElementById('slots-container');
mouseConfig.forEach(conf => {
    const div = document.createElement('div');
    div.className = 'slot';
    div.id = `slot-${conf.id}`;
    div.dataset.label = conf.label;
    slotsContainer.appendChild(div);
    
    new Sortable(div, { group: 'shared', animation: 150 });
});

// Inicializar Drag lateral
new Sortable(document.getElementById('keys-list'), { group: { name: 'shared', pull: 'clone', put: false }, sort: false });
new Sortable(document.getElementById('macros-list'), { group: { name: 'shared', pull: 'clone', put: false }, sort: false });

function generateIni() {
    let output = "; Perfil Gerado via Ratbegger GUI\nusb report rate=1000\ndefault resolution profile=1\nactive resolution profile=1\n";
    
    mouseConfig.forEach(conf => {
        const slot = document.getElementById(`slot-${conf.id}`);
        const dropped = slot.querySelector('.block');
        if(dropped) {
            output += `button ${conf.id}=${dropped.dataset.key}\n`;
        }
    });

    // Download do arquivo
    const blob = new Blob([output], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'produtividade_principal.ini';
    a.click();
}