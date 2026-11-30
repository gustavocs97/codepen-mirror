const LISTA_LOJAS = ["Alegro Sintra", "Almada Forum", "Aqua Portimao Shopping Centre", "Aveiro", "Avenida Sao Joao Da Madeira", "Barreiro B Planet", "Braga Avenida Central", "Braga Parque", "Coimbra", "Estacao Viana", "Forum Castelo Branco", "Forum Coimbra", "Forum Madeira", "Forum Montijo", "Forum Viseu", "Glicinias Plaza", "Guimaraes Shopping", "LA Vie Guarda", "La Vie Funchal", "Lisboa Almirante", "Lisboa Chiado", "Loures Shopping", "Madeira Shopping", "Maia Shopping", "Olhao Algarve Outlet", "Porto Alameda", "Porto Santa Catarina", "Rio Sul Shopping", "Serra Shopping", "Telheiras", "Torres Vedras Arena Shopping", "Ubbo", "Vila Nova de Gaia Republica", "Vila Real Nosso"];

// GRUPO 1: Exatamente as 134 categorias que somam 12.328 resultados
const G1_ITEMS = [
    "Telemóveis - Acessórios", "Apple Watch Acessórios", "Mutimédia - Acessórios", "Tablet Acessórios", "Playstation4 Acessórios", "PC Acessórios", "Wearables Acessórios", "Switch Acessorios", "Apple iPhone Acessórios", "Wii Acessórios", "Playstation5 Acessorios", "Câmaras - Acessórios", "Playstation3Acessórios", "Playstation2 Acessórios", "Playstation4 Consolas", "Switch Consolas", "Xbox 360Acessórios", "PC Comandos Gaming", "Playstation5 Consolas", "Xbox One Acessórios", "Xbox Series Acessorios", "GameCube Acessórios", "Switch 2 Acessorios", "PSP Consolas", "PSP Acessórios", "Xbox One Consolas", "PS Vita Consolas", "PS1 Acessórios", "3DS Acessórios", "3DS Consolas", "DS Acessórios", "MicroConsolas", "PS Vita Acessórios", "Wii-U Acessórios", "Acessórios Imagem", "Xbox Acessórios", "Xbox Consolas", "Playstation3 Consolas", "Xbox Series Consolas", "Playstation2 Consolas", "Switch 2 Consolas", "Xbox 360 Consolas", "DS Consolas", "PS1 Consolas", "Smart Acessórios", "Wii Consolas", "PC Ratos", "Monitores PC", "PC Teclados", "PC Headsets", "Placas Gráficas - PCi-E", "Processadores - Intel", "Wearables - Monitores de Actividade", "Memória - SD Micro", "Memória - Desktop DDR3", "Memória - SD", "NVMe SSDs", "Processadores - AMD", "Memória - Portátil DDR3", "SATA SSDs", "Discos - Pendrive USB", "PC Colunas de Som", "Discos - Portatil 2.5", "Memória - Desktop DDR2", "Memória - Portátil DDR2", "Discos - Externos USB", "Mini PCs", "Discos - SATA", "Discos - Red", "Portáteis - Windows", "Desktops - Windows", "Portáteis - Apple", "Desktops - Apple", "Portáteis - ChromeOS", "SSDs Externos (USB)", "Desktops - ChromeOS", "Desktops - Outros OS", "Memória - Desktop DDR4", "Memória - Portátil DDR4", "Monitores Apple", "Wearables - Smartwatches", "Smart Security", "eReaders", "Smart Lighting", "Smart Home Monitoring", "Smart Ring", "Telemóveis - Android", "Telemóveis - iPhones", "Tablets - Android", "Apple iPad", "Apple Watch", "Tablets Windows", "Telemóveis - Livre", "Telemóveis - Vodafone", "Wearables - Híbridos Smartwatches", "Tablets", "Telemóveis - Windows Phone", "Smart Assistant", "Telemóveis - Optimus", "Telemóveis - TMN", "Wearables", "Auscultadores e Auriculares", "Apple AirPods, EarPods e Auriculares", "Projetores", "Barras De Som", "Televisores LED", "Microfones Profissionais", "Controlador DJ", "Interfaces de Áudio", "Televisores LCD", "Camaras de Video", "Câmaras Digitais", "Câmaras Digitais SLR", "Câmaras - Objetivas", "Câmaras Digitais Compactas", "Robots", "Leitores de TV Multimedia", "Leitores Multimédia", "Trotinetes Elétricas", "Adaptadores sem Fio", "Portáteis - Outros OS", "Home Automation", "GBA Consolas", "DAB & Internet Radios", "Mini+Micro Amplificadores", "Aspirador Robot", "VR Tech", "Navegadores GPS", "PC de Jogos Portátil", "Banda Larga Movel", "Controladores MIDI", "Wii-U Consolas", "GBA Acessórios", "Mega Drive Consolas", "Mega Drive Acessórios", "Memória - Compact Flash", "Apple iPod", "Sintetizadores e Efeitos", "Drives DVD", "Microfones para PC", "Baby Monitor", "Memória - MemoryStick Duo", "Health Monitors", "Routers sem Fio", "Acessórios"
];

