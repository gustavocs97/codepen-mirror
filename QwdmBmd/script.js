// Função para forçar um objeto a ter EXATAMENTE a estrutura do JSON 1
function formatToSchema1(item) {
  return {
    aliases: item.aliases || [],
    cover_image_hash: item.cover_image_hash || null,
    executables: item.executables || [],
    hook: item.hook !== undefined ? item.hook : true,
    icon_hash: item.icon_hash || null,
    id: item.id,
    linked_applications: item.linked_applications || [], // Campo exclusivo do modelo 1
    name: item.name || "Unknown",
    overlay: item.overlay !== undefined ? item.overlay : true,
    overlay_compatibility_hook: item.overlay_compatibility_hook || false,
    overlay_methods: null, // Forçado para null como no modelo 1
    overlay_warn: item.overlay_warn || false,
    themes: item.themes || [],
    third_party_skus: item.third_party_skus || []
  };
}

// Funções para mesclar arrays sem gerar duplicatas
function mergeExecutables(arr1, arr2) {
  const map = new Map();
  [...arr1, ...arr2].forEach(exe => {
    // A chave única é o OS + o Nome do executável
    map.set(`${exe.os}-${exe.name}`, exe);
  });
  return Array.from(map.values());
}

function mergeSkus(arr1, arr2) {
  const map = new Map();
  [...arr1, ...arr2].forEach(sku => {
    // A chave única é o Distribuidor + ID
    map.set(`${sku.distributor}-${sku.id}`, sku);
  });
  return Array.from(map.values());
}

function mergeStrings(arr1, arr2) {
  return [...new Set([...arr1, ...arr2])];
}

// Lógica principal ao clicar no botão
document.getElementById('btnMerge').addEventListener('click', () => {
  const baseJsonStr = document.getElementById('baseJson').value;
  const fileInput = document.getElementById('fileInput');

  if (!baseJsonStr) {
    alert("Por favor, cole o JSON base na primeira caixa.");
    return;
  }

  if (!fileInput.files.length) {
    alert("Por favor, selecione o arquivo JSON novo.");
    return;
  }

  // Lendo o JSON Base
  let baseArray = [];
  try {
    baseArray = JSON.parse(baseJsonStr);
  } catch (e) {
    alert("Erro ao ler o JSON Base. Verifique se é um JSON válido.");
    return;
  }

  // Lendo o arquivo enviado
  const file = fileInput.files[0];
  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const newArray = JSON.parse(e.target.result);
      
      // Criar um mapa para os itens base usando o ID
      const baseMap = new Map();
      baseArray.forEach(item => baseMap.set(item.id, item));

      // Processar os itens do JSON novo
      newArray.forEach(newItem => {
        if (baseMap.has(newItem.id)) {
          // Jogo já existe: Mesclar dados!
          const baseItem = baseMap.get(newItem.id);
          
          // Atualiza nomes e imagens se o novo tiver
          baseItem.name = newItem.name || baseItem.name;
          baseItem.cover_image_hash = newItem.cover_image_hash || baseItem.cover_image_hash;
          baseItem.icon_hash = newItem.icon_hash || baseItem.icon_hash;
          
          // Mesclar arrays (junta os do padrão 1 com os novos)
          baseItem.executables = mergeExecutables(baseItem.executables, newItem.executables || []);
          baseItem.third_party_skus = mergeSkus(baseItem.third_party_skus, newItem.third_party_skus || []);
          baseItem.aliases = mergeStrings(baseItem.aliases, newItem.aliases || []);
          baseItem.themes = mergeStrings(baseItem.themes, newItem.themes || []);

        } else {
          // Jogo é novo: Adiciona ele ao mapa
          baseMap.set(newItem.id, newItem);
        }
      });

      // Passa todos os itens pelo formatador para GARANTIR a estrutura do JSON 1
      const finalArray = Array.from(baseMap.values()).map(formatToSchema1);

      // Exibe o resultado
      document.getElementById('resultJson').value = JSON.stringify(finalArray, null, 2);
      
    } catch (err) {
      alert("Erro ao processar o arquivo enviado. Verifique se é um JSON válido.");
      console.error(err);
    }
  };

  reader.readAsText(file);
});

// Botão de copiar
document.getElementById('btnCopy').addEventListener('click', () => {
  const resultText = document.getElementById('resultJson');
  if (resultText.value) {
    resultText.select();
    document.execCommand('copy');
    alert("JSON copiado para a área de transferência!");
  }
});