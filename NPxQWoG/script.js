let inputEditor, outputEditor;

// Inicializa Monaco Editor
require.config({ paths: { vs: 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' }});

require(['vs/editor/editor.main'], function() {
    inputEditor = monaco.editor.create(document.getElementById('inputEditor'), {
        value: '',
        language: 'json',
        theme: 'vs-dark',
        automaticLayout: true,
        minimap: { enabled: false },
        formatOnPaste: true,
        formatOnType: true
    });

    outputEditor = monaco.editor.create(document.getElementById('outputEditor'), {
        value: '',
        language: 'json',
        theme: 'vs-dark',
        automaticLayout: true,
        minimap: { enabled: false },
        readOnly: true
    });
});

// Função de truncate usando Lodash
function truncateJSON(obj, maxItems, options = {}) {
    const { addEllipsis = false, preserveTypes = true } = options;

    return _.cloneDeepWith(obj, (value) => {
        if (_.isArray(value)) {
            const truncated = _.take(value, maxItems);
            if (addEllipsis && value.length > maxItems) {
                return [...truncated.map(item => truncateJSON(item, maxItems, options)), '...'];
            }
            return truncated.map(item => truncateJSON(item, maxItems, options));
        }
        
        if (_.isPlainObject(value)) {
            return _.mapValues(value, v => truncateJSON(v, maxItems, options));
        }

        return undefined; // Deixa lodash copiar o valor
    });
}

// Toast notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `show ${type}`;
    
    setTimeout(() => {
        toast.className = '';
    }, 3000);
}

// Atualizar stats
function updateStats(original, truncated) {
    const originalSize = JSON.stringify(original).length;
    const truncatedSize = JSON.stringify(truncated).length;
    const reduction = ((1 - truncatedSize / originalSize) * 100).toFixed(1);
    
    document.getElementById('stats').textContent = 
        `Redução: ${reduction}% | ${(originalSize / 1024).toFixed(2)}KB → ${(truncatedSize / 1024).toFixed(2)}KB`;
}

// Eventos
document.getElementById('truncateBtn').addEventListener('click', () => {
    try {
        const input = inputEditor.getValue().trim();
        if (!input) {
            showToast('Cole um JSON primeiro!', 'error');
            return;
        }

        const data = JSON.parse(input);
        const maxItems = parseInt(document.getElementById('maxItems').value) || 2;
        const addEllipsis = document.getElementById('addEllipsis').checked;
        const preserveTypes = document.getElementById('preserveTypes').checked;

        const result = truncateJSON(data, maxItems, { addEllipsis, preserveTypes });
        
        outputEditor.setValue(JSON.stringify(result, null, 2));
        updateStats(data, result);
        showToast('✅ JSON truncado com sucesso!');
    } catch (error) {
        showToast(`❌ Erro: ${error.message}`, 'error');
    }
});

document.getElementById('copyBtn').addEventListener('click', () => {
    const output = outputEditor.getValue();
    if (!output) {
        showToast('Nada para copiar!', 'error');
        return;
    }
    navigator.clipboard.writeText(output);
    showToast('📋 Copiado!');
});

document.getElementById('downloadBtn').addEventListener('click', () => {
    const output = outputEditor.getValue();
    if (!output) {
        showToast('Nada para baixar!', 'error');
        return;
    }
    const blob = new Blob([output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `truncated-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('💾 Download iniciado!');
});

document.getElementById('clearBtn').addEventListener('click', () => {
    inputEditor.setValue('');
    outputEditor.setValue('');
    document.getElementById('stats').textContent = '';
});

document.getElementById('loadSample').addEventListener('click', () => {
    const sample = {
        users: _.times(50, i => ({ id: i, name: `User ${i}`, email: `user${i}@example.com` })),
        products: _.times(100, i => ({ id: i, title: `Product ${i}`, price: _.random(10, 1000) })),
        nested: {
            deep: {
                array: _.times(30, i => ({ value: i }))
            }
        }
    };
    inputEditor.setValue(JSON.stringify(sample, null, 2));
    showToast('📦 Exemplo carregado!');
});