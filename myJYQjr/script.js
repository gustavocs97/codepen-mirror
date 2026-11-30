class QRPanel {
    constructor() {
        this.triggerBtn = document.getElementById('triggerBtn');
        this.statusIndicator = document.getElementById('status');
        this.resultContainer = document.getElementById('result');
        this.qrSection = document.getElementById('qr-section');
        this.resultImage = document.getElementById('resultImage');
        
        this.init();
    }

    init() {
        this.triggerBtn.addEventListener('click', () => this.activateFlow());
        this.addLoadingAnimation();
        this.addParticleInteraction();
    }

    async activateFlow() {
        if (this.triggerBtn.classList.contains('loading')) return;

        this.setStatus('processing', 'Iniciando conexão...');
        this.triggerBtn.classList.add('loading');
        this.triggerBtn.innerHTML = `
            <i class="fas fa-spinner fa-spin"></i>
            <span>Processando...</span>
            <div class="btn-glow"></div>
        `;

        this.hideResults();

        try {
            // Simula um delay para UX
            await this.delay(1000);
            
            const response = await fetch('https://n8nwebhook.iafluente.com.br/webhook/qr_evo_3-RAFAELPIANA', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            console.log('Response data:', data);
            
            const resposta = Array.isArray(data) ? data[0] : data;
            
            if (resposta && resposta.success) {
                this.handleSuccess(resposta.data);
            } else {
                throw new Error('Resposta inválida do servidor');
            }

        } catch (error) {
            console.error('Erro:', error);
            this.handleError(error.message);
        } finally {
            this.resetButton();
        }
    }

    handleSuccess(data) {
        this.setStatus('success', 'Código gerado com sucesso!');
        
        // Exibe informações do código
        this.resultContainer.innerHTML = `
            <div class="code-info">
                <div class="code-display">${data.code || 'Código não disponível'}</div>
                <div class="count-display">Count: ${data.count || 'N/A'}</div>
            </div>
        `;

        // Exibe QR Code se disponível
        if (data.base64) {
            this.resultImage.src = data.base64;
            this.resultImage.onload = () => {
                this.showQRCode();
            };
            this.resultImage.onerror = () => {
                console.error('Erro ao carregar imagem QR Code');
                this.setStatus('error', 'Erro ao carregar QR Code');
            };
        } else {
            this.showQRCode(); // Mostra mesmo sem imagem
        }
    }

    handleError(message) {
        this.setStatus('error', 'Erro na conexão');
        this.resultContainer.innerHTML = `
            <div class="error-message" style="
                background: rgba(255, 51, 102, 0.1);
                border: 1px solid var(--accent-color);
                border-radius: 8px;
                padding: 15px;
                color: var(--accent-color);
                margin: 20px 0;
            ">
                <i class="fas fa-exclamation-triangle"></i>
                <span style="margin-left: 8px;">Falha ao gerar código: ${message}</span>
            </div>
        `;
    }

    setStatus(type, message) {
        const statusDot = this.statusIndicator.querySelector('.status-dot');
        const statusText = this.statusIndicator.querySelector('span');
        
        statusDot.className = `status-dot ${type}`;
        statusText.textContent = message;
    }

    showQRCode() {
        this.qrSection.classList.remove('hidden');
        this.animateQREntry();
    }

    hideResults() {
        this.qrSection.classList.add('hidden');
        this.resultContainer.innerHTML = '';
    }

    resetButton() {
        this.triggerBtn.classList.remove('loading');
        this.triggerBtn.innerHTML = `
            <i class="fas fa-power-off"></i>
            <span>Ativar Sistema</span>
            <div class="btn-glow"></div>
        `;
    }

    animateQREntry() {
        const qrFrame = document.querySelector('.qr-frame');
        if (qrFrame) {
            qrFrame.style.transform = 'scale(0.8)';
            qrFrame.style.opacity = '0';
            
            setTimeout(() => {
                qrFrame.style.transition = 'all 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
                qrFrame.style.transform = 'scale(1)';
                qrFrame.style.opacity = '1';
            }, 100);
        }
    }

    addLoadingAnimation() {
        // Adiciona animação de carregamento personalizada
        const style = document.createElement('style');
        style.textContent = `
            .loading-dots::after {
                content: '';
                animation: dots 1.5s infinite;
            }
            
            @keyframes dots {
                0%, 20% { content: ''; }
                40% { content: '.'; }
                60% { content: '..'; }
                80%, 100% { content: '...'; }
            }
        `;
        document.head.appendChild(style);
    }

    addParticleInteraction() {
        // Adiciona interação com partículas ao passar o mouse
        const particles = document.querySelectorAll('.particle');
        
        document.addEventListener('mousemove', (e) => {
            const mouseX = e.clientX / window.innerWidth;
            const mouseY = e.clientY / window.innerHeight;
            
            particles.forEach((particle, index) => {
                const intensity = (index + 1) * 0.1;
                const offsetX = (mouseX - 0.5) * 50 * intensity;
                const offsetY = (mouseY - 0.5) * 50 * intensity;
                
                particle.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
            });
        });
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Inicializa a aplicação quando o DOM estiver carregado
document.addEventListener('DOMContentLoaded', () => {
    new QRPanel();
});

// Adiciona alguns efeitos visuais extras
document.addEventListener('DOMContentLoaded', () => {
    // Efeito de typing no título
    const title = document.querySelector('.card-header h1');
    if (title) {
        const text = title.textContent;
        title.textContent = '';
        title.style.borderRight = '2px solid var(--primary-color)';
        
        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                title.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 50);
            } else {
                setTimeout(() => {
                    title.style.borderRight = 'none';
                }, 1000);
            }
        };
        
        setTimeout(typeWriter, 500);
    }

    // Efeito de glow no card principal
    const card = document.querySelector('.activation-card');
    if (card) {
        card.addEventListener('mouseenter', () => {
            card.style.boxShadow = '0 20px 40px rgba(0, 212, 255, 0.2)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.3)';
        });
    }
});