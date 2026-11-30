document.addEventListener('DOMContentLoaded', function () {
  // Exemplo de interação: alterar a cor de um botão ao passar o mouse
  const button = document.querySelector('button');
  button.addEventListener('mouseover', function () {
    button.style.backgroundColor = 'var(--azure)';
  });

  button.addEventListener('mouseout', function () {
    button.style.backgroundColor = 'var(--argentinian-blue)';
  });
});
