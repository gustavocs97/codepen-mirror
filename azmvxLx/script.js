let allStars = [];
let filteredStars = [];
let visibleCount = 50;
let fuse;

// Cores para as linguagens (GitHub Style)
const LANG_COLORS = {
    'JavaScript': '#f1e05a', 'Python': '#3572A5', 'TypeScript': '#3178c6',
    'HTML': '#e34c26', 'Rust': '#dea584', 'Go': '#00ADD8', 'C++': '#f34b7d'
};

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    initApp();
});

function initApp() {
    const fileInput = document.getElementById('file-input');
    
    fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (ev) => {
            allStars = JSON.parse(ev.target.result);
            
            // Inicializa Fuse.js para busca aproximada
            fuse = new Fuse(allStars, {
                keys: ['repo.name', 'repo.full_name', 'repo.description', 'repo.owner.login'],
                threshold: 0.3
            });

            document.getElementById('upload-screen').classList.add('hidden');
            document.getElementById('dashboard').classList.remove('hidden');
            
            setupLanguageFilters();
            updateDashboard();
        };
        reader.readAsText(file);
    };

    // Filtros
    document.getElementById('search-input').oninput = debounce(() => updateDashboard(), 300);
    document.getElementById('star-range').oninput = (e) => {
        document.getElementById('star-val').innerText = `${(e.target.value / 1000).toFixed(0)}k+`;
        updateDashboard();
    };
    document.getElementById('load-more-btn').onclick = () => {
        visibleCount += 100;
        renderRepoList();
    };
}

function updateDashboard() {
    const query = document.getElementById('search-input').value;
    const minStars = parseInt(document.getElementById('star-range').value);
    const activeLangs = Array.from(document.querySelectorAll('.lang-tag.active')).map(t => t.dataset.lang);

    // Filtragem Lógica
    filteredStars = query ? fuse.search(query).map(r => r.item) : allStars;
    
    filteredStars = filteredStars.filter(item => {
        const matchStars = item.repo.stargazers_count >= minStars;
        const matchLang = activeLangs.length === 0 || activeLangs.includes(item.repo.language);
        return matchStars && matchLang;
    });

    // Ordenar pela data do star (mais recentes primeiro)
    filteredStars.sort((a, b) => new Date(b.starred_at) - new Date(a.starred_at));

    visibleCount = 50;
    renderStats();
    renderCharts();
    renderRepoList();
    lucide.createIcons();
}

