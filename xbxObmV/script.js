// JavaScript
function convertName() {
    const input = document.getElementById('inputText').value;
    const lowerCase = document.getElementById('lowerCase').checked;
    const removeSpaces = document.getElementById('removeSpaces').checked;
    const keepExtension = document.getElementById('keepExtension').checked;
    const isUrl = document.getElementById('isUrl').checked;
    
    let filename = input;
    let extension = '';

    // Se for URL, processa de forma diferente
    if (isUrl) {
        try {
            // Remove protocolo (http://, https://, etc)
            filename = filename.replace(/^(https?:\/\/)?(www\.)?/, '');
            
            // Substitui todas as barras por hífens
            filename = filename.replace(/\//g, '-');
            
            // Remove parâmetros de query e fragmentos
            filename = filename.split('?')[0].split('#')[0];
        } catch (e) {
            console.error('Erro ao processar URL:', e);
        }
    }

    // Preservar extensão se necessário
    if (keepExtension) {
        const parts = filename.split('.');
        if (parts.length > 1) {
            extension = '.' + parts.pop();
            filename = parts.join('.');
        }
    }

    // Aplicar transformações
    let sanitized = filename
        // Remove caracteres especiais
        .replace(/[^a-zA-Z0-9\-_.]/g, removeSpaces ? '-' : ' ')
        // Remove múltiplos hífens seguidos
        .replace(/-+/g, '-')
        // Remove hífens no início e fim
        .replace(/^-+|-+$/g, '');

    if (lowerCase) {
        sanitized = sanitized.toLowerCase();
    }

    // Adicionar extensão de volta se existir
    if (extension) {
        sanitized = sanitized + extension.toLowerCase();
    }

    // Limitar tamanho
    sanitized = sanitized.substring(0, 255);

    document.getElementById('outputText').textContent = sanitized;
    document.getElementById('result').style.display = 'block';

    return sanitized;
}

// Função para copiar para o clipboard
function copyToClipboard() {
    const text = document.getElementById('outputText').textContent;
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copiado para a área de transferência!');
    });
}

// Função para mostrar toast notification
function showToast(message) {
    Toastify({
        text: message,
        duration: 2000,
        gravity: "bottom",
        position: "right",
        style: {
            background: "#2563eb",
            borderRadius: "8px",
        }
    }).showToast();
}

// Gerenciamento do histórico
function saveToHistory() {
    const input = document.getElementById('inputText').value;
    const output = document.getElementById('outputText').textContent;
    
    let history = JSON.parse(localStorage.getItem('conversionHistory') || '[]');
    history.unshift({ input, output, timestamp: new Date().toISOString() });
    history = history.slice(0, 10); // Manter apenas os últimos 10 itens
    
    localStorage.setItem('conversionHistory', JSON.stringify(history));
    updateHistoryDisplay();
    showToast('Salvo no histórico!');
}

function updateHistoryDisplay() {
    const history = JSON.parse(localStorage.getItem('conversionHistory') || '[]');
    const historyList = document.getElementById('historyList');
    
    historyList.innerHTML = history.map(item => `
        <div class="history-item fade-in">
            <div>
                <strong>${item.input}</strong> → ${item.output}
            </div>
            <button 
                onclick="useHistoryItem('${item.output}')" 
                class="button button-secondary"
            >
                Usar
            </button>
        </div>
    `).join('');
}

function useHistoryItem(text) {
    document.getElementById('inputText').value = text;
    convertName();
}

// Atalhos de teclado
function handleShortcut(event) {
    // Ctrl + Enter para converter
    if (event.ctrlKey && event.key === 'Enter') {
        convertName();
    }
    // Ctrl + C quando o resultado está focado
    else if (event.ctrlKey && event.key === 'c' && document.activeElement === document.getElementById('outputText')) {
        copyToClipboard();
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    updateHistoryDisplay();
});