const G2_ITEMS = ["Playstation5 Jogos", "Playstation4 Jogos", "Playstation3 Jogos", "Playstation2 Jogos", "PS1 Jogos", "PS Vita Jogos", "PSP Jogos", "Xbox Series Jogos", "Xbox One Jogos", "Xbox Smart Delivery Jogos", "Xbox 360 Jogos", "Xbox Jogos", "Switch Jogos", "Switch 2 Jogos", "Wii Jogos", "Wii-U Jogos", "3DS Jogos", "DS Jogos", "GBA Jogos", "GameCube Jogos", "Mega Drive Jogos", "Mega-CD Jogos", "Mega 32X Jogos", "PC Jogos", "Figuras NFC", "Playstation3 Raridades", "Playstation2 Raridades", "GameCube Raridades", "Xbox Raridades", "Xbox 360 Raridades", "PS1 Raridades", "PSP Raridades", "Wii Raridades", "Blu-Ray Filmes", "Blu-Ray 4K", "Blu-Ray Musica", "Blu-Ray Manga", "Blu-Ray Tv e Documentários", "Blu-Ray Desporto", "Blu-Ray Criancas", "PSP UMD Filmes", "Software - Microsoft", "CeX basics - Cabos", "CeX basics - Energia", "CeX basics - Acessórios Gaming"];

let state = JSON.parse(localStorage.getItem('cex_v4_2')) || null;

if (!state) {
    state = { lojas: {}, cats: {}, preco: 3000 };
    LISTA_LOJAS.forEach(l => state.lojas[l] = 1);
    G1_ITEMS.forEach(c => state.cats[c] = 1);
}

function init() {
    document.getElementById('price').value = state.preco;
    const sList = document.getElementById('storeList');
    LISTA_LOJAS.sort().forEach(l => {
        const isChecked = state.lojas[l] ? 'checked' : '';
        sList.innerHTML += `<label><input type="checkbox" class="chk-s" value="${l}" ${isChecked} onchange="save()"> ${l}</label>`;
    });
    renderCats('catListG1', G1_ITEMS, 'chk-g1');
    renderCats('catListG2', G2_ITEMS, 'chk-g2');
}

function renderCats(id, list, cls) {
    const cont = document.getElementById(id);
    list.forEach(item => {
        const isChecked = state.cats[item] ? 'checked' : '';
        cont.innerHTML += `<label class="item-${id}"><input type="checkbox" class="${cls}" value="${item}" ${isChecked} onchange="save()"> ${item}</label>`;
    });
}

function save() {
    state.preco = document.getElementById('price').value;
    document.querySelectorAll('.chk-s').forEach(i => state.lojas[i.value] = i.checked ? 1 : 0);
    document.querySelectorAll('.chk-g1, .chk-g2').forEach(i => state.cats[i.value] = i.checked ? 1 : 0);
    localStorage.setItem('cex_v4_2', JSON.stringify(state));
}

function bulkGroup(n, val) { document.querySelectorAll('.chk-g'+n).forEach(i => { i.checked = val; }); save(); }
function bulk(type, val) { document.querySelectorAll('.chk-s').forEach(i => { i.checked = val; }); save(); }
function doSearch(n) { 
    const q = document.getElementById('searchG'+n).value.toLowerCase();
    document.querySelectorAll('.item-catListG'+n).forEach(el => el.style.display = el.textContent.toLowerCase().includes(q) ? 'flex' : 'none');
}

// GERAÇÃO DE URL COM TRATAMENTO ESPECIAL PARA + E &
document.getElementById('generate').onclick = () => {
    const s = Array.from(document.querySelectorAll('.chk-s:checked')).map(i => i.value.replace(/ /g, '+'));
    
    const c = Array.from(document.querySelectorAll('.chk-g1:checked, .chk-g2:checked')).map(i => {
        // Primeiro trocamos o + REAL por um código temporário para não o perdermos
        let temp = i.value.replace(/\+/g, '___PLUS___');
        // Trocamos espaços normais por +
        temp = temp.replace(/ /g, '+');
        // Trocamos o & por %26
        temp = temp.replace(/&/g, '%26');
        // Devolvemos o + REAL como %2B (que o site entende como o símbolo +)
        return temp.replace(/___PLUS___/g, '%2B');
    });

    const p = document.getElementById('price').value;
    const url = `https://pt.webuy.com/search?sortBy=prod_cex_pt_price_asc&availability=Dispon%C3%ADvel+em+loja&stores=${s.join('~')}&categoryFriendlyName=${c.join('~')}&sellPrice=:${p}`;
    document.getElementById('output').value = url;
};

function copy() { document.getElementById('output').select(); document.execCommand('copy'); alert("Link Copiado!"); }
function resetAll() { localStorage.removeItem('cex_v4_2'); location.reload(); }

init();