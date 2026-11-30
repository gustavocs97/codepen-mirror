const inputHtml = document.getElementById('inputHtml');
const resultText = document.getElementById('resultText');
const csvContent = document.getElementById('csvContent');
const bookmarkletsContent = document.getElementById('bookmarkletsContent'); 

// Novos botões de Ação
const btnCopyAction = document.getElementById('btnCopyAction');
const btnDownloadAction = document.getElementById('btnDownloadAction');

const tabButtons = document.querySelectorAll('.tab-button');
const languageSelector = document.getElementById('languageSelector');

// Elementos do Layout Principal
const parserTabContent = document.getElementById('parserTabContent');
const timelineTabContent = document.getElementById('timelineTabContent');
const tableTabContent = document.getElementById('tableTabContent'); 
const topTabButtons = document.querySelectorAll('.top-tab-button');

// Elementos da Timeline/Tabela (IDs inalterados, mas agora procurados na Tabela/Container)
const timelineList = document.getElementById('timelineList');
const timelineCount = document.getElementById('timelineCount');
const tableCount = document.getElementById('tableCount'); 
const folderFilter = document.getElementById('folderFilter'); 
const hostnameFilter = document.getElementById('hostnameFilter'); 
const categoryFilter = document.getElementById('categoryFilter'); 
const titleSearchFilter = document.getElementById('titleSearchFilter'); 
const urlSearchFilter = document.getElementById('urlSearchFilter'); 
const regexSearchFilter = document.getElementById('regexSearchFilter'); 
const clearTimelineFiltersBtn = document.getElementById('clearTimelineFilters');


// Controles de Filtro/Sanitização 
const darkModeToggle = document.getElementById('darkModeToggle');
const filterCheckbox = document.getElementById('filterBookmarklets'); 
const keepFullPathCheckbox = document.getElementById('keepFullPath'); 
const removeEmojisCheckbox = document.getElementById('removeEmojis');
const removeCommasCheckbox = document.getElementById('removeCommas');
const escapeQuotesCheckbox = document.getElementById('escapeQuotes');

let currentFormat = 'txt'; 
let currentLang = 'pt-BR'; 
let parsedLinksData = [];       // Todos os links processados (fonte)
let filteredLinksData = [];     // Links filtrados (usados para Timeline/Tabela/Download)

// Variáveis de estado para a ordenação da Tabela
let currentSortColumn = 'addDate';
let currentSortDirection = 'desc';


// --- Dicionário de Traduções (ATUALIZADO para XLSX nativo) ---

