const webhookURL = "https://SEU_WEBHOOK_DO_N8N"; // Substitua por sua URL real

document.getElementById("enviar").addEventListener("click", async () => {
  const payload = {
    leadId: document.getElementById("leadId").value,
    contexto: document.getElementById("contexto").value,
    dor: document.getElementById("dor").value,
    solucao: document.getElementById("solucao").value,
    checklist: {
      decisor: document.getElementById("decisor").checked,
      temDor: document.getElementById("temDor").checked,
      investe: document.getElementById("investe").checked,
      fatura50k: document.getElementById("fatura50k").checked,
      abertoTecnologia: document.getElementById("abertoTec").checked,
      timingCerto: document.getElementById("timing").checked
    },
    timestamp: new Date().toISOString()
  };

  try {
    const response = await fetch(webhookURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (response.ok) {
      alert("✅ Dados enviados com sucesso para o n8n!");
    } else {
      alert("⚠️ Erro ao enviar. Verifique a URL do webhook.");
    }
  } catch (error) {
    console.error("Erro no envio:", error);
    alert("❌ Falha na conexão com o webhook.");
  }
});
