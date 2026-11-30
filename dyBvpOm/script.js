let campoContador = 1;

function adicionarCampo() {
    campoContador++;
    const container = document.getElementById('fields-container');

    const div = document.createElement('div');
    div.className = 'input-group';
    const uniqueId = `valor${campoContador}`;
    div.innerHTML = `
        <input type="text" class="label" placeholder="Digite o nome do campo" value="Valor ${campoContador}:">
        <input type="text" id="${uniqueId}">
        <button onclick="copiarValor(this)">Copiar</button>
        <button onclick="removerCampo(this)">Remover</button>
    `;
    container.appendChild(div);
    updateSortable();
}

function removerCampo(button) {
    const div = button.parentElement;
    div.remove();
}

function copiarValor(button) {
    const input = button.previousElementSibling;
    input.select();
    input.setSelectionRange(0, 99999);
    document.execCommand('copy');

    button.classList.add('copied');
    setTimeout(() => button.classList.remove('copied'), 3000);
}

function exportarDados() {
    const fields = document.querySelectorAll('.input-group');
    const data = [];
    fields.forEach(field => {
        const label = field.querySelector('.label').value;
        const value = field.querySelector('input[type="text"]:not(.label)').value;
        data.push({ label, value });
    });

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'dados.json';
    a.click();

    URL.revokeObjectURL(url);
}

function importarDados(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const data = JSON.parse(e.target.result);
        const container = document.getElementById('fields-container');
        container.innerHTML = ''; // Clear existing fields

        data.forEach((item, index) => {
            campoContador = index + 1;
            const div = document.createElement('div');
            div.className = 'input-group';
            const uniqueId = `valor${campoContador}`;
            div.innerHTML = `
                <input type="text" class="label" placeholder="Digite o nome do campo" value="${item.label}">
                <input type="text" id="${uniqueId}" value="${item.value}">
                <button onclick="copiarValor(this)">Copiar</button>
                <button onclick="removerCampo(this)">Remover</button>
            `;
            container.appendChild(div);
        });
        updateSortable();
    };
    reader.readAsText(file);
}

function updateSortable() {
    const container = document.getElementById('fields-container');
    Sortable.create(container, {
        animation: 150,
        ghostClass: 'sortable-ghost'
    });
}

document.addEventListener('DOMContentLoaded', () => {
    updateSortable();
});
