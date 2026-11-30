// Este arquivo pode ser utilizado para adicionar interatividade no futuro, como animações ou eventos.
document.addEventListener('DOMContentLoaded', () => {
    // Exemplo: adicionar um efeito de scroll suave para navegação interna
    const links = document.querySelectorAll('nav a');

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelector(link.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
});
