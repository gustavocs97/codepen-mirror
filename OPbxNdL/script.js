/**
 * ========================================================================
 * CALENGINE ENGINE CORE ARCHITECTURE
 * ========================================================================
 * Motor reativo assíncrono modular. 
 * Gerencia a sincronização bidirecional entre inputs do DOM e Payloads JSON para IA.
 */

(function () {
  'use strict';

  // ==========================================
  // CONFIGURAÇÃO DO ESTADO GLOBAL
  // ==========================================
  const state = {
    eventData: {
      title: '',
      description: '',
      location: '',
      start: '',
      end: ''
    },
    activeTab: 'form-mode'
  };

  // Mapeamento de Elementos do DOM
  const DOM = {
    form: document.getElementById('calendar-form'),
    inputTitle: document.getElementById('event-title'),
    inputDesc: document.getElementById('event-desc'),
    inputLocation: document.getElementById('event-location'),
    inputStart: document.getElementById('event-start'),
    inputEnd: document.getElementById('event-end'),
    jsonIO: document.getElementById('json-io'),
    jsonFeedback: document.getElementById('json-feedback'),
    btnPrefill: document.getElementById('btn-prefill'), // <-- ADICIONE ESTA LINHA    
    btnGenerate: document.getElementById('btn-generate'),
    btnClear: document.getElementById('btn-clear'),
    urlOutput: document.getElementById('url-output'),
    htmlOutput: document.getElementById('html-output'),
    markdownOutput: document.getElementById('markdown-output'),
    livePreviewBtn: document.getElementById('live-preview-btn'),
    tabBtns: document.querySelectorAll('.tab-btn'),
    tabContents: document.querySelectorAll('.tab-content'),
    copyBtns: document.querySelectorAll('.btn-copy')
  };

  // ==========================================
  // UTILS & FORMATADORES DE DATA
  // ==========================================
  



  /**
   * Popula o estado com dados de exemplo (Mock Data) para testes
   */
  function populateExample() {
    state.eventData = {
      title: "Sync de IA & Revisão de Arquitetura Cyberpunk",
      description: "Reunião de alinhamento para validar a injeção de JSON bidirecional e discutir os próximos passos da interface. \n\nPauta:\n- Teste de carga\n- Acessibilidade do Dark Mode\n- Integração com agentes autônomos",
      location: "https://meet.google.com/xyz-cyber-hub",
      start: "2026-06-15T14:30",
      end: "2026-06-15T16:00"
    };
    
    // Atualiza o Formulário e o JSON visualmente
    syncStateToForm();
    updateJsonViewFromState();
    
    // Opcional: Já gera os links automaticamente para mostrar o app em ação
    generateCalendarLinks();
  }






  /**
   * Converte string de datetime local (HTML5) para formato ISO 8601 sem caracteres especiais
   * Exigido pela URI de renderização de templates do Google Calendar.
   * Entrada: "2026-05-26T14:30" -> Saída: "20260526T143000Z" (Tratando como UTC ou Local Limpo)
   */
  function formatToGoogleDate(dateStr) {
    if (!dateStr) return '';
    const cleanStr = dateStr.replace(/[:\-]/g, ''); // Remove separadores de data/hora
    return cleanStr + '00Z'; // Adiciona segundos e flag de UTC
  }

  /**
   * Inverso: Tenta converter do formato compacto do Google Calendar de volta para o padrão HTML5 local
   */
  function formatFromGoogleDate(googleDateStr) {
    if (!googleDateStr || googleDateStr.length < 11) return '';
    const y = googleDateStr.substring(0, 4);
    const m = googleDateStr.substring(4, 6);
    const d = googleDateStr.substring(6, 8);
    const h = googleDateStr.substring(9, 11);
    const min = googleDateStr.substring(11, 13);
    return `${y}-${m}-${d}T${h}:${min}`;
  }

  // ==========================================
  // MÓDULO LOGÍCO CENTRAL (ENGINE)
  // ==========================================

  /**
   * Sincroniza os dados coletados do Formulário Visual para o Objeto de Estado
   */
  function syncFormToState() {
    state.eventData.title = DOM.inputTitle.value;
    state.eventData.description = DOM.inputDesc.value;
    state.eventData.location = DOM.inputLocation.value;
    state.eventData.start = DOM.inputStart.value;
    state.eventData.end = DOM.inputEnd.value;
    
    updateJsonViewFromState();
  }

  /**
   * Sincroniza os dados do Objeto de Estado de volta para o Formulário Visual
   */
  function syncStateToForm() {
    DOM.inputTitle.value = state.eventData.title || '';
    DOM.inputDesc.value = state.eventData.description || '';
    DOM.inputLocation.value = state.eventData.location || '';
    DOM.inputStart.value = state.eventData.start || '';
    DOM.inputEnd.value = state.eventData.end || '';
  }

  /**
   * Escreve o estado no bloco JSON da IA estruturado
   */
  function updateJsonViewFromState() {
    DOM.jsonIO.value = JSON.stringify(state.eventData, null, 2);
  }

  /**
   * Valida e lê a estrutura JSON fornecida (Ideal para fluxos de IA)
   */
  function handleJsonInput() {
    try {
      const rawValue = DOM.jsonIO.value.trim();
      if (!rawValue) return;

      const parsed = JSON.parse(rawValue);
      DOM.jsonFeedback.textContent = ''; // Limpa mensagens de erro caso passe

      // Mapeia chaves suportadas normalizando formatos
      state.eventData.title = parsed.title || parsed.titulo || '';
      state.eventData.description = parsed.description || parsed.descricao || '';
      state.eventData.location = parsed.location || parsed.localizacao || '';
      
      // Valida chaves e corrige formatação de data caso venha cru do Google Calendar
      let startVal = parsed.start || parsed.inicio || '';
      let endVal = parsed.end || parsed.fim || '';
      
      state.eventData.start = startVal.includes('-') ? startVal : formatFromGoogleDate(startVal);
      state.eventData.end = endVal.includes('-') ? endVal : formatFromGoogleDate(endVal);

      syncStateToForm();
    } catch (e) {
      DOM.jsonFeedback.textContent = 'Erro de Sintaxe: JSON inválido para a estrutura da Engine.';
    }
  }

  /**
   * Processador de URLs: Constrói a estrutura parametrizada final
   */
  function generateCalendarLinks() {
    // Validação de segurança básica antes do processamento
    if (!state.eventData.title || !state.eventData.start || !state.eventData.end) {
      alert('Atenção: Os campos "Título", "Data de Início" e "Término" são obrigatórios para linkagem.');
      return;
    }

    const baseUrl = 'https://www.google.com/calendar/render';
    
    // Serialização limpa usando URLSearchParams (Evita falhas de escape de string)
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: state.eventData.title,
      details: state.eventData.description,
      location: state.eventData.location,
      dates: `${formatToGoogleDate(state.eventData.start)}/${formatToGoogleDate(state.eventData.end)}`
    });

    const finalUrl = `${baseUrl}?${params.toString()}`;

    // População reativa das saídas de dados
    DOM.urlOutput.value = finalUrl;
    DOM.htmlOutput.value = `<a href="${finalUrl}" target="_blank" rel="noopener">Adicionar "${state.eventData.title}" ao meu Google Calendar</a>`;
    DOM.markdownOutput.value = `[Adicionar ${state.eventData.title} ao Google Calendar](${finalUrl})`;

    // Destrava botão de teste/preview em tempo real
    DOM.livePreviewBtn.href = finalUrl;
    DOM.livePreviewBtn.classList.remove('disabled');
  }

  /**
   * Reseta toda a aplicação limpando a memória de estados e DOM
   */
  function clearApp() {
    DOM.form.reset();
    DOM.jsonFeedback.textContent = '';
    
    state.eventData = { title: '', description: '', location: '', start: '', end: '' };
    
    updateJsonViewFromState();
    
    DOM.urlOutput.value = '';
    DOM.htmlOutput.value = '';
    DOM.markdownOutput.value = '';
    DOM.livePreviewBtn.href = '#';
    DOM.livePreviewBtn.classList.add('disabled');
  }

  // ==========================================
  // CONTROLLER DE EVENTOS (LISTENERS)
  // ==========================================
  
  function initListeners() {
    // Escuta em tempo real as mudanças no formulário
    DOM.form.addEventListener('input', syncFormToState);
    
    // Escuta em tempo real mudanças no JSON editável da IA
    DOM.jsonIO.addEventListener('input', handleJsonInput);
    
    // Botão de preencher exemplo    
    DOM.btnPrefill.addEventListener('click', populateExample); // <-- ADICIONE ESTA LINHA

    // Botões principais de controle operacional
    DOM.btnGenerate.addEventListener('click', () => {
      // Sincronização de última hora dependendo de qual aba está ativa
      if (state.activeTab === 'json-mode') handleJsonInput();
      generateCalendarLinks();
    });

    DOM.btnClear.addEventListener('click', clearApp);

    // Gerenciador de navegação por abras (Form vs JSON)
    DOM.tabBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        DOM.tabBtns.forEach(b => b.classList.remove('active'));
        DOM.tabContents.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        const targetTab = btn.getAttribute('data-tab');
        document.getElementById(targetTab).classList.add('active');
        
        state.activeTab = targetTab;
      });
    });

    // Motor de Cópia Ágil (Clipboard API)
    DOM.copyBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const inputEl = document.getElementById(targetId);

        if (!inputEl || !inputEl.value) return;

        navigator.clipboard.writeText(inputEl.value).then(() => {
          const originalText = btn.textContent;
          btn.textContent = 'Copiado! ✓';
          btn.classList.add('copied');

          setTimeout(() => {
            btn.textContent = originalText;
            btn.classList.remove('copied');
          }, 1800);
        });
      });
    });
  }

  // Inicializador único da aplicação
  function bootstrap() {
    initListeners();
    updateJsonViewFromState(); // Popula o placeholder estruturado padrão da IA
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();