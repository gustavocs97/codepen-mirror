// Função para gerar números aleatórios com tamanho específico
function generateRandomNumber(length) {
    let result = '';
    for (let i = 0; i < length; i++) {
        result += Math.floor(Math.random() * 10);
    }
    return result;
}

// Função para gerar uma string hexadecimal aleatória
function generateRandomHex(length) {
    const hexChars = 'abcdef0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += hexChars[Math.floor(Math.random() * hexChars.length)];
    }
    return result;
}

// Função para gerar MCC/MNC no formato "xxx xxx"
function generateMCCMNC() {
    const mcc = generateRandomNumber(3);
    const mnc = generateRandomNumber(3);
    return `${mcc} ${mnc}`;
}

// Função para gerar Android ID
function generateAndroidID() {
    return generateRandomHex(16);
}

// Função para gerar Device ID / IMEI / MEID
function generateDeviceID() {
    return generateRandomNumber(15);
}

// Função para gerar MSIN
function generateMSIN() {
    return generateRandomNumber(9);
}

// Função para gerar Número de Telefone
function generatePhoneNumber() {
    return generateRandomNumber(11);
}

// Função para gerar todos os dados
function generateData() {
    document.getElementById('network_mcc_mnc').value = generateMCCMNC();
    document.getElementById('network_name').value = "Android"; // Pode-se randomizar se necessário
    document.getElementById('sim_mcc_mnc').value = generateMCCMNC();
    document.getElementById('android_id').value = generateAndroidID();
    document.getElementById('device_id').value = generateDeviceID();
    document.getElementById('msin').value = generateMSIN();
    document.getElementById('nome').value = "T-Mobile"; // Pode-se randomizar se necessário
    document.getElementById('phone_number').value = generatePhoneNumber();
}

// Event listener para submissão do formulário
document.getElementById('dataForm').addEventListener('submit', function(event) {
    event.preventDefault(); // Impede o comportamento padrão de submissão

    // Validação simples
    const form = event.target;
    if (form.checkValidity()) {
        alert('Dados aplicados com sucesso!');
        // Aqui você pode adicionar a lógica para processar os dados
    } else {
        alert('Por favor, preencha todos os campos corretamente.');
    }
});