const translations = {
    'pt-BR': {
        pageTitle: "Extrator de Bookmarks Robusto (V4.0)",
        mainHeader: "Extrator e Visualizador de Bookmarks (para Exportação Chrome) 📂",
        darkModeToggle: "Modo Escuro",
        inputHeader: "1. HTML Original (Input)",
        inputPlaceholder: "Cole aqui o conteúdo do arquivo bookmarks.html...",
        inputCountSuffix: "total (HREF=\"*\")",
        controlsHeader: "2. Controles",
        loadFileInputLabel: "Carregar Arquivo (.html):",
        folderSeparatorLabel: "Separador de Pastas:",
        folderSeparatorInfo: "Padrão: \"_\". Use \"-\", \"/\" etc.",
        keepFullPathLabel: "Manter caminho completo para pastas", 
        sanitizationHeader: "Filtros e Sanitização (Marcado = Ação Ativa):",
        filterBookmarkletsLabel: "Ocultar Bookmarklets (`javascript:`) do Output",
        removeEmojisLabel: "Remover Emojis (e.g. 😃) do Título",
        removeCommasLabel: "Sanitizar Vírgulas (`,` -> `;`) do Título",
        escapeQuotesLabel: "Escapar Aspas Duplas (`\"`) do Título",
        btnProcess: "PROCESSAR E GERAR LISTA",
        btnClear: "Limpar Tudo",
        infoText: "O conteúdo do arquivo carregado preencherá o painel à esquerda. O resultado final aparecerá no painel à direita.",
        outputHeader: "3. Resultado Processado",
        // Botões de Ação
        copyButton: "Copiar",
        downloadButton: "Download",
        xlsxTab: "XLSX (Nativo)", // Título da Aba ALTERADO
        bookmarkletsTab: "BOOKMARKLETS JS (Special)", 
        outputPlaceholder: "O resultado aparecerá aqui...",
        alertFileLoaded: (filename) => `Arquivo "${filename}" carregado! Clique em 'Processar'.`,
        alertDownloadStarted: "Download iniciado! O arquivo pode ser aberto no Excel/Planilhas.",
        alertCopied: (format) => `Conteúdo (${format.toUpperCase()}) copiado para a área de transferência!`,
        alertNoHtml: "Por favor, cole o HTML ou faça o upload do arquivo primeiro.",
        alertNoPapa: "Erro: A biblioteca Papa Parse (CDN) não foi carregada. Verifique o arquivo HTML.",
        bookmarkletsNotFound: "Nenhum bookmarklet (`javascript:`) encontrado no arquivo HTML.",
        filtered: (count) => ` (${count} filtrados)`,
        difference: (count) => ` (diferença de ${count} vs. Input)`,
        // Textos da Timeline
        timelineHeader: "Timeline de Bookmarks",
        folderFilterLabel: "Filtrar por Pasta:",
        hostnameFilterLabel: "Host Puro (Domínio/Subdomínio):",
        categoryFilterLabel: "Esquemas Especiais (non-web):", 
        titleSearchLabel: "Pesquisa por Título (Palavras-chave):",
        urlSearchLabel: "Pesquisa por URL (Texto):",
        regexSearchLabel: "Pesquisa por Regex (Padrão):",
        clearTimelineFilters: "Limpar Filtros",
        allFolders: "Todas as Pastas",
        allHosts: "Todos os Hosts",
        allCategories: "Todas as Categorias", 
        timelinePlaceholder: "Cole e processe o HTML na aba \"Parser\" para gerar a Timeline.",
        timelineCount: (count) => `${count} links exibidos.`,
        timelineNoResults: "Nenhum link encontrado com os filtros atuais.",
        dateFormat: 'DD/MM/YYYY - HH:mm:ss', 
        // Textos da Tabela (HTML Simples)
        tableTab: "📊 Tabela", 
        tableHeader: "Tabela de Dados Processados (Com Filtros e Ordenação)", 
        tableCountText: (count) => `${count} links.`, 
        tablePlaceholder: "Cole e processe o HTML na aba \"Parser\" para gerar a Tabela.", 
        tableColTitle: "Título",
        tableColUrl: "URL",
        tableColDate: "Adicionado em",
        tableColFolder: "Pasta",
    },
    'en': {
        pageTitle: "Robust Bookmarks Extractor (V4.0)",
        mainHeader: "Bookmarks Extractor and Viewer (for Chrome Export) 📂",
        darkModeToggle: "Dark Mode",
        inputHeader: "1. Original HTML (Input)",
        inputPlaceholder: "Paste the content of the bookmarks.html file here...",
        inputCountSuffix: "total (HREF=\"*\")",
        controlsHeader: "2. Controls",
        loadFileInputLabel: "Load File (.html):",
        folderSeparatorLabel: "Folder Separator:",
        folderSeparatorInfo: "Default: \"_\". Use \"-\", \"/\" etc.",
        keepFullPathLabel: "Keep full path for folders", 
        sanitizationHeader: "Filters and Sanitization (Checked = Active Action):",
        filterBookmarkletsLabel: "Hide Bookmarklets (`javascript:`) from Output",
        removeEmojisLabel: "Remove Emojis (e.g. 😃) from Title",
        removeCommasLabel: "Sanitize Commas (`,` -> `;`) in Title",
        escapeQuotesLabel: "Escape Double Quotes (`\"`) in Title",
        btnProcess: "PROCESS AND GENERATE LIST",
        btnClear: "Clear All",
        infoText: "The loaded file content will fill the left panel. The final result will appear in the right panel.",
        outputHeader: "3. Processed Result",
        // Botões de Ação
        copyButton: "Copy",
        downloadButton: "Download",
        xlsxTab: "XLSX (Native)", // Título da Aba ALTERADO
        bookmarkletsTab: "BOOKMARKLETS JS (Special)", 
        outputPlaceholder: "The result will appear here...",
        alertFileLoaded: (filename) => `File "${filename}" loaded! Click 'Process'.`,
        alertDownloadStarted: "Download started! The file can be opened in Excel/Sheets.",
        alertCopied: (format) => `Content (${format.toUpperCase()}) copied to clipboard!`,
        alertNoHtml: "Please paste the HTML or upload the file first.",
        alertNoPapa: "Error: Papa Parse library (CDN) failed to load. Check your HTML file.",
        bookmarkletsNotFound: "No bookmarklets (`javascript:`) found in the HTML file.",
        filtered: (count) => ` (${count} filtered)`,
        difference: (count) => ` (difference of ${count} vs. Input)`,
        // Textos da Timeline
        timelineHeader: "Bookmarks Timeline",
        folderFilterLabel: "Filter by Folder:",
        hostnameFilterLabel: "Clean Host (Domain/Subdomain):",
        categoryFilterLabel: "Special Schemes (non-web):", 
        titleSearchLabel: "Search by Title (Keywords):",
        urlSearchLabel: "Search by URL (Text):",
        regexSearchLabel: "Search by Regex (Pattern):",
        clearTimelineFilters: "Clear Filters",
        allFolders: "All Folders",
        allHosts: "All Hosts",
        allCategories: "All Categories", 
        timelinePlaceholder: "Paste and process HTML on the \"Parser\" tab to generate the Timeline.",
        timelineCount: (count) => `${count} links displayed.`,
        timelineNoResults: "No links found with the current filters.",
        dateFormat: 'MM/DD/YYYY - HH:mm:ss', 
        // Textos da Tabela (HTML Simples)
        tableTab: "📊 Table", 
        tableHeader: "Processed Data Table (With Filters and Sorting)", 
        tableCountText: (count) => `${count} links.`, 
        tablePlaceholder: "Paste and process HTML on the \"Parser\" tab to generate the Table.", 
        tableColTitle: "Title",
        tableColUrl: "URL",
        tableColDate: "Added on",
        tableColFolder: "Folder",
    }
};

// --- Funções Auxiliares (Host e Data) ---

