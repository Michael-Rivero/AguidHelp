"use strict";

// Cada diária conserva sua própria execução e seu responsável. Serviços antigos
// só são convertidos quando recebem um segundo dia.
function garantirDiarias(s) {
  if (Array.isArray(s.diarias) && s.diarias.length) return s.diarias;
  const dias = diasDoContrato(s);
  const valor = Number(s.valorDiariaBase || (Number(s.valor) / dias.length) || 0);
  s.valorDiariaBase = valor;
  s.valorContratado = Number(s.valor);
  s.diarias = dias.map((data, i) => ({
    data, valor, idProfissional: s.idProfissional || null,
    status: i === 0 && s.checkoutAt ? "concluida" : i === 0 && s.checkinAt ? "em_andamento" : s.idProfissional ? "aceita" : "publicada",
    checkinAt: i === 0 ? s.checkinAt || null : null,
    checkoutAt: i === 0 ? s.checkoutAt || null : null,
    checklist: i === 0 ? structuredClone(s.checklist || []) : [],
    evidencias: i === 0 ? structuredClone(s.evidencias || []) : [],
    observacoes: i === 0 ? s.observacoes || "" : "",
    convites: [], recusas: [],
  }));
  return s.diarias;
}

function resumoDiarias(s) {
  if (!s.diarias?.length) return;
  s.diarias.sort((a, b) => a.data.localeCompare(b.data));
  s.diasContrato = s.diarias.map((d) => d.data);
  s.data = s.diarias[0].data;
  s.valor = Math.round(s.diarias.filter((d) => d.status !== "sem_cobertura").reduce((n, d) => n + Number(d.valor || 0), 0) * 100) / 100;
  s.checkinAt = s.diarias.find((d) => d.checkinAt)?.checkinAt || null;
  s.checkoutAt = s.diarias.every((d) => ["concluida", "sem_cobertura"].includes(d.status))
    ? s.diarias.filter((d) => d.checkoutAt).at(-1)?.checkoutAt || null : null;
  s.evidencias = s.diarias.flatMap((d) => d.evidencias || []);
  s.checklist = s.diarias.flatMap((d) => d.checklist || []);
  if (s.diarias.every((d) => ["concluida", "sem_cobertura"].includes(d.status))) s.status = s.avaliacao ? "avaliado" : "concluido";
  else if (s.diarias.some((d) => d.checkinAt)) s.status = "em_andamento";
  else if (s.diarias.some((d) => d.idProfissional)) s.status = "aceito";
  else s.status = "oportunidade";
}

function profissionaisDaDiaria(s) {
  return [...new Set((s.diarias || []).filter((d) => d.status === "concluida" && d.idProfissional).map((d) => d.idProfissional))];
}

function liquidoDaDiaria(d) { return liquidoDe({ valor: Number(d.valor) || 0 }); }
function liquidoDoContrato(s) {
  return s.diarias?.length ? s.diarias.filter((d) => d.status === "concluida").reduce((n, d) => n + liquidoDaDiaria(d), 0) : liquidoDe(s);
}

function statusDaDiaria(d) {
  return ({ publicada: "Disponível", convite: "Convites enviados", aceita: "Profissional confirmado", em_andamento: "Em execução", concluida: "Concluída", sem_cobertura: "Sem cobertura · abatida" })[d.status] || d.status;
}

