function comentarTexto() {
  const input = document.getElementById("inputText").value;
  const linhas = input.split("\n");
  const comentado = linhas.map(linha => `# ${linha}`).join("\n");
  document.getElementById("outputText").value = comentado;
}