function getCleanHost(url) {
    if (!url || typeof url !== 'string') {
        return 'URL_INVALIDA';
    }
    const specialMatch = url.match(/^([a-z0-9]+:)/i);
    if (specialMatch && specialMatch[1]) {
        const protocol = specialMatch[1].toLowerCase().slice(0, -1);
        if (!protocol.startsWith('http')) { 
            return protocol.toUpperCase();
        }
    }
    try {
        const urlObj = new URL(url.startsWith('http') ? url : 'http://' + url); 
        let host = urlObj.hostname;
        if (host.startsWith('www.')) {
            host = host.slice(4);
        }
        return host.toLowerCase();
    } catch (e) {
        return 'URL_INVALIDA';
    }
}

function unixToHumanDate(unixTimestamp) {
    if (!unixTimestamp) return 'N/A';
    const date = new Date(unixTimestamp * 1000);
    const t = translations[currentLang];
    const format = t.dateFormat; 
    const pad = (n) => n < 10 ? '0' + n : n;
    const YY = date.getFullYear();
    const MM = pad(date.getMonth() + 1);
    const DD = pad(date.getDate());
    const HH = pad(date.getHours());
    const mm = pad(date.getMinutes());
    const SS = pad(date.getSeconds());
    let humanDate = format
        .replace('YYYY', YY)
        .replace('YY', String(YY).slice(-2))
        .replace('MM', MM)
        .replace('DD', DD)
        .replace('HH', HH)
        .replace('mm', mm)
        .replace('ss', SS);
    return humanDate;
}

// --- Funções da Timeline e Tabela ---

function populateTimelineFilters() {
    const t = translations[currentLang];
    
    const folders = new Set();
    const regularHosts = new Set(); 
    const specialCategories = new Set(); 
    
    // Popula as opções de filtro com base nos dados BRUTOS processados
    parsedLinksData.forEach(link => {
        if (link.folderPath) folders.add(link.folderPath);
        
        if (link.cleanHost) {
            if (link.cleanHost.toUpperCase() === link.cleanHost) {
                specialCategories.add(link.cleanHost);
            } else {
                regularHosts.add(link.cleanHost);
            }
        }
    });

    const populateMultiSelect = (selectElement, optionsArray, allText) => {
        const currentValues = Array.from(selectElement.selectedOptions).map(opt => opt.value);
        
        selectElement.innerHTML = `<option value="">${allText}</option>`;
        
        optionsArray.sort().forEach(option => {
            const opt = document.createElement('option');
            opt.value = option;
            opt.textContent = option;
            
            if (currentValues.includes(option)) {
                 opt.selected = true;
            }
            
            selectElement.appendChild(opt);
        });
    };

    populateMultiSelect(folderFilter, Array.from(folders), t.allFolders);
    populateMultiSelect(hostnameFilter, Array.from(regularHosts), t.allHosts);
    populateMultiSelect(categoryFilter, Array.from(specialCategories), t.allCategories); 
}

/**
 * Filtra os dados com base nos filtros da Tabela.
 */
function applyTimelineFilters() { 
    const t = translations[currentLang];
    
    const selectedFolders = Array.from(folderFilter.selectedOptions)
        .map(option => option.value)
        .filter(value => value !== ""); 

    const selectedHosts = Array.from(hostnameFilter.selectedOptions)
        .map(option => option.value)
        .filter(value => value !== ""); 
        
    const selectedCategories = Array.from(categoryFilter.selectedOptions) 
        .map(option => option.value)
        .filter(value => value !== ""); 
    
    const titleSearchText = titleSearchFilter.value.trim().toLowerCase();
    const urlSearchText = urlSearchFilter.value.trim().toLowerCase();
    const regexSearchText = regexSearchFilter.value.trim();
    
    const shouldFilterBookmarklets = filterCheckbox.checked; // NOVO: Captura o estado do filtro do Parser

    let generalRegex = null;

    if (regexSearchText) {
        try {
            generalRegex = new RegExp(regexSearchText, 'i');
        } catch (e) {
            generalRegex = null;
        }
    }
    
    // 1. Aplica todos os filtros (incluindo o filtro de bookmarklets do Parser)
    filteredLinksData = parsedLinksData.filter(link => { 
        
        // 0. FILTRO DE BOOKMARKLETS DA ABA PARSER (sempre aplicado no data set visível)
        if (shouldFilterBookmarklets && link.cleanHost === 'JAVASCRIPT') {
            return false;
        }

        // Excluir links sem data de adição válida (para a Timeline/Tabela)
        if (link.addDate === 0) {
            return false;
        }
        
        // 1. Filtrar por Pasta
        if (selectedFolders.length > 0 && !selectedFolders.includes(link.folderPath)) {
            return false;
        }
        
        // 2. Filtrar por Host Puro OU Categoria 
        const isHostSelected = selectedHosts.length > 0;
        const isCategorySelected = selectedCategories.length > 0;
        const linkIsSpecial = link.cleanHost.toUpperCase() === link.cleanHost;
        
        if (isHostSelected || isCategorySelected) {
            if (linkIsSpecial) {
                if (isCategorySelected && !selectedCategories.includes(link.cleanHost)) return false;
                if (!isCategorySelected) return false; 
            } else {
                if (isHostSelected && !selectedHosts.includes(link.cleanHost)) return false;
                if (!isHostSelected) return false; 
            }
        }

        // --- FILTROS DE PESQUISA (AND/CUMULATIVO) ---
        
        const title = link.title || '';
        const url = link.url || '';
        
        // 3. Pesquisa por Título (Texto Simples - AND)
        if (titleSearchText && !title.toLowerCase().includes(titleSearchText)) {
            return false;
        }

        // 4. Pesquisa por URL (Texto Simples - AND)
        if (urlSearchText && !url.toLowerCase().includes(urlSearchText)) {
            return false;
        }
        
        // 5. Pesquisa por Regex (Aplicada ao Título OU URL - AND)
        if (generalRegex) {
             if (!generalRegex.test(title) && !generalRegex.test(url)) {
                 return false;
             }
        }
        
        return true;
    });
    
    // 2. Atualiza os renders e outputs com os dados filtrados
    renderTimeline(filteredLinksData);
    renderDataTable(filteredLinksData);
    updateOutputContents(filteredLinksData);
}