function fichaDiarias(s, mostrarEvidencias = true) {
  const usuarios = DB.dados().usuarios.profissionais;
  return `<section class="card"><h3>📅 Diárias do contrato</h3><p class="card-sub">Cada dia tem check-in, tarefas, evidências e check-out próprios.</p><div class="lista">${s.diarias.map((d, i) => {
    const nome = usuarios.find((u) => u.id === d.idProfissional)?.nome || "Aguardando profissional";
    return `<div class="card"><h4>Dia ${i + 1} · ${escaparTextoDemo(fmtDataLonga(d.data))}</h4><p class="card-sub">${escaparTextoDemo(statusDaDiaria(d))} · ${escaparTextoDemo(nome)}</p>
      <div class="linha"><span>Check-in</span><b>${escaparTextoDemo(d.checkinAt || "Pendente")}</b></div>
      <div class="linha"><span>Checklist</span><b>${(d.checklist || []).filter((x) => x.feita).length}/${(d.checklist || []).length}</b></div>
      <div class="linha"><span>Check-out</span><b>${escaparTextoDemo(d.checkoutAt || "Pendente")}</b></div>
      <div class="linha"><span>Valor da diária</span><b>${fmtBrl(d.status === "sem_cobertura" ? 0 : d.valor)}</b></div>
      ${d.status === "sem_cobertura" ? `<p class="aviso aviso-alerta">Diária não realizada. Abatimento de ${fmtBrl(d.valor)} registrado.</p>` : ""}
      ${mostrarEvidencias && d.evidencias?.length ? `<div><b>Evidências do dia</b>${evidenciasServicoHtml(d)}</div>` : ""}</div>`;
  }).join("")}</div></section>`;
}

