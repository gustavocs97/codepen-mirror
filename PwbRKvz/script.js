// 1. Inicializar o mapa centrado em Portugal Continental
const map = L.map('map').setView([39.6, -8.1], 7);

// Adicionar a camada de mapa escura
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: 'Dados © <a href="https://www.ipma.pt" target="_blank">IPMA, I.P.</a>'
}).addTo(map);

// Variável para guardar a camada do heatmap e podermos limpá-la ao mudar de dia
let camadaHeatmap = null;

// 2. Função chamada pelos botões do HTML
async function carregarMapaIncendio(idDay) {
    const infoTexto = document.getElementById('info-datas');
    infoTexto.innerText = "A ligar à API do IPMA...";

    // Usamos um proxy público para evitar bloqueios de CORS ao testar localmente no browser
    const proxy = "https://cors-anywhere.herokuapp.com/";
    const urlIPMA = `https://api.ipma.pt/open-data/forecast/meteorology/rcm/rcm-d${idDay}.json`;
    
    try {
        // Faz a requisição direta via JS
        const resposta = await fetch(proxy + urlIPMA);
        
        if (!resposta.ok) {
            throw new Error("Erro ao obter resposta da API. Se for erro de CORS, ative o demo em cors-anywhere.herokuapp.com");
        }
        
        const json = await resposta.json();
        
        // Atualiza os textos do ecrã com as datas do JSON recebido
        infoTexto.innerHTML = `Previsão para: <strong>${json.dataPrev}</strong><br><small>Atualizado em: ${json.fileDate}</small>`;

        const pontosHeatmap = [];
        const locais = json.local; // Entra no objeto "local" do teu JSON

        // 3. Percorrer o objeto "local" usando as chaves dos DICOS (0101, 0102, etc.)
        for (const codigoDico in locais) {
            const concelho = locais[codigoDico];
            
            const lat = concelho.latitude;
            const lon = concelho.longitude;
            const rcm = concelho.data.rcm; // Obtém o risco (1 a 5)

            if (lat && lon && rcm) {
                // Conversão para a escala do Leaflet (0.0 a 1.0)
                const intensidade = rcm / 5.0;
                pontosHeatmap.push([lat, lon, intensidade]);
            }
        }

        // 4. Limpar o mapa antes de desenhar o novo dia
        if (camadaHeatmap) {
            map.removeLayer(camadaHeatmap);
        }

        // 5. Criar e adicionar o Heatmap com as cores oficiais
        camadaHeatmap = L.heatLayer(pontosHeatmap, {
            radius: 30,
            blur: 18,
            maxZoom: 8,
            gradient: {
                0.2: '#4caf50', // 1 - Reduzido (Verde)
                0.4: '#ffeb3b', // 2 - Moderado (Amarelo)
                0.6: '#ff9800', // 3 - Elevado (Laranja)
                0.8: '#f44336', // 4 - Muito Elevado (Vermelho)
                1.0: '#9c27b0'  // 5 - Máximo (Roxo)
            }
        }).addTo(map);

    } catch (erro) {
        console.error(erro);
        infoTexto.innerHTML = `<span style="color: #ffc107;">Erro: ${erro.message}</span>`;
    }
}

// 6. Adicionar a legenda estática no canto do mapa
const legenda = L.control({ position: 'bottomright' });
legenda.onAdd = function () {
    const div = L.DomUtil.create('div', 'legend');
    const niveis = [
        { nome: 'Reduzido', cor: '#4caf50' },
        { nome: 'Moderado', cor: '#ffeb3b' },
        { nome: 'Elevado', cor: '#ff9800' },
        { nome: 'Muito Elevado', cor: '#f44336' },
        { nome: 'Máximo', cor: '#9c27b0' }
    ];

    div.innerHTML = '<strong>Índice de Risco</strong><br>';
    niveis.forEach(n => {
        div.innerHTML += `<i style="background: ${n.cor}"></i> ${n.nome}<br>`;
    });
    return div;
};
legenda.addTo(map);