function renderTimeline(linksToRender) {
    const t = translations[currentLang];
    
    // Links na Timeline são ordenados por data de adição (mais recentes primeiro)
    const sortedLinks = [...linksToRender].sort((a, b) => b.addDate - a.addDate); 
    
    timelineList.innerHTML = ''; 
    
    if (sortedLinks.length === 0) {
        timelineCount.textContent = t.timelineNoResults;
        const li = document.createElement('li');
        li.className = 'timeline-item-placeholder';
        li.textContent = t.timelineNoResults;
        timelineList.appendChild(li);
        return;
    }
    
    sortedLinks.forEach(link => {
        const li = document.createElement('li');
        li.className = 'timeline-item';
        
        const date = document.createElement('div');
        date.className = 'timeline-date';
        date.textContent = unixToHumanDate(link.addDate); 
        li.appendChild(date);
        
        const title = document.createElement('p');
        title.className = 'timeline-title';
        title.textContent = link.title || '(Sem Título)';
        li.appendChild(title);
        
        const url = document.createElement('a');
        url.className = 'timeline-url';
        url.href = link.url;
        url.target = '_blank';
        
        const displayHost = link.cleanHost.toUpperCase();
        url.textContent = `${displayHost} | ${link.url}`;
        
        li.appendChild(url);
        
        if (link.folderPath) {
            const folder = document.createElement('div');
            folder.className = 'timeline-folder';
            folder.textContent = link.folderPath;
            li.appendChild(folder);
        }
        
        timelineList.appendChild(li);
    });
    
    timelineCount.textContent = t.timelineCount(sortedLinks.length);
}

/**
 * Renderiza o HTML da Tabela Simples e aplica a ordenação atual.
 */
function renderDataTable(linksToRender) {
    const t = translations[currentLang];
    const dataTableContainer = document.getElementById('dataTable');
    
    // 1. Aplica a ordenação atual (Cria cópia para ordenar)
    const sortedLinks = [...linksToRender].sort((a, b) => {
        const aVal = a[currentSortColumn];
        const bVal = b[currentSortColumn];
        
        let comparison = 0;
        if (currentSortColumn === 'addDate') {
            // Ordenação numérica para data
            comparison = (aVal || 0) - (bVal || 0); 
        } else {
            // Ordenação alfabética (case-insensitive) para strings
            comparison = String(aVal || '').toLowerCase().localeCompare(String(bVal || '').toLowerCase());
        }

        return currentSortDirection === 'asc' ? comparison : -comparison;
    });

    // 2. Renderiza o HTML da Tabela
    let tableHTML = `
        <table class="simple-data-table">
            <thead>
                <tr>
                    <th data-field="title" class="${currentSortColumn === 'title' ? currentSortDirection : ''}">${t.tableColTitle}</th>
                    <th data-field="url" class="${currentSortColumn === 'url' ? currentSortDirection : ''}">${t.tableColUrl}</th>
                    <th data-field="addDate" class="${currentSortColumn === 'addDate' ? currentSortDirection : ''}">${t.tableColDate}</th>
                    <th data-field="folderPath" class="${currentSortColumn === 'folderPath' ? currentSortDirection : ''}">${t.tableColFolder}</th>
                </tr>
            </thead>
            <tbody>
    `;

    if (sortedLinks.length === 0) {
        tableHTML += `
            <tr>
                <td colspan="4" class="no-results-placeholder">${t.timelineNoResults}</td>
            </tr>
        `;
    } else {
        sortedLinks.forEach(link => {
            tableHTML += `
                <tr>
                    <td>${link.title || '(Sem Título)'}</td>
                    <td><a href="${link.url}" target="_blank">${link.url}</a></td>
                    <td>${unixToHumanDate(link.addDate)}</td>
                    <td>${link.folderPath || 'N/A'}</td>
                </tr>
            `;
        });
    }

    tableHTML += `
            </tbody>
        </table>
    `;
    
    dataTableContainer.innerHTML = tableHTML;
    tableCount.textContent = t.tableCountText(sortedLinks.length);

    // 3. Adiciona Listeners de Ordenação (se a tabela foi recriada)
    dataTableContainer.querySelectorAll('th[data-field]').forEach(header => {
        // Remove listener antigo para evitar duplicação (embora o innerHTML resolva a maioria)
        header.removeEventListener('click', handleTableSort); 
        header.addEventListener('click', handleTableSort);    
    });
}

function handleTableSort(event) {
    const header = event.target;
    const newSortColumn = header.dataset.field;
            
    if (currentSortColumn === newSortColumn) {
        currentSortDirection = currentSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortColumn = newSortColumn;
        // 'addDate' (Data) sempre começa em 'desc' (mais recente)
        currentSortDirection = (newSortColumn === 'addDate') ? 'desc' : 'asc'; 
    }
    
    // Re-renderiza a tabela com a nova ordenação (usa filteredLinksData)
    renderDataTable(filteredLinksData); 
}


