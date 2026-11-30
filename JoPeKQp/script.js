document.addEventListener("DOMContentLoaded", () => {
    const form = document.querySelector("#contactForm");

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nome = document.querySelector("#nome").value;
        const email = document.querySelector("#email").value;
        const mensagem = document.querySelector("#mensagem").value;

        if (nome && email && mensagem) {
            alert(`Obrigado, ${nome}! Sua mensagem foi enviada com sucesso.`);
            form.reset();
        } else {
            alert("Por favor, preencha todos os campos.");
        }
    });
});
