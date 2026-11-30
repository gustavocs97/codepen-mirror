document.addEventListener('DOMContentLoaded', () => {
    const codeInput = document.getElementById('code');
    const presetsSelect = document.getElementById('presets');
    const convertBtn = document.getElementById('convertBtn');
    const resultArea = document.getElementById('result-area');
    const bookmarkletLink = document.getElementById('bookmarklet');
    const outputUrl = document.getElementById('output-url');
    const copyBtn = document.getElementById('copyBtn');
    const linterStatus = document.getElementById('linter-status');
    const sizeWarning = document.getElementById('size-warning');

    // Funcionalidade 3: Galeria de Presets
    presetsSelect.addEventListener('change', (e) => {
        if (e.target.value) {
            codeInput.value = e.target.value;
            validateCode(); // Força a validação ao carregar o preset
        }
    });

    // Funcionalidade 2: Validador em Tempo Real (Linter básico)
    function validateCode() {
        const code = codeInput.value.trim();
        if (!code) {
            linterStatus.textContent = "Aguardando código...";
            linterStatus.className = "absolute bottom-3 right-4 text-xs font-medium px-2 py-1 rounded bg-slate-800 border border-slate-700 text-slate-400";
            return true;
        }

        try {
            // Tenta criar uma função para checar erros de sintaxe (sem executar o código)
            new Function(code);
            linterStatus.textContent = "✓ Sintaxe Válida";
            linterStatus.className = "absolute bottom-3 right-4 text-xs font-medium px-2 py-1 rounded bg-emerald-900/50 border border-emerald-500/50 text-emerald-400";
            return true;
        } catch (err) {
            linterStatus.textContent = "✕ Erro: " + err.message;
            linterStatus.className = "absolute bottom-3 right-4 text-xs font-medium px-2 py-1 rounded bg-rose-900/50 border border-rose-500/50 text-rose-400";
            return false;
        }
    }

    codeInput.addEventListener('input', validateCode);

    // Funcionalidade 1: Minificador Automático
    function minifyCode(code) {
        return code
            // Remove comentários de bloco /* ... */
            .replace(/\/\*[\s\S]*?\*\//g, '')
            // Remove comentários de linha // ... (ignorando os que fazem parte de URLs como https://)
            .replace(/([^:]|^)\/\/.*/g, '$1')
            // Remove quebras de linha
            .replace(/\n|\r/g, ' ')
            // Remove espaços múltiplos e junta tudo
            .replace(/\s+/g, ' ')
            .trim();
    }

    // Ação Principal: Gerar o Bookmarklet
    convertBtn.addEventListener('click', () => {
        const rawCode = codeInput.value;
        if (!rawCode.trim()) {
            alert("Cole algum código primeiro!");
            return;
        }

        // Minifica e prepara a URL
        const cleanCode = minifyCode(rawCode);
        const finalUrl = `javascript:(function(){${encodeURIComponent(cleanCode)}})();`;

        // Atualiza a UI com os resultados
        bookmarkletLink.href = finalUrl;
        outputUrl.value = finalUrl;
        
        // Verifica o tamanho da URL (Browsers geralmente limitam entre 2k e 5k caracteres)
        const size = finalUrl.length;
        if (size > 2000) {
            sizeWarning.innerHTML = `⚠️ Tamanho: <strong>${size}</strong> caracteres (Pode exceder o limite de alguns navegadores)`;
            sizeWarning.className = "text-xs mt-2 text-right text-amber-400";
        } else {
            sizeWarning.innerHTML = `✓ Tamanho seguro: <strong>${size}</strong> caracteres`;
            sizeWarning.className = "text-xs mt-2 text-right text-emerald-400";
        }

        // Mostra a área de resultados
        resultArea.classList.remove('hidden');
        resultArea.classList.add('animate-fade-in'); // Classe tailwind customizada se quiser configurar no config, ou apenas aparece
    });

    // Funcionalidade 5: Copiar com um clique
    copyBtn.addEventListener('click', () => {
        if (!outputUrl.value) return;
        
        navigator.clipboard.writeText(outputUrl.value).then(() => {
            const originalText = copyBtn.innerText;
            copyBtn.innerText = "✓ Copiado!";
            copyBtn.classList.remove('bg-slate-700', 'hover:bg-slate-600');
            copyBtn.classList.add('bg-emerald-600', 'hover:bg-emerald-500');
            
            setTimeout(() => {
                copyBtn.innerText = originalText;
                copyBtn.classList.remove('bg-emerald-600', 'hover:bg-emerald-500');
                copyBtn.classList.add('bg-slate-700', 'hover:bg-slate-600');
            }, 2000);
        });
    });
});