function clearTimelineFilters() {
    const t = translations[currentLang];
    
    Array.from(folderFilter.options).forEach(opt => opt.selected = false);
    Array.from(hostnameFilter.options).forEach(opt => opt.selected = false);
    Array.from(categoryFilter.options).forEach(opt => opt.selected = false); 
    
    titleSearchFilter.value = "";
    urlSearchFilter.value = "";
    regexSearchFilter.value = "";
    
    // Aplica os filtros (agora vazios) para atualizar Timeline e Tabela
    applyTimelineFilters();
}

// --- Funções de UI ---

// ... (setLanguage, toggleDarkMode, checkSystemPreference, removeEmojis) ... (Inalteradas)
function setLanguage(lang) {
    const t = translations[lang];
    if (!t) return;
    
    const inputCountSpan = document.getElementById('inputCount');
    const outputCountSpan = document.getElementById('count');

    const currentInputCount = inputCountSpan ? inputCountSpan.textContent.split(' ')[0] : '0'; 
    const currentOutputContent = outputCountSpan ? outputCountSpan.textContent : '0'; 
    
    currentLang = lang; 

    // 1. Atualiza Input Header e restaura o número + novo sufixo de idioma
    document.getElementById('inputHeader').innerHTML = `${t.inputHeader} <span class="input-count" id="inputCount">${currentInputCount} ${t.inputCountSuffix}</span>`;
    
    // 2. Atualiza Output Header e restaura o conteúdo completo
    document.getElementById('outputHeader').innerHTML = `${t.outputHeader} (<span id="count">${currentOutputContent}</span>)`;
    
    // Atualiza headers e placeholders
    document.getElementById('mainHeader').textContent = t.mainHeader;
    document.getElementById('controlsHeader').textContent = t.controlsHeader;
    document.getElementById('inputHtml').placeholder = t.inputPlaceholder;
    document.getElementById('resultText').placeholder = t.outputPlaceholder;
    document.getElementById('timelineHeader').textContent = t.timelineHeader;
    document.getElementById('tableHeader').textContent = t.tableHeader; 

    
    // Atualiza rótulos de filtro da Tabela (movidos)
    document.getElementById('folderFilterLabel').textContent = t.folderFilterLabel;
    document.getElementById('hostnameFilterLabel').textContent = t.hostnameFilterLabel;
    document.getElementById('categoryFilterLabel').textContent = t.categoryFilterLabel; 
    document.getElementById('titleSearchLabel').textContent = t.titleSearchLabel;
    document.getElementById('urlSearchLabel').textContent = t.urlSearchLabel;
    document.getElementById('regexSearchLabel').textContent = t.regexSearchLabel;
    
    // Atualiza placeholders de pesquisa
    titleSearchFilter.placeholder = lang === 'pt-BR' ? "ex: python" : "e.g. python";
    urlSearchFilter.placeholder = lang === 'pt-BR' ? "ex: github.com/user" : "e.g. github.com/user";
    regexSearchFilter.placeholder = lang === 'pt-BR' ? "ex: /(js|css)\\d+/i" : "e.g. /(js|css)\\d+/i";


    // Atualizar textos com data-key
    document.querySelectorAll('[data-key]').forEach(element => {
        const key = element.getAttribute('data-key');
        if (t[key] && typeof t[key] === 'string') {
            element.textContent = t[key];
        }
    });

    // Atualizar placeholders/opções de filtro (se vazios ou padrões)
    if(folderFilter.options.length > 0) {
        folderFilter.options[0].textContent = t.allFolders;
    }
    if(hostnameFilter.options.length > 0) {
        hostnameFilter.options[0].textContent = t.allHosts;
    }
    if(categoryFilter.options.length > 0) { 
        categoryFilter.options[0].textContent = t.allCategories;
    }


    // Re-renderiza a timeline/tabela para atualizar textos e datas
    if(parsedLinksData.length > 0) {
        // A função applyTimelineFilters é suficiente para atualizar ambas
        applyTimelineFilters(); 
    } else {
        timelineCount.textContent = t.timelineCount(0);
        renderDataTable([]); // Para exibir o placeholder em outro idioma
    }

    // Re-renderiza o botão Dark Mode
    const isDarkMode = document.body.classList.contains('dark-mode');
    darkModeToggle.textContent = isDarkMode ? 
        (currentLang === 'pt-BR' ? 'Modo Claro' : 'Light Mode') : 
        t.darkModeToggle;
        
    updateActionButtonVisibilityAndText();
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    setLanguage(currentLang);
}

function checkSystemPreference() {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.body.classList.add('dark-mode');
    }
}

function removeEmojis(str) {
    return str.replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{2300}-\u{23FF}\u{2B50}\u{2B06}\u{2B07}\u{2934}\u{2935}\u{2B50}\u{2B06}\u{2B07}\u{2934}\u{2935}]/gu, '');
}


/**
 * Gerencia a troca entre as abas principais (Parser, Timeline, Tabela).
 */
