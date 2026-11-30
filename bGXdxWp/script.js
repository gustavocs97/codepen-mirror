function findHomoglyphs() {
    const input = document.getElementById('textInput').value;
    const resultTableBody = document.querySelector('#resultTable tbody');
    resultTableBody.innerHTML = ''; // Limpa os resultados anteriores
    
    input.split('').forEach(char => {
        const alternatives = confusables(char); // Usa a função da biblioteca confusables.js
        if (alternatives.length > 0) {
            alternatives.forEach(alt => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${char}</td>
                    <td>${alt}</td>
                    <td>${getAlphabet(alt)}</td>
                    <td>${getUnicode(alt)}</td>
                `;
                resultTableBody.appendChild(row);
            });
        }
    });
}

function getAlphabet(character) {
    const charCode = character.charCodeAt(0);
    if (charCode >= 0x0410 && charCode <= 0x044F) {
        return 'Cyrillic';
    } else if (charCode >= 0x0370 && charCode <= 0x03FF) {
        return 'Greek';
    }
    return 'Latin/Other';
}

function getUnicode(character) {
    return `U+${character.charCodeAt(0).toString(16).toUpperCase()}`;
}
