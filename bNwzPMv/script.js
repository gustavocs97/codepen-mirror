// Seletores de elementos
const inputArea = document.getElementById('input-text');
const outputField = document.getElementById('output-text');
const copyBtn = document.getElementById('copy-btn');
const clearBtn = document.getElementById('clear-btn');

/**
 * Função principal que emula o filenamify
 * Remove caracteres ilegais, resolve URLs e limpa acentos
 */
function filenamify(text) {
  if (!text) return "";

  let result = text;

  // 1. Lógica filenamify-url: se parecer URL, remove protocolo e domínios iniciais
  result = result.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "");

  // 2. Remove acentos (Normalização Unicode)
  // Transforma "João" em "Joao"
  result = result.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // 3. Remove caracteres proibidos em nomes de arquivos (Windows, Mac, Linux)
  // Inclui: < > : " / \ | ? * e caracteres de controle
  const illegalRe = /[<>:"/\\|?*\x00-\x1F]/g;
  result = result.replace(illegalRe, '-');

  // 4. Substitui espaços, pontos e caracteres especiais por hífens
  result = result.replace(/[\s\t\n]+/g, '-');
  
  // 5. Limpeza final de caracteres não permitidos (deixa apenas letras, números, hífens e pontos)
  result = result.replace(/[^a-zA-Z0-9.\-_]/g, '');

  // 6. Remove excessos de hífens e pontos repetidos
  result = result.replace(/-+/g, '-');
  result = result.replace(/\.+/g, '.');

  // 7. Remove hífens ou pontos das extremidades
  result = result.replace(/^[.-]+|[.-]+$/g, '');

  return result.toLowerCase();
}

// Escuta a digitação em tempo real
inputArea.addEventListener('input', () => {
  outputField.value = filenamify(inputArea.value);
});

// Botão Copiar
copyBtn.addEventListener('click', () => {
  if (!outputField.value) return;
  
  outputField.select();
  document.execCommand('copy');
  
  const originalText = copyBtn.innerText;
  copyBtn.innerText = "Copiado! ✅";
  setTimeout(() => copyBtn.innerText = originalText, 1500);
});

// Botão Limpar
clearBtn.addEventListener('click', () => {
  inputArea.value = "";
  outputField.value = "";
  inputArea.focus();
});