function handleTopTabSwitch(event) {
    const newTab = event.target.dataset.tab;
    
    topTabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    parserTabContent.style.display = 'none';
    timelineTabContent.style.display = 'none';
    tableTabContent.style.display = 'none'; 

    if (newTab === 'parser') {
        parserTabContent.style.display = 'block';
    } else if (newTab === 'timeline') {
        timelineTabContent.style.display = 'block';
        if (parsedLinksData.length > 0) {
            // Apenas renderiza, os filtros já foram aplicados na Tabela/applyTimelineFilters
            renderTimeline(filteredLinksData); 
        } else {
            renderTimeline([]);
        }
    } else if (newTab === 'table') { 
        tableTabContent.style.display = 'block';
        if (parsedLinksData.length > 0) {
             // Garante que os filtros sejam aplicados e a Tabela/Timeline sejam renderizadas
            populateTimelineFilters();
            applyTimelineFilters(); 
        } else {
            renderDataTable([]);
        }
    }
}

/**
 * Gerencia a visibilidade e o texto dos botões Copy/Download
 * na coluna de Output com base na aba (TXT, CSV, XLSX, BOOKMARKLETS).
 */
function updateActionButtonVisibilityAndText() {
    const t = translations[currentLang];
    
    btnCopyAction.style.display = 'block';
    btnDownloadAction.style.display = 'block';

    if (currentFormat === 'txt') {
        btnCopyAction.textContent = `${t.copyButton} TXT`;
        btnDownloadAction.textContent = `${t.downloadButton} TXT`;
        btnDownloadAction.dataset.actionType = 'downloadTxt';
        btnCopyAction.dataset.actionType = 'copyTxt';
        
    } else if (currentFormat === 'csv') {
        btnCopyAction.textContent = `${t.copyButton} CSV`;
        btnDownloadAction.textContent = `${t.downloadButton} CSV`; 
        btnDownloadAction.dataset.actionType = 'downloadCsv';
        btnCopyAction.dataset.actionType = 'copyCsv';
        
    } else if (currentFormat === 'xlsx') {
        // Download XLSX NATIVO
        btnCopyAction.textContent = `${t.copyButton} CSV`; // Copiar é o CSV subjacente
        btnDownloadAction.textContent = `${t.downloadButton} XLSX`; 
        btnDownloadAction.dataset.actionType = 'downloadXlsx';
        btnCopyAction.dataset.actionType = 'copyCsv';
        
    } else if (currentFormat === 'bookmarklets') {
        btnCopyAction.textContent = `${t.copyButton} BOOKMARKLETS JS`;
        btnDownloadAction.textContent = `${t.downloadButton} JS`;
        btnDownloadAction.dataset.actionType = 'downloadJs';
        btnCopyAction.dataset.actionType = 'copyJs';
    }
}

function handleTabSwitch(event) {
    const newFormat = event.target.dataset.format;
    
    tabButtons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    currentFormat = newFormat;
    
    if (newFormat === 'txt') {
        resultText.value = resultText.dataset.txtContent || '';
    } else if (newFormat === 'csv' || newFormat === 'xlsx') {
        resultText.value = csvContent.value;
    } else if (newFormat === 'bookmarklets') {
        resultText.value = bookmarkletsContent.value;
    }
    
    updateActionButtonVisibilityAndText(); 
    resultText.scrollTop = 0; 
}

/**
 * Recria o conteúdo dos textareas de Output (TXT e CSV) com base nos dados filtrados.
 * @param {Array<Object>} data - O array de links filtrados.
 */