function renderRepoList() {
    const container = document.getElementById('repo-list');
    const items = filteredStars.slice(0, visibleCount);
    
    document.getElementById('results-count').innerText = `${filteredStars.length} itens encontrados`;
    
    container.innerHTML = items.map((item, idx) => `
        <div class="p-6 hover:bg-slate-800/30 transition-all group item-animate" style="animation-delay: ${idx * 0.02}s">
            <div class="flex items-start gap-4">
                <img src="${item.repo.owner.avatar_url}" class="w-10 h-10 rounded-lg bg-slate-800">
                <div class="flex-1">
                    <div class="flex justify-between items-start">
                        <a href="${item.repo.html_url}" target="_blank" class="text-blue-400 font-bold hover:underline text-lg">
                            ${item.repo.full_name}
                        </a>
                        <span class="text-xs text-slate-500 font-mono">${dayjs(item.starred_at).format('DD MMM YYYY')}</span>
                    </div>
                    <p class="text-slate-400 text-sm mt-1 mb-4 line-clamp-2">${item.repo.description || 'Sem descrição.'}</p>
                    <div class="flex items-center gap-6">
                        <div class="flex items-center gap-1.5">
                            <span class="w-3 h-3 rounded-full" style="background: ${LANG_COLORS[item.repo.language] || '#8b949e'}"></span>
                            <span class="text-xs font-medium">${item.repo.language || 'Plain Text'}</span>
                        </div>
                        <div class="flex items-center gap-1 text-yellow-500">
                            <i data-lucide="star" class="w-3.5 h-3.5 fill-current"></i>
                            <span class="text-xs font-bold">${item.repo.stargazers_count.toLocaleString()}</span>
                        </div>
                        <div class="flex items-center gap-1 text-slate-500">
                            <i data-lucide="git-fork" class="w-3.5 h-3.5"></i>
                            <span class="text-xs">${item.repo.forks_count.toLocaleString()}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    document.getElementById('load-more-container').classList.toggle('hidden', visibleCount >= filteredStars.length);
}

function renderStats() {
    const totalStars = filteredStars.reduce((acc, curr) => acc + curr.repo.stargazers_count, 0);
    const langs = new Set(filteredStars.map(i => i.repo.language).filter(Boolean));
    
    document.getElementById('stat-total').innerText = filteredStars.length.toLocaleString();
    document.getElementById('stat-langs').innerText = langs.size;
    document.getElementById('stat-stars-sum').innerText = (totalStars / 1000000).toFixed(1) + 'M';
    
    // Cálculo de dias de atividade (diff entre primeiro e último star)
    if(filteredStars.length > 0) {
        const dates = filteredStars.map(i => dayjs(i.starred_at));
        const diff = dayjs(dates[0]).diff(dates[dates.length-1], 'day');
        document.getElementById('stat-days').innerText = Math.abs(diff);
    }
}

function setupLanguageFilters() {
    const counts = {};
    allStars.forEach(i => { if(i.repo.language) counts[i.repo.language] = (counts[i.repo.language] || 0) + 1; });
    
    const sortedLangs = Object.entries(counts).sort((a,b) => b[1]-a[1]);
    const container = document.getElementById('lang-tags');
    
    container.innerHTML = sortedLangs.map(([name, count]) => `
        <button class="lang-tag px-3 py-1.5 rounded-full text-xs font-medium text-slate-400 bg-slate-800/50" data-lang="${name}">
            ${name} <span class="ml-1 opacity-50">${count}</span>
        </button>
    `).join('');

    document.querySelectorAll('.lang-tag').forEach(btn => {
        btn.onclick = () => {
            btn.classList.toggle('active');
            updateDashboard();
        };
    });
}

function renderCharts() {
    // 1. Chart Linguagens (Top 10)
    const langCounts = {};
    filteredStars.forEach(i => { if(i.repo.language) langCounts[i.repo.language] = (langCounts[i.repo.language] || 0) + 1; });
    const topLangs = Object.entries(langCounts).sort((a,b) => b[1]-a[1]).slice(0, 10);

    const langOptions = {
        chart: { type: 'bar', height: '100%', toolbar: {show: false}, foreColor: '#64748b' },
        series: [{ name: 'Repos', data: topLangs.map(l => l[1]) }],
        plotOptions: { bar: { borderRadius: 4, horizontal: true } },
        xaxis: { categories: topLangs.map(l => l[0]) },
        colors: ['#2563eb'],
        grid: { borderColor: '#1e293b' }
    };

    const containerLangs = document.querySelector("#chart-languages");
    containerLangs.innerHTML = "";
    new ApexCharts(containerLangs, langOptions).render();

    // 2. Chart Crescimento (Acumulado por Mês)
    const timeline = {};
    filteredStars.forEach(i => {
        const month = dayjs(i.starred_at).format('YYYY-MM');
        timeline[month] = (timeline[month] || 0) + 1;
    });

    const timeOptions = {
        chart: { type: 'area', height: '100%', toolbar: {show: false}, sparkline: {enabled: false}, foreColor: '#64748b' },
        stroke: { curve: 'smooth', width: 2 },
        series: [{ name: 'Stars Dados', data: Object.values(timeline).reverse() }],
        xaxis: { categories: Object.keys(timeline).reverse(), labels: {show: false} },
        colors: ['#10b981'],
        fill: { type: 'gradient', gradient: { shadeIntensity: 1, opacityFrom: 0.4, opacityTo: 0 } },
        grid: { borderColor: '#1e293b' }
    };

    const containerTime = document.querySelector("#chart-timeline");
    containerTime.innerHTML = "";
    new ApexCharts(containerTime, timeOptions).render();
}

function debounce(func, timeout = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => { func.apply(this, args); }, timeout);
    };
}