function viewProfServicoDiario(s, u) {
  const app = $("#app");
  const minhas = s.diarias.filter((d) => d.idProfissional === u.id);
  if (!minhas.length) { navegar("/profissional/servicos"); return; }
  const render = () => {
    app.innerHTML = `<button class="btn btn-ghost btn-sm" id="voltarDiarias">← Meus serviços</button><h2>${escaparTextoDemo(s.tipo)} · ${escaparTextoDemo(s.id)}</h2><p class="card-sub">${escaparTextoDemo(formatarEndereco(s.endereco))}</p>
      <p class="card-sub">Cada diária deve ser concluída separadamente. O repasse depende da avaliação e da confirmação de Operações.</p>
      ${minhas.map((d) => {
        const tarefas = d.checklist || [];
        const feitas = tarefas.filter((x) => x.feita).length;
        return `<section class="card" data-dia="${d.data}"><h3>${escaparTextoDemo(fmtDataLonga(d.data))}</h3><p class="card-sub">${escaparTextoDemo(statusDaDiaria(d))} · valor líquido ${fmtBrl(liquidoDaDiaria(d))}</p>
          <div class="linha"><span>Check-in</span><b>${escaparTextoDemo(d.checkinAt || "Pendente")}</b></div>
          <div class="linha"><span>Check-out</span><b>${escaparTextoDemo(d.checkoutAt || "Pendente")}</b></div>
          ${d.status === "aceita" ? `<button class="btn btn-pri btn-sm" data-checkin-dia="${d.data}" ${s.pagamentoStatus !== "confirmado" ? "disabled" : ""}>Realizar check-in do dia</button>` : ""}
          ${d.status === "em_andamento" ? `<h4>Checklist do dia · ${feitas}/${tarefas.length}</h4>${tarefas.map((x, i) => `<label class="checklist-item"><input type="checkbox" data-tarefa-dia="${d.data}" data-i="${i}" ${x.feita ? "checked" : ""}>${escaparTextoDemo(x.tarefa)}</label>`).join("")}
            <h4>Evidências do dia</h4>${evidenciasServicoHtml(d, true)}<button class="btn btn-ghost btn-sm" data-anexar-dia="${d.data}">＋ Anexar foto/evidência</button><input type="file" accept="image/*" data-galeria-dia="${d.data}" hidden><input type="file" accept="image/*" capture="environment" data-camera-dia="${d.data}" hidden>
            <div class="field"><label>Observações do dia</label><textarea data-observacao-dia="${d.data}">${escaparTextoDemo(d.observacoes || "")}</textarea></div>
            <button class="btn btn-verde btn-sm" data-checkout-dia="${d.data}" ${tarefas.length && feitas < tarefas.length ? "disabled" : ""}>Finalizar diária (check-out)</button>` : ""}
          ${d.status === "concluida" ? `<h4>Checklist e evidências</h4>${evidenciasServicoHtml(d)}<p class="card-sub">${feitas}/${tarefas.length} tarefas concluídas.</p>${d.avaliacaoProfissional ? `<p class="card-sub">Avaliação do cliente: ${d.avaliacaoProfissional.nota}/5</p>` : `<button class="btn btn-contorno btn-sm" data-avaliar-dia="${d.data}">Avaliar cliente</button>`}` : ""}</section>`;
      }).join("")}
      ${chatServicoAberto(s) ? '<button class="btn btn-contorno" id="chatDiarias">💬 Falar com o Cliente</button>' : ""}`;
    $("#voltarDiarias").onclick = () => navegar("/profissional/servicos");
    if ($("#chatDiarias")) $("#chatDiarias").onclick = () => abrirChat(s);
    $$("[data-checkin-dia]").forEach((b) => b.onclick = () => {
      const d = minhas.find((x) => x.data === b.dataset.checkinDia);
      if (!d || d.status !== "aceita" || s.pagamentoStatus !== "confirmado") return;
      d.checkinAt = `${hojeISO(0)} ${agoraHora()}`; d.status = "em_andamento";
      d.checklist = DB.dados().config.checklist[s.tipo]?.map((t) => ({ tarefa: t, feita: false })) || [];
      resumoDiarias(s); registrarMudancaServico(s, `Check-in da diária ${d.data}`, "Profissional confirmou presença"); DB.salvar(); render();
    });
    $$("[data-tarefa-dia]").forEach((b) => b.onchange = () => { const d = minhas.find((x) => x.data === b.dataset.tarefaDia); d.checklist[Number(b.dataset.i)].feita = b.checked; DB.salvar(); render(); });
    $$("[data-anexar-dia]").forEach((b) => b.onclick = () => {
      const dia = b.dataset.anexarDia;
      abrirModal(`<h3>Anexar foto · ${escaparTextoDemo(fmtDataLonga(dia))}</h3><div class="flex"><button class="btn btn-contorno" id="escolherGaleriaDia">🖼️ Galeria</button><button class="btn btn-contorno" id="escolherCameraDia">📷 Câmera</button></div>`);
      $("#escolherGaleriaDia").onclick = () => { fecharModal(); $(`[data-galeria-dia="${dia}"]`).click(); };
      $("#escolherCameraDia").onclick = () => { fecharModal(); $(`[data-camera-dia="${dia}"]`).click(); };
    });
    $$('[data-galeria-dia], [data-camera-dia]').forEach((campo) => campo.onchange = async () => {
      const arquivo = campo.files?.[0], d = minhas.find((x) => x.data === (campo.dataset.galeriaDia || campo.dataset.cameraDia));
      if (!arquivo || !arquivo.type.startsWith("image/") || !d) return;
      if ((d.evidencias || []).filter((x) => typeof x === "object").length >= 5) { toast("Limite de 5 fotos por diária.", "erro"); return; }
      try { d.evidencias.push({ nome: arquivo.name, imagem: await reduzirEvidencia(arquivo), data: new Date().toISOString() }); resumoDiarias(s); DB.salvar(); if (CLOUD.connected) await CLOUD.push(); render(); }
      catch (_) { toast("Foto salva neste aparelho; sincronização pendente.", "erro"); render(); }
    });
    $$('[data-remover-evidencia]').forEach((b) => b.onclick = () => {
      const d = minhas.find((x) => x.data === b.closest("[data-dia]")?.dataset.dia);
      if (!d) return;
      confirmar("<h3>Retirar esta foto?</h3>", () => { d.evidencias.splice(Number(b.dataset.removerEvidencia), 1); resumoDiarias(s); DB.salvar(); render(); });
    });
    $$('[data-observacao-dia]').forEach((campo) => campo.onchange = () => { const d = minhas.find((x) => x.data === campo.dataset.observacaoDia); d.observacoes = campo.value; DB.salvar(); });
    $$('[data-checkout-dia]').forEach((b) => b.onclick = () => {
      const d = minhas.find((x) => x.data === b.dataset.checkoutDia);
      if (!d || d.status !== "em_andamento" || d.checklist.some((x) => !x.feita) || !(d.evidencias || []).some((x) => typeof x === "object" && x.imagem)) { toast("Complete o checklist e anexe uma foto desta diária.", "erro"); return; }
      confirmar(`<h3>Finalizar diária de ${escaparTextoDemo(fmtDataLonga(d.data))}?</h3>`, () => { d.checkoutAt = `${hojeISO(0)} ${agoraHora()}`; d.status = "concluida"; resumoDiarias(s); registrarMudancaServico(s, `Check-out da diária ${d.data}`); DB.salvar(); render(); });
    });
    $$('[data-avaliar-dia]').forEach((b) => b.onclick = () => {
      const d = minhas.find((x) => x.data === b.dataset.avaliarDia);
      abrirModal(`<h3>Avaliar cliente · ${escaparTextoDemo(fmtDataLonga(d.data))}</h3><div class="field"><label>Nota</label><select id="notaDiaria">${[5,4,3,2,1].map((n) => `<option>${n}</option>`).join("")}</select></div><div class="field"><label>Comentário</label><textarea id="comentarioDiaria"></textarea></div><button class="btn btn-pri" id="salvarAvaliacaoDiaria">Enviar avaliação</button>`);
      $("#salvarAvaliacaoDiaria").onclick = () => { d.avaliacaoProfissional = { nota: Number($("#notaDiaria").value), comentario: $("#comentarioDiaria").value.trim(), data: new Date().toISOString() }; s.avaliacaoProfissional = d.avaliacaoProfissional; DB.salvar(); fecharModal(); render(); };
    });
  };
  render();
}

