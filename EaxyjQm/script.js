function transformURL() {
    const inputFunctionalURL = document.getElementById('inputFunctionalURL').value;
    const inputErrorURL = document.getElementById('inputErrorURL').value;
    const outputElement = document.getElementById('outputURL');

    try {
        const defaultKey = 'jsawrvzsbasgsds'; // chave padrão fixa
        let functionalKey = defaultKey; // inicializa com valor padrão

        // Verifica se uma URL funcional foi inserida e tenta extrair o key dela
        if (inputFunctionalURL) {
            const url = new URL(inputFunctionalURL);
            const pathSegments = url.pathname.split('/');
            functionalKey = pathSegments[pathSegments.indexOf('view') + 1];
        }

        // Processa a URL de erro para extrair o quickkey
        const errorUrl = new URL(inputErrorURL);
        const quickkey = errorUrl.searchParams.get('quickkey');

        if (quickkey) {
            const newURL = `https://www.mediafire.com/?${functionalKey},${quickkey}`;
            outputElement.textContent = `${newURL}`;
        } else {
            outputElement.textContent = 'Não foi possível extrair o quickkey da URL de erro fornecida.';
        }
    } catch (e) {
        outputElement.textContent = `Erro ao transformar URL: ${e.message}`;
    }
}
