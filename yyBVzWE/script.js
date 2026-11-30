const fileTypeList = document.getElementById('fileTypeList');
const excludePathList = document.getElementById('excludePathList');
const basePathInput = document.getElementById('basePath');
const searchPatternInput = document.getElementById('searchPattern');
const generatedCommand = document.getElementById('generatedCommand');

// Adicionar extensões de arquivos para excluir
document.getElementById('addFileType').addEventListener('click', () => {
    const fileType = sanitizeInput(document.getElementById('fileType').value);
    if (fileType && !isDuplicate(fileType, fileTypeList)) {
        addItemToList(fileType, fileTypeList, 'fileType');
        document.getElementById('fileType').value = '';
    }
});

// Adicionar caminhos a serem ignorados
document.getElementById('addExcludePath').addEventListener('click', () => {
    const excludePath = sanitizeInput(document.getElementById('excludePath').value);
    if (excludePath && !isDuplicate(excludePath, excludePathList)) {
        addItemToList(excludePath, excludePathList, 'excludePath');
        document.getElementById('excludePath').value = '';
    }
});

// Gerar comando final
document.getElementById('generateCommand').addEventListener('click', () => {
    const basePath = sanitizeInput(basePathInput.value);
    const searchPattern = sanitizeInput(searchPatternInput.value);

    if (!basePath || !searchPattern) {
        alert('Por favor, insira o caminho base e o padrão de busca.');
        return;
    }

    let command = `grep -rwn "${basePath}" -e "${searchPattern}"`;

    // Adicionar exclusões de tipo de arquivo
    fileTypeList.querySelectorAll('li').forEach(item => {
        const fileType = item.getAttribute('data-value');
        if (fileType) {
            command += ` \\\n    --exclude="${fileType}"`;
        }
    });

    // Adicionar exclusões de arquivos ou diretórios
    excludePathList.querySelectorAll('li').forEach(item => {
        const excludePath = item.getAttribute('data-value');
        if (excludePath.endsWith('/')) {
            command += ` \\\n    --exclude-dir="${excludePath}"`; // Diretório
        } else {
            command += ` \\\n    --exclude="${excludePath}"`; // Arquivo
        }
    });

    generatedCommand.value = command;
});

// Função para adicionar itens às listas com botão "Remover"
function addItemToList(value, list, type) {
    const li = document.createElement('li');
    li.textContent = value;
    li.setAttribute('data-value', value);
    li.setAttribute('data-type', type);

    const removeButton = document.createElement('button');
    removeButton.textContent = 'Remover';
    removeButton.style.marginLeft = '10px';
    removeButton.addEventListener('click', () => li.remove());

    li.appendChild(removeButton);
    list.appendChild(li);
}

// Função para sanitizar inputs
function sanitizeInput(value) {
    return value.trim().replace(/\\/g, '/');
}

// Função para verificar duplicados
function isDuplicate(value, list) {
    return Array.from(list.querySelectorAll('li')).some(
        item => item.getAttribute('data-value') === value
    );
}
