"use strict";

function podeGerirServico() {
  return sessao?.perfil === "admin" && (!contaEquipeDemo || ["operacoes", "administracao"].includes(contaEquipeDemo.area));
}

function registrarMudancaServico(servico, acao, motivo = "") {
  const dados = DB.dados();
  const autor = usuarioAtual();
  const registro = {
    id: uid("alt"), acao, motivo, autorId: autor?.id || sessao?.id,
    autor: autor?.nome || "Administrador", data: new Date().toISOString(),
  };
  servico.historicoAdministrativo = servico.historicoAdministrativo || [];
  servico.historicoAdministrativo.unshift(registro);
  dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${servico.id}: ${acao} · ${registro.autor}${motivo ? " · " + motivo : ""}` });
  DB.salvarBase();
}

function diasDoContrato(servico) {
  return Array.isArray(servico.diasContrato) && servico.diasContrato.length
    ? [...new Set(servico.diasContrato)].sort() : [servico.data];
}

function abrirCancelamentoServico(servico, origem, atualizar) {
  if (!servico || !["oportunidade", "aceito"].includes(servico.status) || servico.checkinAt) {
    toast("Após o check-in, solicite a análise do Suporte.", "erro"); return;
  }
  const usuario = usuarioAtual();
  if (origem === "cliente" && (sessao?.perfil !== "cliente" || servico.idCliente !== usuario?.id)) return;
  if (origem === "profissional" && (sessao?.perfil !== "profissional" || servico.idProfissional !== usuario?.id)) return;
  if (origem === "operacoes" && !podeGerirServico()) return;
  const t = escaparTextoDemo;
  abrirModal(`<h3>${origem === "profissional" ? "Cancelar participação" : "Cancelar serviço"} · ${t(servico.id)}</h3>
    <p class="card-sub">${origem === "profissional" ? "O serviço voltará a ficar disponível para outro profissional." : "O serviço pré-pago será cancelado. O reembolso será analisado pela plataforma."} A justificativa ficará registrada e poderá ser considerada na avaliação da ocorrência.</p>
    <form id="formCancelarServico"><div class="field"><label for="motivoCancelarServico">Justificativa obrigatória</label><textarea id="motivoCancelarServico" maxlength="500" required></textarea></div>
      <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="voltarCancelarServico">Voltar</button><button type="submit" class="btn btn-vermelho btn-sm">Confirmar</button></div></form>`);
  $("#voltarCancelarServico").onclick = fecharModal;
  $("#formCancelarServico").onsubmit = (evento) => {
    evento.preventDefault();
    const motivo = $("#motivoCancelarServico").value.trim();
    if (!motivo || !["oportunidade", "aceito"].includes(servico.status) || servico.checkinAt) return;
    const data = new Date().toISOString();
    servico.cancelamentos = servico.cancelamentos || [];
    servico.cancelamentos.push({ por: origem, autorId: usuario?.id || sessao?.id, autor: usuario?.nome || "Administrador", motivo, data, impactoAvaliacao: "pendente de análise" });
    if (origem === "profissional") {
      if (servico.chat?.length) {
        servico.chatsAnteriores = servico.chatsAnteriores || [];
        servico.chatsAnteriores.push({ profissionalId: usuario.id, mensagens: servico.chat, encerradoEm: data });
        servico.chat = [];
      }
      servico.idProfissional = null;
      servico.status = "oportunidade";
      servico.timeline.push({ status: "oportunidade", data: hojeISO(0), hora: agoraHora(), motivo: "Profissional cancelou a participação" });
      registrarMudancaServico(servico, "Participação do profissional cancelada", motivo);
    } else {
      servico.status = "cancelado";
      servico.chatEncerradoEm = data;
      servico.reembolsoStatus = servico.pagamentoStatus === "confirmado" ? "pendente" : "não aplicável";
      servico.timeline.push({ status: "cancelado", data: hojeISO(0), hora: agoraHora() });
      registrarMudancaServico(servico, origem === "cliente" ? "Serviço cancelado pelo cliente" : "Serviço cancelado por Operações", motivo);
    }
    fecharModal(); atualizar(); toast("Justificativa registrada.", "ok");
  };
}

function viewAdminServico(id) {
  if (!podeGerirServico()) { toast("Gestão reservada a Operações e ao Administrador.", "erro"); navegar(homeDoPerfil("admin")); return; }
  const dados = DB.dados();
  const s = dados.servicos.find((item) => item.id === id);
  if (!s) { navegar("/admin/monitoramento"); return; }
  const t = escaparTextoDemo;
  const cliente = dados.usuarios.clientes.find((u) => u.id === s.idCliente);
  const profissional = dados.usuarios.profissionais.find((u) => u.id === s.idProfissional);
  const dias = diasDoContrato(s);
  const iniciada = !!s.checkinAt;
  const encerrada = ["cancelado", "concluido", "avaliado"].includes(s.status) || !!s.operacaoConfirmadaEm || !!s.repasseEm;
  const profissionais = dados.usuarios.profissionais.filter((u) => !u.excluido && u.status === "aprovado" && (!u.acessoEstado || u.acessoEstado === "ativa") && (!u.areas?.length || u.areas.includes(s.tipo)));
  $("#app").innerHTML = `<button class="btn btn-ghost btn-sm" id="voltarMonitoramento">← Monitoramento</button>
    <div class="operacao-cabecalho"><div><span class="perfil-kicker">Gestão do atendimento</span><h2>${t(s.tipo)} · ${t(s.id)}</h2><p class="card-sub">Cliente: ${t(cliente?.nome || s.nomeCliente || "—")} · Profissional: ${t(profissional?.nome || "Aguardando")}</p></div>${chipStatus(s.status)}</div>
    <div class="operacao-grade">
      <section class="card"><h3>📅 Agendamento e contrato</h3><div class="linha"><span>Data principal</span><b>${t(fmtDataLonga(s.data))}</b></div><div class="linha"><span>Horário</span><b>${t(formatarHorario(s.hora))}</b></div><div class="linha"><span>Duração prevista</span><b>${t(horaHoras(s.duracaoMin))}</b></div><div class="linha"><span>Recorrência</span><b>${t(s.recorrencia || "única")}</b></div><div class="linha"><span>Dias do contrato</span><b>${dias.length}</b></div><div class="linha"><span>Valor total</span><b>${fmtBrl(s.valor)}</b></div><div class="linha"><span>Pagamento</span><b>${t(s.pagamentoStatus || "não informado")}</b></div>
        ${s.pagamentoStatus === "ajuste_pendente" ? '<p class="aviso aviso-alerta">O acréscimo de dias aguarda confirmação do pagamento prévio do cliente. O repasse fica bloqueado.</p><button type="button" class="btn btn-contorno btn-sm" id="confirmarPagamentoAjuste">Confirmar pagamento adicional</button>' : ""}
        ${s.reembolsoPendente ? `<p class="aviso aviso-info">Reembolso a analisar: ${fmtBrl(s.reembolsoPendente)}.</p>` : ""}
      </section>
      <section class="card"><h3>📍 Dados do serviço</h3><div class="linha"><span>Endereço</span><b>${t(formatarEndereco(s.endereco))}</b></div><div class="linha"><span>Escopo</span><b>${t(s.comodos ? s.comodos + " cômodos" : s.areaM2 ? s.areaM2 + " m²" : "—")}</b></div><div class="linha"><span>Adicionais</span><b>${t((s.adicionais || []).join(", ") || "—")}</b></div><p class="card-sub">Observações: ${t(s.observacoes || "Nenhuma")}</p><div class="linha"><span>Check-in</span><b>${t(s.checkinAt || "Pendente")}</b></div><div class="linha"><span>Check-out</span><b>${t(s.checkoutAt || "Pendente")}</b></div></section>
    </div>
    ${painelDiariasAdmin(s, profissionais)}
    ${s.reembolsoStatus === "pendente" && !s.diarias?.length ? '<div class="aviso aviso-alerta">Cancelamento pré-pago: reembolso pendente de análise pelo Financeiro e Suporte.</div>' : ""}
    ${s.cancelamentos?.length ? `<section class="card"><h3>Ocorrências e justificativas</h3><div class="operacao-historico">${s.cancelamentos.map((c) => `<div><b>${t(c.autor)} · ${t(c.por)}</b><small>${DATA_SUPORTE.format(new Date(c.data))} · impacto na avaliação pendente de análise</small><p>${t(c.motivo)}</p></div>`).join("")}</div></section>` : ""}
    ${s.chat?.length || s.chatsAnteriores?.length ? `<section class="card"><details><summary>Mensagens do serviço e histórico anterior</summary><div class="operacao-historico">${(s.chat || []).map((m) => `<div><b>${t(m.de || "Participante")}</b><small>${t(m.hora || "")}</small><p>${t(m.texto)}</p></div>`).join("")}${(s.chatsAnteriores || []).flatMap((c) => (c.mensagens || []).map((m) => `<div><b>${t(m.de || "Participante anterior")}</b><small>${t(m.hora || "")} · conversa anterior</small><p>${t(m.texto)}</p></div>`)).join("")}</div></details></section>` : ""}
    <section class="card"><h3>Gerenciar serviço</h3><p class="card-sub">Mudanças são registradas com nome, data e motivo. Cliente e profissional recebem a informação atualizada na ficha do serviço.</p>
      <div class="operacao-acoes">
        <button class="btn btn-contorno btn-sm" id="editarServicoAdmin" ${encerrada ? "disabled" : ""}>Editar agendamento e detalhes</button>
        <button class="btn btn-contorno btn-sm" id="alterarProfissionalAdmin" ${encerrada || iniciada ? "disabled" : ""}>Trocar profissional</button>
        <button class="btn btn-contorno btn-sm" id="adicionarDiaAdmin" ${encerrada ? "disabled" : ""}>Adicionar dia</button>
        <button class="btn btn-contorno btn-sm" id="removerDiaAdmin" ${encerrada || dias.length < 2 ? "disabled" : ""}>Remover dia</button>
        <button class="btn btn-vermelho btn-sm" id="cancelarServicoAdmin" ${encerrada || iniciada ? "disabled" : ""}>Cancelar serviço</button>
      </div>
      ${iniciada && !encerrada ? '<p class="card-sub">Após o check-in, a troca de profissional ou o cancelamento exige análise do Suporte. As evidências da execução permanecem preservadas.</p>' : ""}
      <div class="operacao-dias">${dias.map((dia) => `<span class="tag">${t(fmtDataCurta(dia))}</span>`).join("")}</div>
    </section>
    <section class="card"><h3>Histórico administrativo</h3><div class="operacao-historico">${(s.historicoAdministrativo || []).map((r) => `<div><b>${t(r.acao)}</b><small>${t(r.autor)} · ${DATA_SUPORTE.format(new Date(r.data))}</small>${r.motivo ? `<p>${t(r.motivo)}</p>` : ""}</div>`).join("") || '<p class="card-sub">Nenhuma alteração administrativa.</p>'}</div></section>`;
  $("#voltarMonitoramento").onclick = () => navegar("/admin/monitoramento");
  ligarPainelDiariasAdmin(s, profissionais, () => viewAdminServico(id));
  if ($("#confirmarPagamentoAjuste")) $("#confirmarPagamentoAjuste").onclick = () => {
    abrirModal(`<h3>Confirmar pagamento adicional</h3><p class="card-sub">Confirme somente após verificar que o cliente pagou ${fmtBrl(s.valorAdicionalPendente || 0)} pelos dias acrescentados.</p><label class="cadastro-opcao"><input id="pagamentoAdicionalConferido" type="checkbox"> Pagamento prévio conferido</label><div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="voltarPagamentoAjuste">Voltar</button><button class="btn btn-pri btn-sm" id="salvarPagamentoAjuste">Confirmar</button></div>`);
    $("#voltarPagamentoAjuste").onclick = fecharModal;
    $("#salvarPagamentoAjuste").onclick = () => {
      if (!$("#pagamentoAdicionalConferido").checked) return;
      s.pagamentoStatus = "confirmado"; s.valorAdicionalPendente = 0;
      registrarMudancaServico(s, "Pagamento adicional confirmado");
      fecharModal(); viewAdminServico(id);
    };
  };
  $("#editarServicoAdmin").onclick = () => {
    abrirModal(`<h3>Editar agendamento · ${t(s.id)}</h3><p class="card-sub">Não altere o preço aqui. Mudanças de escopo ou valor exigem um novo pagamento do cliente.</p><form id="formEditarServicoAdmin">
      <div class="grid-2"><div class="field"><label for="servicoDataAdmin">Data</label><input id="servicoDataAdmin" type="date" value="${t(s.data)}" required></div><div class="field"><label for="servicoHoraAdmin">Horário</label><input id="servicoHoraAdmin" type="time" value="${t(s.hora)}" required></div></div>
      <div class="field"><label for="servicoDuracaoAdmin">Duração prevista (minutos)</label><input id="servicoDuracaoAdmin" type="number" min="60" max="1440" step="30" value="${Number(s.duracaoMin) || 240}" required></div>
      <div class="field"><label for="servicoRuaAdmin">Endereço e complemento</label><input id="servicoRuaAdmin" value="${t(s.endereco?.rua || "")}" required></div>
      <div class="field"><label for="servicoObservacoesAdmin">Detalhes e orientações</label><textarea id="servicoObservacoesAdmin" maxlength="2000">${t(s.observacoes || "")}</textarea></div>
      <div class="field"><label for="servicoMotivoAdmin">Motivo da alteração</label><textarea id="servicoMotivoAdmin" maxlength="400" required></textarea></div>
      <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="fecharEdicaoServico">Voltar</button><button type="submit" class="btn btn-pri btn-sm">Salvar alterações</button></div></form>`);
    $("#fecharEdicaoServico").onclick = fecharModal;
    $("#formEditarServicoAdmin").onsubmit = (evento) => {
      evento.preventDefault();
      if (encerrada || !podeGerirServico()) return;
      const data = $("#servicoDataAdmin").value, hora = $("#servicoHoraAdmin").value;
      const duracao = Number($("#servicoDuracaoAdmin").value), rua = $("#servicoRuaAdmin").value.trim();
      const observacoes = $("#servicoObservacoesAdmin").value.trim(), motivo = $("#servicoMotivoAdmin").value.trim();
      if (!data || !hora || duracao < 60 || duracao > 1440 || !rua || !motivo) return;
      if (data !== s.data && diasDoContrato(s).includes(data)) { toast("Esta data já pertence ao contrato.", "erro"); return; }
      if (iniciada && (data !== s.data || hora !== s.hora || rua !== s.endereco.rua)) { toast("Depois do check-in, altere apenas a duração e as orientações.", "erro"); return; }
      if (data !== s.data) { s.diasContrato = diasDoContrato(s).map((dia) => dia === s.data ? data : dia).sort(); if (s.diarias?.length) s.diarias.find((d) => d.data === s.data).data = data; }
      s.data = data; s.hora = hora; s.duracaoMin = duracao; s.endereco.rua = rua; s.observacoes = observacoes;
      registrarMudancaServico(s, "Agendamento e detalhes atualizados", motivo);
      fecharModal(); viewAdminServico(id);
    };
  };
  $("#alterarProfissionalAdmin").onclick = () => {
    abrirModal(`<h3>Trocar profissional · ${t(s.id)}</h3><p class="card-sub">Disponível até o primeiro check-in. O profissional anterior deixa de ter acesso ao agendamento.</p>
      <form id="formTrocarProfissional"><div class="field"><label for="novoProfissionalAdmin">Novo responsável</label><select id="novoProfissionalAdmin"><option value="">Voltar à oportunidade, sem profissional</option>${profissionais.map((p) => `<option value="${t(p.id)}" ${p.id === s.idProfissional ? "selected" : ""}>${t(p.nome)}</option>`).join("")}</select></div>
      <div class="field"><label for="motivoProfissionalAdmin">Motivo</label><textarea id="motivoProfissionalAdmin" maxlength="400" required></textarea></div>
      <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="voltarProfissionalAdmin">Voltar</button><button type="submit" class="btn btn-pri btn-sm">Salvar</button></div></form>`);
    $("#voltarProfissionalAdmin").onclick = fecharModal;
    $("#formTrocarProfissional").onsubmit = (evento) => {
      evento.preventDefault();
      if (s.checkinAt || encerrada || !podeGerirServico()) return;
      const novo = $("#novoProfissionalAdmin").value, motivo = $("#motivoProfissionalAdmin").value.trim();
      if (!motivo || novo === (s.idProfissional || "")) return;
      s.idProfissional = novo || null; s.status = novo ? "aceito" : "oportunidade";
      if (s.diarias?.length) { s.diarias.filter((d) => !d.checkinAt && !d.checkoutAt).forEach((d) => { d.idProfissional = novo || null; d.status = novo ? "aceita" : "publicada"; }); resumoDiarias(s); }
      if (s.chat?.length) {
        s.chatsAnteriores = s.chatsAnteriores || [];
        s.chatsAnteriores.push({ profissionalId: profissional?.id || null, mensagens: s.chat, encerradoEm: new Date().toISOString() });
      }
      s.chat = []; s.chatEncerradoEm = null;
      s.timeline.push({ status: s.status, data: hojeISO(0), hora: agoraHora() });
      registrarMudancaServico(s, novo ? "Profissional substituído" : "Profissional removido; oportunidade reaberta", motivo);
      fecharModal(); viewAdminServico(id);
    };
  };
  $("#adicionarDiaAdmin").onclick = () => {
    abrirModal(`<h3>Adicionar dia ao contrato</h3><p class="card-sub">Acréscimos exigem pagamento prévio do cliente antes da confirmação final.</p><form id="formAdicionarDia"><div class="field"><label for="novoDiaContrato">Novo dia</label><input id="novoDiaContrato" type="date" min="${[dias.at(-1), hojeISO(0)].sort().at(-1)}" required></div><div class="field"><label for="motivoNovoDia">Motivo</label><textarea id="motivoNovoDia" maxlength="400" required></textarea></div><div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="voltarNovoDia">Voltar</button><button type="submit" class="btn btn-pri btn-sm">Adicionar</button></div></form>`);
    $("#voltarNovoDia").onclick = fecharModal;
    $("#formAdicionarDia").onsubmit = (evento) => {
      evento.preventDefault();
      const dia = $("#novoDiaContrato").value, motivo = $("#motivoNovoDia").value.trim();
      if (!dia || dia <= dias.at(-1) || dia < hojeISO(0) || dias.includes(dia) || !motivo || encerrada) { toast("Escolha uma nova data após o último dia do contrato.", "erro"); return; }
      garantirDiarias(s);
      const diaria = Number(s.valorDiariaBase || s.valor);
      s.valorDiariaBase = diaria;
      s.diasContrato = [...dias, dia].sort();
      s.diarias.push({ data: dia, valor: diaria, idProfissional: s.idProfissional || null, status: s.idProfissional ? "aceita" : "publicada", checkinAt: null, checkoutAt: null, checklist: [], evidencias: [], observacoes: "", convites: [], recusas: [] });
      s.valor = Math.round((Number(s.valor) + diaria) * 100) / 100;
      s.valorContratado = s.valor;
      s.valorAdicionalPendente = Math.round((Number(s.valorAdicionalPendente || 0) + diaria) * 100) / 100;
      s.pagamentoStatus = "ajuste_pendente";
      resumoDiarias(s);
      registrarMudancaServico(s, `Dia ${dia} adicionado ao contrato`, motivo);
      fecharModal(); viewAdminServico(id);
    };
  };
  $("#removerDiaAdmin").onclick = () => {
    abrirModal(`<h3>Remover dia do contrato</h3><form id="formRemoverDia"><div class="field"><label for="diaRemovidoContrato">Dia</label><select id="diaRemovidoContrato">${dias.filter((dia) => !iniciada || dia > hojeISO(0)).map((dia) => `<option value="${t(dia)}">${t(fmtDataLonga(dia))}</option>`).join("")}</select></div><div class="field"><label for="motivoRemoverDia">Motivo</label><textarea id="motivoRemoverDia" maxlength="400" required></textarea></div><div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="voltarRemoverDia">Voltar</button><button type="submit" class="btn btn-pri btn-sm">Remover</button></div></form>`);
    $("#voltarRemoverDia").onclick = fecharModal;
    $("#formRemoverDia").onsubmit = (evento) => {
      evento.preventDefault();
      const dia = $("#diaRemovidoContrato").value, motivo = $("#motivoRemoverDia").value.trim();
      if (!dia || !dias.includes(dia) || dias.length < 2 || !motivo || (iniciada && dia <= hojeISO(0))) return;
      garantirDiarias(s);
      if (s.diarias.find((d) => d.data === dia)?.checkinAt) { toast("Diária iniciada não pode ser removida.", "erro"); return; }
      const diaria = Number(s.valorDiariaBase || s.valor / dias.length);
      s.diasContrato = dias.filter((item) => item !== dia);
      s.diarias = s.diarias.filter((item) => item.data !== dia);
      s.data = s.diasContrato[0];
      s.valor = Math.max(0, Math.round((Number(s.valor) - diaria) * 100) / 100);
      if (s.valorAdicionalPendente >= diaria) {
        s.valorAdicionalPendente = Math.round((s.valorAdicionalPendente - diaria) * 100) / 100;
        if (!s.valorAdicionalPendente) s.pagamentoStatus = "confirmado";
      } else s.reembolsoPendente = Math.round((Number(s.reembolsoPendente || 0) + diaria) * 100) / 100;
      if (s.reembolsoPendente) s.reembolsoStatus = "pendente";
      resumoDiarias(s);
      registrarMudancaServico(s, `Dia ${dia} removido do contrato`, motivo);
      fecharModal(); viewAdminServico(id);
    };
  };
  $("#cancelarServicoAdmin").onclick = () => abrirCancelamentoServico(s, "operacoes", () => viewAdminServico(id));
}