function updateOutputContents(data) {
    const shouldRemoveEmojis = removeEmojisCheckbox.checked;
    const shouldRemoveCommas = removeCommasCheckbox.checked;
    const shouldEscapeQuotes = escapeQuotesCheckbox.checked;

    let txtOutput = "";
    let csvData = []; 
    let bookmarkletsOutput = "";
    const t = translations[currentLang];

    data.forEach(item => {
        const originalUrl = item.url; 
        let safeTitle = item.title;

        // Aplica sanitização de título
        if (shouldRemoveEmojis) {
            safeTitle = removeEmojis(safeTitle);
        }
        if (shouldRemoveCommas) {
            safeTitle = safeTitle.replace(/,/g, ';'); 
        }
        if (shouldEscapeQuotes) {
            safeTitle = safeTitle.replace(/"/g, '""'); 
        }
        
        const originalFolder = item.folderPath;

        // 1. Output TXT
        txtOutput += `url = ${item.url}\n`;
        txtOutput += `website name = ${safeTitle}\n`; 
        txtOutput += `add date = ${item.addDate || 'N/A'}\n`;
        txtOutput += `folder name = ${item.folderPath}\n\n`;
        
        // 2. Output CSV
        csvData.push({
            "url": originalUrl,      
            "website name": safeTitle, 
            "add date": item.addDate || 'N/A',
            "folder name": originalFolder 
        });
        
        // 3. Output Bookmarklets (se for um bookmarklet)
        if (item.cleanHost === 'JAVASCRIPT') {
            bookmarkletsOutput += `url = ${item.url}\n`;
            bookmarkletsOutput += `website name = ${item.title}\n`;
            bookmarkletsOutput += `add date = ${item.addDate || 'N/A'}\n`;
            bookmarkletsOutput += `folder name = ${item.folderPath}\n\n`;
        }
    });

    // Gera CSV (com PapaParse)
    const finalCsv = Papa.unparse(csvData, { 
        header: true,
        encoding: "utf8" 
    });
    
    resultText.dataset.txtContent = txtOutput; 
    csvContent.value = finalCsv;    
    bookmarkletsContent.value = bookmarkletsOutput || t.bookmarkletsNotFound; 
    
    // Se a aba atual é TXT/CSV/XLSX/BOOKMARKLETS, atualiza o textarea visível
    if (currentFormat === 'txt') {
        resultText.value = txtOutput;
    } else if (currentFormat === 'csv' || currentFormat === 'xlsx') {
        resultText.value = finalCsv;
    } else if (currentFormat === 'bookmarklets') {
        resultText.value = bookmarkletsContent.value;
    }
    
    resultText.scrollTop = 0;
}

/**
 * Gera e baixa o arquivo XLSX nativo com base nos dados filtrados (SheetJS).
 * @param {Array<Object>} data - O array de links filtrados.
 */
function generateXLSX(data) {
    const t = translations[currentLang];
    
    if (typeof XLSX === 'undefined') {
        alert("Erro: A biblioteca SheetJS (XLSX) não foi carregada. Verifique o arquivo HTML.");
        return;
    }
    
    // Transforma os dados no formato adequado para o XLSX
    const dataForSheet = data.map(item => {
        let safeTitle = item.title;
        if (removeEmojisCheckbox.checked) {
            safeTitle = removeEmojis(safeTitle);
        }
        // Usamos as colunas finais para o XLSX
        return {
            "URL": item.url,
            "Website Name": safeTitle,
            "Add Date (UNIX)": item.addDate || 'N/A', 
            "Folder Name": item.folderPath
        };
    });
    
    const ws = XLSX.utils.json_to_sheet(dataForSheet);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bookmarks");

    XLSX.writeFile(wb, "bookmarks_filtered.xlsx");

    alert(t.alertDownloadStarted.replace('CSV', 'XLSX'));
}


/**
 * Lógica unificada para os botões de Copiar e Download.
 */
function handleAction(event) {
    const t = translations[currentLang];
    const actionType = event.target.dataset.actionType;
    
    if (actionType.startsWith('copy')) {
        resultText.select();
        document.execCommand('copy');
        alert(t.alertCopied(actionType.slice(4)));
        return;
    }

    if (actionType === 'downloadTxt') {
        downloadFile(resultText.dataset.txtContent, 'bookmarks_filtered.txt', 'text/plain;charset=utf-8;');
        alert(t.alertDownloadStarted.replace('CSV', 'TXT'));
    } else if (actionType === 'downloadCsv') {
        // Download do CSV puro (filtrado)
        const data = '\uFEFF' + csvContent.value; 
        const filename = 'bookmarks_filtered.csv'; 
        const mime = 'text/csv;charset=utf-8;';
        
        downloadFile(data, filename, mime);
        alert(t.alertDownloadStarted);
    } else if (actionType === 'downloadXlsx') {
        // Download XLSX nativo (filtrado)
        generateXLSX(filteredLinksData);
        // O alerta é dado dentro de generateXLSX
    } else if (actionType === 'downloadJs') {
        downloadFile(bookmarkletsContent.value, 'bookmarklets_filtered.js', 'application/javascript;charset=utf-8;');
        alert(t.alertDownloadStarted.replace('CSV', 'JS'));
    }
}

function downloadFile(data, filename, mimeType) {
    const blob = new Blob([data], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function clearAll() {
    const t = translations[currentLang];

    inputHtml.value = '';
    fileInput.value = ''; 
    resultText.value = '';
    csvContent.value = '';
    bookmarkletsContent.value = ''; 
    resultText.dataset.txtContent = ''; 
    
    document.getElementById('count').textContent = '0';
    document.getElementById('inputCount').textContent = `0 ${t.inputCountSuffix}`; 
    
    parsedLinksData = []; 
    filteredLinksData = []; // Limpa o array de dados filtrados
    clearTimelineFilters(); 
    
    // Volta para a aba Parser e TXT
    document.querySelector('.top-tab-button[data-tab="parser"]').click();
    document.querySelector('.tab-button[data-format="txt"]').click(); 
    
    // Zera a Tabela/Timeline
    renderDataTable([]);
    renderTimeline([]);

    // Garante que os filtros da timeline sejam resetados visualmente e funcionalmente
    populateTimelineFilters(); 
}

function handleFileUpload(event) {
    const t = translations[currentLang];
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            inputHtml.value = e.target.result;
            alert(t.alertFileLoaded(file.name));
        };
        reader.readAsText(file, 'UTF-8');
    }
}


// --- Lógica de Processamento Principal ---

function processBookmarks() {
    const t = translations[currentLang];
    
    if (typeof Papa === 'undefined') {
        alert(t.alertNoPapa);
        return;
    }
    
    const rawHtml = inputHtml.value;
    const separator = document.getElementById('folderSeparator').value.trim() || '_'; 
    
    const shouldKeepFullPath = keepFullPathCheckbox.checked; 
    const shouldFilter = filterCheckbox.checked; 
    
    if (!rawHtml.trim()) {
        alert(t.alertNoHtml);
        return;
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(rawHtml, "text/html");
    const allLinks = Array.from(doc.querySelectorAll('a'));
    
    const totalLinksFound = allLinks.length; 
    const inputCountSpan = document.getElementById('inputCount');
    inputCountSpan.textContent = `${totalLinksFound} ${t.inputCountSuffix}`; 

    parsedLinksData = []; 
    let bookmarkletsFoundForCount = 0;

    allLinks.forEach(a => {
        const url = a.getAttribute('href'); 
        let title = a.textContent.trim();
        const addDateRaw = a.getAttribute('add_date');
        const addDate = parseInt(addDateRaw, 10) || 0; 
        
        let folderPath = getFullPath(a, separator); 
        
        if (!shouldKeepFullPath && folderPath) {
            const parts = folderPath.split(separator).filter(p => p.trim() !== '');
            if (parts.length > 0) {
                folderPath = parts[parts.length - 1];
            } else {
                folderPath = '';
            }
        }
        
        const cleanHost = getCleanHost(url); 
        
        title = title.replace(/(\r\n|\n|\r|\t)/gm, " ").replace(/\s\s+/g, ' ').trim(); 

        // Armazena TODOS os links (incluindo bookmarklets) na fonte de dados principal
        parsedLinksData.push({ url, title, addDate, folderPath, cleanHost });
        
        if (cleanHost === 'JAVASCRIPT') {
             bookmarkletsFoundForCount++;
        }
    });

    
    // 1. Popula as opções de filtro com base nos dados brutos.
    populateTimelineFilters(); 
    // 2. Aplica os filtros (que por padrão aplicará o filtro de bookmarklets e os outros filtros vazios)
    applyTimelineFilters(); 
    
    
    // Calcula a contagem de links que entrariam no output principal (links web + bookies se não filtrado)
    const linksWebAndBookies = parsedLinksData.filter(item => item.cleanHost !== 'JAVASCRIPT' || !shouldFilter).length;
    
    let outputCountText = linksWebAndBookies.toString();
    
    if (shouldFilter && bookmarkletsFoundForCount > 0) {
        outputCountText = linksWebAndBookies.toString() + t.filtered(bookmarkletsFoundForCount);
    } else if (linksWebAndBookies < totalLinksFound) {
        outputCountText = linksWebAndBookies.toString() + t.difference(totalLinksFound - linksWebAndBookies);
    }
    
    document.getElementById('count').textContent = outputCountText; 
    
    document.querySelector(`.tab-button[data-format="${currentFormat}"]`).click();

    inputHtml.scrollTop = 0;
}


// --- LÓGICA DE EXTRAÇÃO DE PASTA (inalterada) ---

function getFullPath(element, separator) {
    let folders = [];
    let currentElement = element.parentElement;

    while (currentElement) {
        if (currentElement.tagName === 'DL') {
            const folderName = findHeaderForDL(currentElement);
            
            if (folderName) {
                let cleanName = folderName.trim().replace(/(\r\n|\n|\r|\t)/gm, " ").replace(/\s\s+/g, ' ').trim().replace(/[:>]/g, '');
                if (cleanName) {
                    folders.unshift(cleanName);
                }
            }
        }
        currentElement = currentElement.parentElement;
    }

    return folders.join(separator);
}

function findHeaderForDL(dlNode) {
    let sibling = dlNode.previousSibling;
    
    while (sibling) {
        if (sibling.nodeType === 1) {	
            
            if (sibling.tagName === 'DT') {
                const h3 = sibling.querySelector('h3');
                if (h3) return h3.textContent;
            }
            
            if (sibling.tagName === 'H3') {
                return sibling.textContent;
            }
        }
        
        sibling = sibling.previousSibling;
    }
    
    const parent = dlNode.parentElement;
    if (parent && parent.tagName === 'DT') {
        const h3 = parent.querySelector('h3');
        if (h3) return h3.textContent;
    }

    return null;
}

// --- Inicialização ---
document.addEventListener('DOMContentLoaded', () => {
    
    setLanguage(currentLang);
    checkSystemPreference(); 
    
    // Adiciona listeners de UI
    document.getElementById('btnProcess').addEventListener('click', processBookmarks);
    document.getElementById('btnClear').addEventListener('click', clearAll);
    document.getElementById('fileInput').addEventListener('change', handleFileUpload);
    
    // Listeners dos novos botões de Ação
    btnCopyAction.addEventListener('click', handleAction);
    btnDownloadAction.addEventListener('click', handleAction);
    
    tabButtons.forEach(button => button.addEventListener('click', handleTabSwitch));
    darkModeToggle.addEventListener('click', toggleDarkMode); 
    languageSelector.addEventListener('change', (e) => setLanguage(e.target.value)); 
    
    // Listeners da Top Navbar
    topTabButtons.forEach(button => button.addEventListener('click', handleTopTabSwitch));

    // Listeners dos filtros da Tabela (MOVIDOS)
    // Eles chamam applyTimelineFilters, que atualiza a Tabela e a Timeline.
    const filterElements = [
        folderFilter, hostnameFilter, categoryFilter, titleSearchFilter, urlSearchFilter, regexSearchFilter
    ];
    filterElements.forEach(el => el.addEventListener('change', applyTimelineFilters));
    titleSearchFilter.addEventListener('input', applyTimelineFilters); 
    urlSearchFilter.addEventListener('input', applyTimelineFilters);
    regexSearchFilter.addEventListener('input', applyTimelineFilters);
    clearTimelineFiltersBtn.addEventListener('click', clearTimelineFilters);
    
    // Listener para o filtro de bookmarklets (na aba Parser)
    filterCheckbox.addEventListener('change', applyTimelineFilters); 
    
    // Força a ativação da aba Parser e TXT no início
    document.querySelector('.top-tab-button[data-tab="parser"]').click();
    document.querySelector('.tab-button[data-format="txt"]').click();
    
    // Renderiza a tabela inicial vazia
    renderDataTable([]); 
});