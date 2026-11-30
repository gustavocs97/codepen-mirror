function generateConfig() {
    const serviceName = document.getElementById('serviceName').value.trim();
    const domain = document.getElementById('domain').value.trim();
    const port = document.getElementById('port').value.trim();
    const network = document.getElementById('network').value.trim();
    const entrypoint = document.getElementById('entrypoint').value;
    const certresolver = document.getElementById('certresolver').value.trim();
    const wildcardSSL = document.getElementById('wildcardSSL').checked;
    const securityHeaders = document.getElementById('securityHeaders').checked;
    const cloudflareHeaders = document.getElementById('cloudflareHeaders').checked;
    const customMiddlewares = document.getElementById('customMiddlewares').value.trim();

    if (!serviceName || !domain || !port) {
        showError('Por favor, preencha todos os campos obrigatórios!');
        return;
    }

    if (!/^[a-zA-Z0-9-_]+$/.test(serviceName)) {
        showError('Nome do serviço deve conter apenas letras, números, hífens e underscores!');
        return;
    }

    if (!/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain)) {
        showError('Formato de domínio inválido!');
        return;
    }

    if (isNaN(port) || port < 1 || port > 65535) {
        showError('Porta deve ser um número entre 1 e 65535!');
        return;
    }

    const labels = generateLabels({
        serviceName,
        domain,
        port,
        network,
        entrypoint,
        certresolver,
        wildcardSSL,
        securityHeaders,
        cloudflareHeaders,
        customMiddlewares
    });

    document.getElementById('output').textContent = labels;
    showSuccess('Configuração gerada com sucesso! Você pode copiar as labels agora.');
}

function generateLabels(config) {
    const subdomain = `${config.serviceName}.${config.domain}`;
    let labels = [];

    labels.push(`# Configuração Traefik para ${config.serviceName}`);
    labels.push(`# Gerado automaticamente em ${new Date().toLocaleString('pt-BR')}`);
    labels.push('');
    labels.push('labels:');
    labels.push('  - "traefik.enable=true"');
    labels.push(`  - "traefik.docker.network=${config.network}"`);
    labels.push(`  - "traefik.http.routers.${config.serviceName}.rule=Host(\`${subdomain}\`)"`);
    labels.push(`  - "traefik.http.routers.${config.serviceName}.entrypoints=${config.entrypoint}"`);

    if (config.entrypoint === 'websecure') {
        labels.push(`  - "traefik.http.routers.${config.serviceName}.tls.certresolver=${config.certresolver}"`);
        labels.push(`  - "traefik.http.routers.${config.serviceName}.tls.domains[0].main=${config.domain}"`);
        if (config.wildcardSSL) {
            labels.push(`  - "traefik.http.routers.${config.serviceName}.tls.domains[0].sans=*.${config.domain}"`);
        }
    }

    let middlewares = [];
    if (config.securityHeaders) middlewares.push('security-headers@file');
    if (config.cloudflareHeaders) middlewares.push('cloudflare1-headers@file');
    if (config.customMiddlewares) {
        const custom = config.customMiddlewares.split(',').map(m => m.trim()).filter(Boolean);
        middlewares.push(...custom);
    }

    if (middlewares.length > 0) {
        labels.push(`  - "traefik.http.routers.${config.serviceName}.middlewares=${middlewares.join(',')}"`);
    }

    return labels.join('\n');
}

function copyToClipboard() {
    const output = document.getElementById('output').textContent;

    navigator.clipboard.writeText(output).then(() => {
        showSuccess('Configuração copiada para a área de transferência!');
        const btn = document.querySelector('.copy-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check"></i> Copiado!';
        btn.style.background = '#38a169';

        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '#48bb78';
        }, 2000);
    }).catch(() => {
        showError('Erro ao copiar. Tente selecionar o texto manualmente.');
    });
}

function showSuccess(message) {
    removeMessages();
    const successDiv = document.createElement('div');
    successDiv.className = 'success';
    successDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.querySelector('.form-section').insertBefore(successDiv, document.querySelector('.form-section').firstChild);
    setTimeout(() => successDiv.remove(), 5000);
}

function showError(message) {
    removeMessages();
    const errorDiv = document.createElement('div');
    errorDiv.className = 'warning';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${message}`;
    document.querySelector('.form-section').insertBefore(errorDiv, document.querySelector('.form-section').firstChild);
    setTimeout(() => errorDiv.remove(), 5000);
}

function removeMessages() {
    document.querySelectorAll('.success, .warning').forEach(msg => msg.remove());
}

window.addEventListener('load', () => {
    document.getElementById('serviceName').value = 'wordpress-1';
    document.getElementById('domain').value = 'tuamarca.com';
    document.getElementById('port').value = '80';
    generateConfig();
});
