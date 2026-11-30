const stores = ["Maia Shopping", "Porto Santa Catarina", "Vila Nova de Gaia Republica", "Porto Alameda", "Madeira Shopping", "Guimaraes Shopping", "Almada Forum", "Aqua Portimao Shopping Centre", "Forum Coimbra", "Torres Vedras Arena Shopping", "Serra Shopping", "Olhao Algarve Outlet", "Telheiras", "Vila Real Nosso", "Forum Castelo Branco", "Avenida Sao Joao Da Madeira", "Forum Montijo", "Rio Sul Shopping", "Loures Shopping", "Barreiro B Planet", "Lisboa Chiado", "Coimbra", "Glicinias Plaza", "Ubbo", "Estacao Viana", "LA Vie Guarda", "Forum Viseu", "Alegro Sintra", "La Vie Funchal", "Aveiro", "Lisboa Almirante", "Braga Parque", "Forum Madeira", "Braga Avenida Central"];

const categories = ["Figuras NFC", "Telemóveis - Acessórios", "Auscultadores e Auriculares", "PC Ratos", "Apple Watch Acessórios", "Wearables Acessórios", "Tablet Acessórios", "Switch Acessorios", "Processadores - Intel", "Wearables - Smartwatches", "Wii Acessórios", "Apple iPhone Acessórios", "PC Teclados", "Mutimédia - Acessórios", "CeX basics - Cabos", "PC Acessórios", "Wearables - Monitores de Actividade", "PC Headsets", "Memória - SD Micro", "Playstation4 Acessórios", "Playstation2 Acessórios", "Playstation3Acessórios", "Xbox 360Acessórios", "Câmaras - Acessórios", "Memória - Desktop DDR3", "Smart Lighting", "Smart Security", "NVMe SSDs", "Robots", "PC Comandos Gaming", "Adaptadores sem Fio", "Banda Larga Movel", "Leitores de TV Multimedia", "Memória - Portátil DDR3", "Memória - SD", "Playstation5 Acessorios", "Switch 2 Acessorios", "Routers sem Fio", "Camaras de Video", "Discos - Pendrive USB", "Drives DVD", "PSP Acessórios", "SATA SSDs", "Discos - Portatil 2.5", "Memória - Desktop DDR2", "Memória - Portátil DDR2", "PS1 Acessórios", "Placas Gráficas - PCi-E", "Processadores - AMD", "Xbox One Acessórios", "3DS Acessórios", "CeX basics - Energia", "GameCube Acessórios", "PC Colunas de Som", "PS Vita Acessórios", "Smart Home Monitoring", "DS Acessórios", "Discos - Externos USB", "Discos - SATA", "Mini PCs", "Monitores PC", "Navegadores GPS", "Wii-U Acessórios", "Acessórios Imagem", "Apple AirPods, EarPods e Auriculares", "Aspirador Robot", "Barras De Som", "CeX basics - Acessórios Gaming", "Câmaras Digitais", "Discos - Red", "Leitores Multimédia", "MicroConsolas", "Projetores", "VR Tech", "Xbox Acessórios", "Xbox Series Acessorios", "Playstation2 Jogos", "Playstation4 Jogos", "Blu-Ray Filmes", "PC Jogos", "Playstation3 Jogos", "Wii Jogos", "Xbox 360 Jogos", "Switch Jogos", "DS Jogos", "Playstation5 Jogos", "Xbox One Jogos", "PSP Jogos", "Xbox Jogos", "3DS Jogos", "Tablets - Android", "Blu-Ray Musica", "Xbox Smart Delivery Jogos", "Wii-U Jogos", "Mega Drive Jogos", "Blu-Ray Tv e Documentários", "GameCube Jogos", "Blu-Ray 4K", "PSP UMD Filmes", "GBA Jogos", "Telemóveis - Livre", "Telemóveis - Android", "Blu-Ray Manga", "Smart Acessórios", "Switch 2 Jogos", "Telemóveis - Vodafone", "Microfones para PC", "Apple iPad", "Telemóveis - TMN", "Câmaras - Objetivas", "Telemóveis - Optimus", "Blu-Ray Desporto", "Smart Assistant", "Telemóveis - Windows Phone", "Controladores MIDI", "Televisores LED", "Telemóveis - iPhones", "Tablets", "Memória - Desktop DDR4", "Home Automation", "GBA Acessórios", "Baby Monitor", "Playstation3 Raridades", "Health Monitors", "Wearables", "Playstation2 Raridades", "Memória - Portátil DDR4", "Mega 32X Jogos", "Apple iPod", "Memória - Compact Flash", "Mega Drive Acessórios", "GameCube Raridades", "Blu-Ray Criancas", "PS Vita Jogos", "PS1 Jogos", "Xbox Series Jogos", "Tablets+Windows", "Memória - MemoryStick Duo", "Mega-CD Jogos", "Apple Watch", "Mini+Micro Amplificadores", "Xbox Raridades"];

// Preencher as listas no HTML
function populate() {
    const sList = document.getElementById('stores-list');
    const cList = document.getElementById('categories-list');

    stores.forEach(s => {
        sList.innerHTML += `<div class="item"><input type="checkbox" class="store-check" value="${s}"> ${s}</div>`;
    });

    categories.forEach(c => {
        cList.innerHTML += `<div class="item"><input type="checkbox" class="cat-check" value="${c}"> ${c}</div>`;
    });
}

// Alternar Selecionar Todos
function toggleAll(className) {
    const checks = document.getElementsByClassName(className);
    const firstState = !checks[0].checked;
    for (let c of checks) c.checked = firstState;
}

// Gerar URL
document.getElementById('generate').addEventListener('click', () => {
    const price = document.getElementById('price').value;
    const selectedStores = Array.from(document.querySelectorAll('.store-check:checked')).map(i => i.value.replace(/ /g, '+'));
    const selectedCats = Array.from(document.querySelectorAll('.cat-check:checked')).map(i => i.value.replace(/ /g, '+'));

    if (selectedStores.length === 0 || selectedCats.length === 0) {
        alert("Seleciona pelo menos uma loja e uma categoria!");
        return;
    }

    let baseUrl = `https://pt.webuy.com/search?sortBy=prod_cex_pt_price_desc&availability=Dispon%C3%ADvel+em+loja`;
    let storesPart = `&stores=${selectedStores.join('~')}`;
    let catsPart = `&categoryFriendlyName=${selectedCats.join('~')}`;
    let pricePart = `&sellPrice=:${price}`;

    document.getElementById('url-result').value = baseUrl + storesPart + catsPart + pricePart;
});

// Copiar
document.getElementById('copy').addEventListener('click', () => {
    const text = document.getElementById('url-result');
    text.select();
    document.execCommand('copy');
    alert("Copiado!");
});

populate();