function painelDiariasAdmin(s, profissionais) {
  if (!s.diarias?.length) return "";
  return `<section class="card"><h3>Gestão de cada diária</h3><p class="card-sub">Operações pode repor uma diária ainda não iniciada. O histórico e as evidências permanecem no contrato.</p>${s.diarias.map((d) => `<div class="card" data-gestao-dia="${d.data}"><h4>${escaparTextoDemo(fmtDataLonga(d.data))} · ${escaparTextoDemo(statusDaDiaria(d))}</h4><p class="card-sub">Profissional: ${escaparTextoDemo(profissionais.find((p) => p.id === d.idProfissional)?.nome || "Aguardando")}</p><div class="linha"><span>Check-in</span><b>${escaparTextoDemo(d.checkinAt || "Pendente")}</b></div><div class="linha"><span>Check-out</span><b>${escaparTextoDemo(d.checkoutAt || "Pendente")}</b></div>${d.evidencias?.length ? evidenciasServicoHtml(d) : ""}
    ${!["concluida", "sem_cobertura", "em_andamento"].includes(d.status) && !s.operacaoConfirmadaEm ? `<div class="flex"><button class="btn btn-contorno btn-sm" data-publicar-dia="${d.data}">Publicar diária</button><button class="btn btn-contorno btn-sm" data-convidar-dia="${d.data}">Convidar profissional</button><button class="btn btn-vermelho btn-sm" data-sem-cobertura="${d.data}">Registrar sem cobertura</button></div>` : ""}</div>`).join("")}
    ${s.reembolsoPendente ? `<div class="aviso aviso-alerta">Devolução ao cliente pendente: ${fmtBrl(s.reembolsoPendente)}. O repasse fica bloqueado até registrar a devolução.</div><button class="btn btn-contorno btn-sm" id="registrarDevolucaoDiarias">Registrar devolução ao cliente</button>` : ""}</section>`;
}

