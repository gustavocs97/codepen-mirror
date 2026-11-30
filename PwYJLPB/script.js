// Seleciona os elementos
const htmlInput = document.getElementById('html-input');
const cssInput = document.getElementById('css-input');
const jsInput = document.getElementById('js-input');
const importantCheckbox = document.getElementById('important-checkbox');
const generateBtn = document.getElementById('generate-btn');
const outputArea = document.getElementById('output');

// Função para adicionar `!important` a todas as regras CSS
function addImportantToCSS(cssCode) {
  return cssCode.replace(/(;?)(\s*)(})/g, ' !important$1$3');
}

// Função que gera o código HTML final, unindo HTML + CSS + JS
function generateCombinedCode() {
  const htmlCode = htmlInput.value.trim();
  let cssCode = cssInput.value.trim();
  const jsCode = jsInput.value.trim();

  // Verifica se o checkbox foi marcado e aplica `!important` ao CSS, se necessário
  if (importantCheckbox.checked) {
    cssCode = addImportantToCSS(cssCode);
  }

  // Monta o código final
  const finalOutput = 
`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Meu Projeto CodePen Merge</title>
  <style>
${cssCode}
  </style>
</head>
<body>
${htmlCode}

<script>
${jsCode}
</script>
</body>
</html>`;

  // Joga o resultado no textarea de output
  outputArea.value = finalOutput;
}

// Adiciona evento de clique no botão
generateBtn.addEventListener('click', generateCombinedCode);
