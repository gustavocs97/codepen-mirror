const pdfjsLib = window['pdfjs-dist/build/pdf'];
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

const i18n = {
    pt: {
        appTitle: "Processador PDF Sênior",
        download: "Baixar PDF",
        inputHeader: "Base64 Entry",
        clear: "Limpar",
        renderBtn: "Renderizar PDF",
        rotateAll: "Girar Todas",
        emptyState: "Insira um Base64 válido para renderizar",
        page: "Página"
    },
    en: {
        appTitle: "Senior PDF Processor",
        download: "Download PDF",
        inputHeader: "Base64 Entry",
        clear: "Clear",
        renderBtn: "Render PDF",
        rotateAll: "Rotate All",
        emptyState: "Insert a valid Base64 to render",
        page: "Page"
    }
};

let currentPDFBlob = null;
let currentLang = 'pt';

// --- Core Functions ---

async function loadPDF() {
    let base64 = document.getElementById('base64Input').value.trim();
    if (!base64) return;

    // Sanitização de Base64
    if (base64.startsWith('data:')) {
        base64 = base64.split(',')[1];
    }

    try {
        const loadingTask = pdfjsLib.getDocument({ data: atob(base64) });
        const pdf = await loadingTask.promise;
        
        renderAllPages(pdf);
        prepareDownload(base64);
        
        document.getElementById('pdfStats').innerText = `${pdf.numPages} ${i18n[currentLang].page}(s)`;
    } catch (err) {
        alert("Erro: Base64 inválido ou corrompido.");
        console.error(err);
    }
}

async function renderAllPages(pdf) {
    const container = document.getElementById('pdfRenderContainer');
    container.innerHTML = ''; // Clear viewport

    for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale: 1.5 });
        
        // Structure
        const pageWrapper = document.createElement('div');
        pageWrapper.className = 'page-container';
        pageWrapper.dataset.rotation = 0;
        
        const actions = document.createElement('div');
        actions.className = 'page-actions';
        actions.innerHTML = `
            <button class="btn btn-sm btn-outline" onclick="rotateIndividual(this, 90)">
                <i class="fa-solid fa-rotate-right"></i>
            </button>
        `;

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport: viewport }).promise;

        pageWrapper.appendChild(actions);
        pageWrapper.appendChild(canvas);
        container.appendChild(pageWrapper);
    }
}

// --- Transformations ---

function rotateIndividual(btn, deg) {
    const wrapper = btn.closest('.page-container');
    let current = parseInt(wrapper.dataset.rotation) || 0;
    current = (current + deg) % 360;
    wrapper.dataset.rotation = current;
    wrapper.style.transform = `rotate(${current}deg)`;
    
    // Ajuste de margem para não sobrepor outras páginas ao girar 90/270
    const isVertical = Math.abs(current % 180) === 90;
    wrapper.style.margin = isVertical ? '100px 0' : '0';
}

function rotateAll(deg) {
    document.querySelectorAll('.page-container').forEach(el => {
        const btn = el.querySelector('.page-actions button');
        rotateIndividual(btn, deg);
    });
}

// --- Utils ---

function prepareDownload(base64) {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    currentPDFBlob = new Blob([byteArray], { type: 'application/pdf' });
    
    document.getElementById('downloadBtn').disabled = false;
}

function downloadPDF() {
    if (!currentPDFBlob) return;
    const url = URL.createObjectURL(currentPDFBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `documento_${Date.now()}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
}

function changeLanguage(lang) {
    currentLang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        el.innerText = i18n[lang][key];
    });
}

function clearAll() {
    document.getElementById('base64Input').value = '';
    document.getElementById('pdfRenderContainer').innerHTML = `
        <div class="placeholder-msg">
            <i class="fa-solid fa-file-import"></i>
            <p>${i18n[currentLang].emptyState}</p>
        </div>`;
    document.getElementById('downloadBtn').disabled = true;
    currentPDFBlob = null;
}