function ligarPainelDiariasAdmin(s, profissionais, atualizar) {
  $$('[data-publicar-dia]').forEach((b) => b.onclick = () => {
    const d = s.diarias.find((x) => x.data === b.dataset.publicarDia);
    if (!d || d.checkinAt || d.checkoutAt) return;
    abrirModal(`<h3>Publicar diária de ${escaparTextoDemo(fmtDataLonga(d.data))}</h3><p class="card-sub">A diária ficará disponível no mural dos profissionais aprovados.</p><div class="field"><label>Motivo</label><textarea id="motivoPublicacaoDia" required></textarea></div><button class="btn btn-pri" id="confirmarPublicacaoDia">Publicar</button>`);
    $("#confirmarPublicacaoDia").onclick = () => { const motivo = $("#motivoPublicacaoDia").value.trim(); if (!motivo) return; d.idProfissional = null; d.status = "publicada"; resumoDiarias(s); registrarMudancaServico(s, `Diária ${d.data} publicada`, motivo); DB.salvar(); fecharModal(); atualizar(); };
  });
  $$('[data-convidar-dia]').forEach((b) => b.onclick = () => {
    const d = s.diarias.find((x) => x.data === b.dataset.convidarDia);
    if (!d || d.checkinAt) return;
    abrirModal(`<h3>Convite especial · ${escaparTextoDemo(fmtDataLonga(d.data))}</h3><div class="field"><label>Profissional aprovado</label><select id="profissionalConvidadoDia">${profissionais.filter((p) => p.id !== d.idProfissional).map((p) => `<option value="${escaparTextoDemo(p.id)}">${escaparTextoDemo(p.nome)}</option>`).join("")}</select></div><div class="field"><label>Motivo</label><textarea id="motivoConviteDia" required></textarea></div><button class="btn btn-pri" id="confirmarConviteDia">Enviar convite</button>`);
    $("#confirmarConviteDia").onclick = () => { const proId = $("#profissionalConvidadoDia").value, motivo = $("#motivoConviteDia").value.trim(); if (!proId || !motivo) return; d.idProfissional = null; d.status = "convite"; d.convites = [...new Set([...(d.convites || []), proId])]; resumoDiarias(s); registrarMudancaServico(s, `Convite para diária ${d.data}`, `${profissionais.find((p) => p.id === proId)?.nome}: ${motivo}`); DB.salvar(); fecharModal(); atualizar(); };
  });
  $$('[data-sem-cobertura]').forEach((b) => b.onclick = () => {
    const d = s.diarias.find((x) => x.data === b.dataset.semCobertura);
    if (!d || d.checkinAt || d.checkoutAt) return;
    abrirModal(`<h3>Diária sem cobertura · ${escaparTextoDemo(fmtDataLonga(d.data))}</h3><p class="card-sub">Esta decisão abate ${fmtBrl(d.valor)} do contrato. O cliente só pagará pelos dias executados. Confirme que o cliente foi informado.</p><div class="field"><label>Motivo obrigatório</label><textarea id="motivoSemCobertura" required></textarea></div><label class="cadastro-opcao"><input type="checkbox" id="clienteInformadoDia"> Cliente informado do cancelamento desta diária</label><button class="btn btn-vermelho" id="confirmarSemCobertura">Registrar abatimento</button>`);
    $("#confirmarSemCobertura").onclick = () => { const motivo = $("#motivoSemCobertura").value.trim(); if (!motivo || !$("#clienteInformadoDia").checked) return; d.status = "sem_cobertura"; d.idProfissional = null; d.motivoSemCobertura = motivo; d.clienteInformadoEm = new Date().toISOString(); s.reembolsoPendente = Math.round((Number(s.reembolsoPendente || 0) + Number(d.valor || 0)) * 100) / 100; s.reembolsoStatus = "pendente"; resumoDiarias(s); registrarMudancaServico(s, `Diária ${d.data} sem cobertura; abatimento de ${fmtBrl(d.valor)}`, motivo); DB.salvar(); fecharModal(); atualizar(); };
  });
  if ($("#registrarDevolucaoDiarias")) $("#registrarDevolucaoDiarias").onclick = () => {
    abrirModal(`<h3>Registrar devolução</h3><p class="card-sub">Confirme somente depois de devolver ${fmtBrl(s.reembolsoPendente)} ao cliente pelo meio de pagamento usado. Esta etapa é demonstrativa.</p><label class="cadastro-opcao"><input type="checkbox" id="devolucaoConferida"> Devolução conferida</label><button class="btn btn-pri" id="confirmarDevolucaoDia">Registrar</button>`);
    $("#confirmarDevolucaoDia").onclick = () => { if (!$("#devolucaoConferida").checked) return; s.reembolsoConcluido = Math.round((Number(s.reembolsoConcluido || 0) + Number(s.reembolsoPendente || 0)) * 100) / 100; s.reembolsoPendente = 0; s.reembolsoStatus = "concluido"; registrarMudancaServico(s, "Devolução ao cliente registrada"); DB.salvar(); fecharModal(); atualizar(); };
  };
}
