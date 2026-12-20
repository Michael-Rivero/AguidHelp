"use strict";

/* ============================================================
   Aguid@Help — Telas do Profissional (Prestador)
   RF01, RF02, RF03, RF04, RF05, RF06, RF07, RF20, RF21
   ============================================================ */

function viewProfHome() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idProfissional === u.id);
  const hojeFlag = s => s.data === hojeISO(0);

  const statusCard = u.status !== "aprovado" ? `
    <div class="card" style="border-color:#fde68a;background:#fffbeb">
      <div class="flex-between">
        <div>
          <b>📋 Status da sua adesão</b>
          <div class="card-sub" style="margin-top:4px">${statusAdesaoTexto(u)}</div>
        </div>
        ${chipStatus(u.status)}
      </div>
      <div class="barra" style="margin-top:12px"><span style="width:${barraAdesao(u)}%"></span></div>
      <div class="card-sub" style="margin-top:8px">${u.status === "pendente" ? "Complete o envio de documentos para iniciar a análise." : u.status === "em_analise" ? "A equipe administrativa está analisando seus documentos." : u.motivoRecusa || "Cadastro não liberado."}</div>
    </div>` : "";

  const pros = meus.filter((s) => ["aceito", "em_andamento"].includes(s.status)).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  const ganhos = meus.filter((s) => ["concluido", "avaliado"].includes(s.status)).reduce((t, s) => t + liquidoDe(s), 0);

  app.innerHTML = `
    <div class="hero">
      <h2>Olá, ${u.nome.split(" ")[0]}! 🧽</h2>
      <p>${u.status === "aprovado" ? "Veja suas oportunidades e serviços do dia." : "Complete seu cadastro para começar a receber oportunidades."}</p>
    </div>
    ${statusCard}

    <div class="grid-3">
      <div class="card kpi-card"><div class="kpi-valor" style="color:var(--verde)">${fmtBrl(u.saldoDisponivel)}</div><div class="kpi-rotulo">Disponível</div></div>
      <div class="card kpi-card"><div class="kpi-valor">${meus.filter((s) => hojeFlag(s)).length}</div><div class="kpi-rotulo">Serviços hoje</div></div>
      <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(ganhos)}</div><div class="kpi-rotulo">Recebido (líquido)</div></div>
    </div>

    <div class="secao-titulo">Próximos serviços</div>
    <div class="lista">
      ${pros.length ? pros.map(cardServico).join("") : `<div class="card vazio">Nenhum serviço agendado. Veja o mural de oportunidades! 🗂️</div>`}
    </div>`;
  $$(".item[data-servico]").forEach((el) => el.onclick = () => navegar(`/profissional/servico/${el.dataset.servico}`));
}

function barraAdesao(u) {
  if (u.status === "aprovado") return 100;
  if (u.status === "pendente") return 45;
  if (u.status === "em_analise") return 75;
  return 30;
}
function statusAdesaoTexto(u) {
  if (u.status === "aprovado") return "Cadastro aprovado! Você já pode receber oportunidades.";
  if (u.status === "em_analise") return "Sua documentação está em análise pela equipe.";
  if (u.status === "pendente") return "Envie os documentos obrigatórios para liberar a análise.";
  return "Cadastro reprovado. Verifique o motivo e corrija os dados.";
}

function statusDocumentoInfo(item) {
  if (!item) return { classe: "doc-status-pendente", icone: "○", texto: "Pendente" };
  if (item.status === "aprovado") return { classe: "doc-status-aprovado", icone: "✓", texto: "Aprovado" };
  if (item.status === "reprovado") return { classe: "doc-status-reprovado", icone: "×", texto: "Reprovado" };
  return { classe: "doc-status-analise", icone: "⌛", texto: "Em análise" };
}

function ligarEdicaoDocumentosPerfil(u, render) {
  $$('[data-doc-perfil]').forEach((botao) => {
    botao.onclick = () => {
      const tipo = botao.dataset.docPerfil;
      abrirModal(`
        <h3>📄 Atualizar — ${tipo}</h3>
        <div class="aviso aviso-info">Selecione um arquivo PDF ou imagem do seu dispositivo (simulado no MVP).</div>
        <input type="file" id="docPerfilFile" accept=".pdf,image/*" style="display:block;margin:12px 0" />
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="docPerfilCancela">Cancelar</button>
          <button class="btn btn-pri btn-sm" id="docPerfilEnvia">Enviar documento</button>
        </div>`);
      $("#docPerfilCancela").onclick = fecharModal;
      $("#docPerfilEnvia").onclick = () => {
        const entrada = $("#docPerfilFile");
        const nome = entrada.files[0] ? entrada.files[0].name : `${tipo.toLowerCase().replace(/\s+/g, "-")}.pdf`;
        const existente = u.documentos.find((x) => x.tipo === tipo);
        if (existente) { existente.nome = nome; existente.status = "em_analise"; }
        else u.documentos.push({ tipo, nome, status: "em_analise" });
        if (u.status === "pendente" || u.status === "reprovado") u.status = "em_analise";
        DB.salvar();
        fecharModal();
        toast(`${tipo} enviado e encaminhado para análise.`, "ok");
        render();
      };
    };
  });
}

/* ---------- Perfil e competências (RF01) ---------- */
function viewProfPerfil() {
  const app = $("#app");
  const u = usuarioAtual();
  const render = () => {
    app.innerHTML = `
      <div class="perfil-cabecalho">
        <div><div class="perfil-kicker">Meu espaço profissional</div><h2>Meu perfil e competências</h2><p class="card-sub">Gerencie suas informações, experiência e serviços oferecidos.</p></div>
        <div class="perfil-acoes"><span>${chipStatus(u.status)}</span><button class="btn btn-pri" id="pSalvar">💾 Salvar alterações</button></div>
      </div>

      <div class="perfil-layout">
        <main class="perfil-main">
          <div class="card perfil-destaque">
            <div class="perfil-identidade"><span class="avatar-grande">${inicialNome(u.nome)}</span><div><h3>${u.nome}</h3><p class="card-sub">${u.email} · ${u.telefone || "Telefone não informado"}</p><p class="card-sub">${u.avaliacaoMedia ? estrelasHtml(u.avaliacaoMedia) + " · " + u.avaliacoesN + " avaliações" : "Sem avaliações ainda"}</p></div></div>
            <div class="perfil-progresso"><div class="flex-between"><b>Perfil completo</b><b class="perfil-percentual">${u.perfilCompleto}%</b></div><div class="barra"><span style="width:${u.perfilCompleto}%"></span></div><p class="card-sub">Mantenha seus dados atualizados para aumentar suas oportunidades.</p></div>
          </div>

          <div class="card perfil-secao">
            <div class="perfil-secao-titulo"><div><h3>1. Informações pessoais</h3><p class="card-sub">Dados básicos usados na apresentação do seu perfil.</p></div><span class="perfil-icone">✎</span></div>
            <div class="grid-2">
              <div class="field"><label for="pNome">Nome completo</label><input id="pNome" value="${u.nome}" /></div>
              <div class="field"><label for="pTel">Telefone</label><input id="pTel" value="${u.telefone || ""}" /></div>
              <div class="field"><label for="pCpf">CPF</label><input id="pCpf" value="${u.cpf || ""}" disabled /></div>
              <div class="field"><label>Data de nascimento</label><input type="date" value="${u.nascimento || ""}" disabled /></div>
            </div>
          </div>

          <div class="card perfil-secao">
            <div class="perfil-secao-titulo"><div><h3>2. Serviços e áreas de atuação</h3><p class="card-sub">Selecione os serviços que você oferece na plataforma.</p></div><span class="perfil-mais">＋</span></div>
            <div class="perfil-opcoes">
              ${["Residencial", "Comercial", "Pós-obra"].map((a) => `<label class="perfil-opcao ${u.areas.includes(a) ? "selecionada" : ""}"><input type="checkbox" data-area="${a}" ${u.areas.includes(a) ? "checked" : ""}/><span class="perfil-opcao-check">${u.areas.includes(a) ? "✓" : ""}</span><span>🏠 ${a}</span></label>`).join("")}
            </div>
            <div class="perfil-subtitulo">Serviços oferecidos</div>
            <div class="perfil-opcoes perfil-opcoes-servicos">
              ${["Faxina simples", "Faxina pesada", "Limpeza pós-obra", "Passadoria", "Limpeza de escritórios"].map((s) => `<label class="perfil-opcao ${u.servicosOferecidos.includes(s) ? "selecionada" : ""}"><input type="checkbox" data-svc="${s}" ${u.servicosOferecidos.includes(s) ? "checked" : ""}/><span class="perfil-opcao-check">${u.servicosOferecidos.includes(s) ? "✓" : ""}</span><span>${s}</span></label>`).join("")}
            </div>
          </div>

          <div class="card perfil-secao">
            <div class="perfil-secao-titulo"><div><h3>3. Experiência profissional</h3><p class="card-sub">Conte sua experiência e qualificações profissionais.</p></div><span class="perfil-mais">＋</span></div>
            <div class="field"><textarea id="pExp" placeholder="Conte sua experiência e qualificações...">${u.experiencia || ""}</textarea></div>
          </div>
        </main>

        <aside class="perfil-lateral">
          <div class="card perfil-secao">
            <div class="perfil-secao-titulo"><h3>Resumo do perfil</h3></div>
            <div class="perfil-resumo">
              <div class="perfil-resumo-linha"><span>🛡️ Perfil verificado</span>${u.status === "aprovado" ? `<span class="chip chip-verde">Sim</span>` : `<span class="chip chip-ambar">Pendente</span>`}</div>
              <div class="perfil-resumo-linha"><span>◎ Status do cadastro</span>${chipStatus(u.status)}</div>
              <div class="perfil-resumo-linha"><span>★ Avaliação média</span><b>${u.avaliacaoMedia ? `${Number(u.avaliacaoMedia).toFixed(1).replace(".", ",")} (${u.avaliacoesN})` : "—"}</b></div>
              <div class="perfil-resumo-linha"><span>▣ Serviços realizados</span><b class="perfil-numero">${u.servicosConcluidos || 0}</b></div>
            </div>
          </div>

          <div class="card perfil-secao">
            <div class="perfil-secao-titulo"><h3>Competências principais</h3></div>
            <div class="perfil-competencias">
              ${["Residencial", "Comercial", "Pós-obra"].map((c) => `<div class="perfil-competencia"><div class="flex-between"><span>${c}</span><b>${u.competencias[c] || 0}%</b></div><div class="barra"><span style="width:${u.competencias[c] || 0}%"></span></div></div>`).join("")}
            </div>
          </div>

          <div class="card perfil-secao">
            <div class="perfil-secao-titulo"><div><h3>Documentos e verificação</h3><p class="card-sub">Edite os arquivos e acompanhe a análise diretamente no seu perfil.</p></div><span class="perfil-icone">🛡️</span></div>
            <div class="perfil-documentos">
              ${["RG", "CPF", "Comprovante de residência", "Antecedentes criminais"].map((doc) => { const item = u.documentos.find((d) => d.tipo === doc); const status = statusDocumentoInfo(item); return `<div class="perfil-documento perfil-documento-editavel"><span class="perfil-documento-nome"><span class="doc-status-icone ${status.classe}" title="${status.texto}">${status.icone}</span>${doc}</span><span class="perfil-documento-status ${status.classe}">${status.texto}</span><button class="btn btn-ghost btn-sm" type="button" data-doc-perfil="${doc}">${item ? "Trocar" : "Enviar"}</button></div>`; }).join("")}
            </div>
            <div class="perfil-documentos-resumo ${u.status === "aprovado" ? "doc-status-aprovado" : u.status === "reprovado" ? "doc-status-reprovado" : "doc-status-analise"}">${u.status === "aprovado" ? "✅ Documentação aprovada. Você está liberado para atuar." : u.status === "reprovado" ? "❌ Documentação reprovada. Atualize os arquivos indicados." : u.status === "em_analise" ? "⌛ Documentação em análise pela equipe." : "○ Envie os documentos obrigatórios para iniciar a análise."}</div>
          </div>
        </aside>
      </div>

      <div class="aviso aviso-info perfil-aviso">ⓘ Mantenha seu perfil atualizado para aumentar suas chances de receber oportunidades.</div>`;
    ligarEdicaoDocumentosPerfil(u, render);

    $$("input[data-area]").forEach((cb) => cb.onchange = (e) => {
      if (e.target.checked) u.areas.push(e.target.dataset.area);
      else u.areas = u.areas.filter((x) => x !== e.target.dataset.area);
      const label = e.target.closest(".perfil-opcao");
      if (label) { label.classList.toggle("selecionada", e.target.checked); label.querySelector(".perfil-opcao-check").textContent = e.target.checked ? "✓" : ""; }
    });
    $$("input[data-svc]").forEach((cb) => cb.onchange = (e) => {
      if (e.target.checked) u.servicosOferecidos.push(e.target.dataset.svc);
      else u.servicosOferecidos = u.servicosOferecidos.filter((x) => x !== e.target.dataset.svc);
      const label = e.target.closest(".perfil-opcao");
      if (label) { label.classList.toggle("selecionada", e.target.checked); label.querySelector(".perfil-opcao-check").textContent = e.target.checked ? "✓" : ""; }
    });
    $("#pSalvar").onclick = () => {
      u.nome = $("#pNome").value.trim() || u.nome;
      u.telefone = $("#pTel").value.trim();
      u.experiencia = $("#pExp").value.trim();
      u.perfilCompleto = Math.min(100, 45 + (u.documentos.length * 10) + (u.experiencia ? 15 : 0) + (u.servicosOferecidos.length * 4));
      DB.salvar();
      toast("Perfil atualizado com sucesso!", "ok");
      navegar("/profissional/perfil");
    };
  };
  render();
}

/* ---------- Documentos / verificação de segurança (RF02) ---------- */
function viewProfDocumentos() {
  const app = $("#app");
  const u = usuarioAtual();
  const render = () => {
    app.innerHTML = `
      <h2>🛡️ Verificação de segurança</h2>
      <p class="card-sub" style="margin-bottom:14px">Envie seus documentos e antecedentes criminais para concluir a verificação.</p>

      ${u.status === "aprovado" ? `<div class="aviso aviso-ok">✅ Sua documentação foi aprovada. Você está liberado para atuar.</div>` : u.status === "em_analise" ? `<div class="aviso aviso-alerta">🕓 Documentação em análise pela equipe administrativa.</div>` : `<div class="aviso aviso-info">📤 Envie os documentos obrigatórios abaixo para dar início à análise.</div>`}

      <div class="card">
        <h3 style="margin-bottom:12px">Documentos obrigatórios</h3>
        ${["RG", "CPF", "Comprovante de residência", "Antecedentes criminais"].map((doc) => {
          const d = u.documentos.find((x) => x.tipo === doc);
          return `
            <div class="doc-item">
              <span>📄</span>
              <div class="nome">${doc}</div>
              ${d ? `<span class="status ${d.status === "aprovado" ? "pos" : d.status === "em_analise" ? "" : "neg"}">${d.status === "aprovado" ? "✓ aprovado" : d.status === "em_analise" ? "⏳ em análise" : "⇄ reenviar"}</span>`
                : `<span class="status" style="color:var(--texto-fraco)">não enviado</span>`}
              <button class="btn btn-ghost btn-sm" data-doc="${doc}">${d ? "Trocar" : "Enviar"}</button>
            </div>`;
        }).join("")}
        <div class="card-sub" style="margin-top:10px">🔒 Os arquivos são criptografados e tratados conforme a LGPD.</div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:12px">Barra de progresso do onboarding</h3>
        <div class="barra verde"><span style="width:${u.documentos.filter((d) => d.status === "aprovado").length * 25}%"></span></div>
        <div class="card-sub" style="margin-top:6px">${u.documentos.filter((d) => d.status === "aprovado").length} de 4 documentos aprovados</div>
      </div>`;

    $$("[data-doc]").forEach((b) => b.onclick = () => {
      const tipo = b.dataset.doc;
      abrirModal(`
        <h3>📄 Enviar — ${tipo}</h3>
        <div class="aviso aviso-info">Selecione um arquivo PDF ou imagem do seu dispositivo (simulado no MVP).</div>
        <input type="file" id="docFile" accept=".pdf,image/*" style="display:block;margin:12px 0" />
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="docCancela">Cancelar</button>
          <button class="btn btn-pri btn-sm" id="docEnvia">Enviar documento</button>
        </div>`);
      $("#docCancela").onclick = fecharModal;
      $("#docEnvia").onclick = () => {
        const fInput = $("#docFile");
        const nome = fInput.files[0] ? fInput.files[0].name : (tipo.toLowerCase() + ".pdf");
        const existente = u.documentos.find((x) => x.tipo === tipo);
        if (existente) { existente.nome = nome; existente.status = u.status === "reprovado" ? "em_analise" : "em_analise"; }
        else u.documentos.push({ tipo, nome, status: "em_analise" });
        if (u.status === "pendente" || u.status === "reprovado") u.status = "em_analise";
        DB.salvar();
        fecharModal();
        toast(`${tipo} enviado — em análise.`, "ok");
        render();
      };
    });
  };
  render();
}

/* ---------- Mural de oportunidades (RF04) ---------- */
function viewProfMural() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  if (u.status !== "aprovado") {
    app.innerHTML = `<div class="card vazio">🔒 O mural de oportunidades fica disponível após a aprovação do cadastro.</div>`;
    return;
  }
  const ops = dados.servicos.filter((s) => !s.diarias?.length && s.status === "oportunidade" && s.pagamentoStatus === "confirmado" && !(s.recusasProfissionais || []).some((r) => r.profissionalId === u.id));
  const vagasDiarias = dados.servicos.flatMap((s) => (s.diarias || []).filter((d) => s.pagamentoStatus === "confirmado" && (!u.areas?.length || u.areas.includes(s.tipo)) && ["publicada", "convite"].includes(d.status) && !d.idProfissional && (d.status === "publicada" || d.convites?.includes(u.id)) && !d.recusas?.some((r) => r.profissionalId === u.id)).map((d) => ({ s, d })));
  const render = () => {
    app.innerHTML = `
      <h2>🗂️ Oportunidades disponíveis</h2>
      <p class="card-sub" style="margin-bottom:14px">Encontre serviços disponíveis na sua região e escolha os que deseja aceitar.</p>
      <div class="lista">
        ${vagasDiarias.map(({ s, d }) => `<div class="card"><h3>${escaparTextoDemo(s.tipo)} · diária de ${escaparTextoDemo(fmtDataLonga(d.data))}</h3><p class="card-sub">${d.status === "convite" ? "Convite especial da plataforma" : "Diária publicada por Operações"} · ${escaparTextoDemo(formatarEndereco(s.endereco))}</p><div class="linha"><span>Valor líquido</span><b>${fmtBrl(liquidoDaDiaria(d))}</b></div><div class="flex"><button class="btn btn-verde btn-sm" data-aceitar-diaria="${s.id}|${d.data}">Aceitar diária</button><button class="btn btn-contorno btn-sm" data-recusar-diaria="${s.id}|${d.data}">Recusar</button></div></div>`).join("")}
        ${ops.length ? ops.map((s) => `
          <div class="card">
            <div class="flex-between" style="margin-bottom:8px">
              <b>${s.tipo}</b> ${chipStatus(s.status)}
            </div>
            <div class="linha"><span>📍 Local</span><b>${formatarEndereco(s.endereco)}</b></div>
            <div class="linha"><span>📅 Quando</span><b>${fmtDataLonga(s.data)} às ${formatarHorario(s.hora)}</b></div>
            <div class="linha"><span>⏱ Duração</span><b>${horaHoras(s.duracaoMin)}</b></div>
            <div class="linha"><span>🧺 Escopo</span><b>${s.comodos ? s.comodos + " cômodos" : s.areaM2 + " m²"}${s.adicionais.length ? " + " + s.adicionais.join(", ") : ""}</b></div>
            <div class="linha"><span>🧑 Cliente</span><b>${s.nomeCliente}</b></div>
            <div class="linha" style="font-size:1.05rem;border-top:2px solid var(--borda)"><span><b>Valor</b></span><b class="montante pos">${fmtBrl(liquidoDe(s))}</b></div>
            <div class="flex" style="margin-top:12px">
              <button class="btn btn-verde" style="flex:1" data-aceita="${s.id}">✓ Aceitar</button>
              <button class="btn btn-contorno" style="flex:1" data-recusa="${s.id}">✕ Recusar</button>
            </div>
            </div>`).join("") : !vagasDiarias.length ? `<div class="card vazio">Nenhuma oportunidade no momento. Novas ofertas chegam quando clientes agendam! 🧹</div>` : ""}
      </div>`;

    $$('[data-aceitar-diaria]').forEach((b) => b.onclick = () => {
      const [id, data] = b.dataset.aceitarDiaria.split("|"); const s = dados.servicos.find((x) => x.id === id); const d = s?.diarias?.find((x) => x.data === data);
      if (!d || d.idProfissional || !["publicada", "convite"].includes(d.status)) return;
      d.idProfissional = u.id; d.status = "aceita"; resumoDiarias(s); registrarMudancaServico(s, `Diária ${data} aceita por ${u.nome}`); DB.salvar(); viewProfMural();
    });
    $$('[data-recusar-diaria]').forEach((b) => b.onclick = () => {
      const [id, data] = b.dataset.recusarDiaria.split("|"); const s = dados.servicos.find((x) => x.id === id); const d = s?.diarias?.find((x) => x.data === data);
      if (!d) return; d.recusas = d.recusas || []; d.recusas.push({ profissionalId: u.id, data: new Date().toISOString() }); registrarMudancaServico(s, `Convite da diária ${data} recusado por ${u.nome}`); DB.salvar(); viewProfMural();
    });

    $$("[data-aceita]").forEach((b) => b.onclick = () => {
      const s = ops.find((x) => x.id === b.dataset.aceita);
      s.status = "aceito"; s.idProfissional = u.id;
      s.timeline = s.timeline || []; s.timeline.push({ status: "aceito", data: hojeISO(0), hora: agoraHora() });
      DB.salvar();
      toast("Serviço aceito e vinculado à sua agenda! 📅", "ok");
      render();
    });
    $$("[data-recusa]").forEach((b) => b.onclick = () => {
      const s = ops.find((x) => x.id === b.dataset.recusa);
      abrirModal(`<h3>Recusar oportunidade?</h3><p class="card-sub">Ela continuará disponível para outros profissionais. Sua justificativa ficará registrada para análise.</p><form id="formRecusarOportunidade"><div class="field"><label for="motivoRecusaOportunidade">Justificativa</label><textarea id="motivoRecusaOportunidade" required maxlength="400"></textarea></div><div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="voltarRecusaOportunidade">Voltar</button><button type="submit" class="btn btn-pri btn-sm">Recusar</button></div></form>`);
      $("#voltarRecusaOportunidade").onclick = fecharModal;
      $("#formRecusarOportunidade").onsubmit = (evento) => {
        evento.preventDefault();
        const motivo = $("#motivoRecusaOportunidade").value.trim();
        if (!motivo || !s || s.status !== "oportunidade") return;
        s.recusasProfissionais = s.recusasProfissionais || [];
        s.recusasProfissionais.push({ profissionalId: u.id, motivo, data: new Date().toISOString(), impactoAvaliacao: "pendente de análise" });
        dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${u.nome} recusou a oportunidade ${s.id}. Justificativa: ${motivo}` });
        DB.salvar(); ops.splice(ops.indexOf(s), 1); fecharModal(); render(); toast("Recusa registrada.", "ok");
      };
    });
  };
  render();
}

/* ---------- Serviços do profissional ---------- */
function viewProfServicos() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.diarias?.length ? s.diarias.some((d) => d.idProfissional === u.id) : s.idProfissional === u.id).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
  app.innerHTML = `
    <h2>📅 Agendamentos e serviços</h2>
    <p class="card-sub" style="margin-bottom:14px">Agenda de serviços aceitos e histórico.</p>
    <div class="lista">
      ${meus.length ? meus.map(cardServico).join("") : `<div class="card vazio">Você ainda não aceitou serviços.</div>`}
    </div>`;
  $$(".item[data-servico]").forEach((el) => el.onclick = () => navegar(`/profissional/servico/${el.dataset.servico}`));
}

/* ---------- Serviço ativo: check-in/out + checklist + evidências (RF05/RF21) ---------- */
async function reduzirEvidencia(arquivo) {
  const url = URL.createObjectURL(arquivo);
  try {
    const imagem = new Image();
    await new Promise((resolver, rejeitar) => {
      imagem.onload = resolver;
      imagem.onerror = rejeitar;
      imagem.src = url;
    });
    const limite = 900;
    const escala = Math.min(1, limite / Math.max(imagem.naturalWidth, imagem.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(imagem.naturalWidth * escala));
    canvas.height = Math.max(1, Math.round(imagem.naturalHeight * escala));
    canvas.getContext("2d").drawImage(imagem, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.68);
  } finally { URL.revokeObjectURL(url); }
}

function viewProfServico(id) {
  const app = $("#app");
  const dados = DB.dados();
  const s = dados.servicos.find((x) => x.id === id);
  const u = usuarioAtual();
  if (!s || (s.diarias?.length ? !s.diarias.some((d) => d.idProfissional === u?.id) : s.idProfissional !== u?.id)) { toast("Serviço não encontrado.", "erro"); navegar("/profissional/servicos"); return; }
  if (s.diarias?.length) { viewProfServicoDiario(s, u); return; }
  const cfg = dados.config;
  const cheque = s.checklist && s.checklist.length ? s.checklist : cfg.checklist[s.tipo] ? cfg.checklist[s.tipo].map((t) => ({ tarefa: t, feita: false })) : [];
  const render = () => {
    const feitas = cheque.filter((c) => c.feita).length;
    const pctCheck = cheque.length ? Math.round((feitas / cheque.length) * 100) : 0;
    const podeEditarEvidencias = ["em_andamento", "concluido", "avaliado"].includes(s.status) && !s.operacaoConfirmadaEm;
    app.innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="navegar('/profissional/servicos')">← Meus serviços</button>
      <h2 style="margin:8px 0 4px">${s.tipo} — ${fmtDataCurta(s.data)} às ${formatarHorario(s.hora)}</h2>
      <div style="margin-bottom:12px">${chipStatus(s.status)} ${s.recorrencia !== "unica" ? `<span class="chip chip-pri">🔁 ${s.recorrencia}</span>` : ""}</div>
      ${s.cancelamentos?.length ? `<p class="card-sub">Última alteração: ${escaparTextoDemo(s.cancelamentos.at(-1).motivo)}</p>` : ""}

      <div class="grid-2 servico-detalhes">
        <div class="card">
          <h3 style="margin-bottom:10px">📍 Dados do atendimento</h3>
          <div class="linha"><span>Cliente</span><b>${s.nomeCliente}</b></div>
          <div class="linha"><span>Endereço</span><b>${formatarEndereco(s.endereco)}</b></div>
          <div class="linha"><span>Duração prevista</span><b>${horaHoras(s.duracaoMin)}</b></div>
          <div class="linha"><span>Valor</span><b class="montante pos">${fmtBrl(liquidoDe(s))}</b></div>
          ${diasDoContrato(s).length > 1 ? `<div class="linha"><span>Dias do contrato</span><b>${diasDoContrato(s).map(fmtDataCurta).join(", ")}</b></div>` : ""}
          ${s.checkinAt ? `<div class="linha"><span>Check-in</span><b>${s.checkinAt}</b></div>` : ""}
          ${s.checkoutAt ? `<div class="linha"><span>Check-out</span><b>${s.checkoutAt}</b></div>` : ""}
          ${s.observacoes ? `<div class="aviso aviso-info" style="margin-top:8px">📝 ${s.observacoes}</div>` : ""}
        </div>
        <div class="card">
          <h3 style="margin-bottom:10px">🕐 Execução</h3>
          <div class="center" style="margin:6px 0 12px">
            ${s.status === "em_andamento" ? `<div class="kpi-valor" style="font-size:2rem">${horaHoras(new Date() - new Date(s.checkinAt.replace(" ", "T")) > 0 ? Math.round((new Date() - new Date(s.checkinAt.replace(" ", "T"))) / 60000) : 0)}</div><div class="card-sub">tempo de serviço</div>`
              : `<div class="kpi-valor" style="color:var(--pri)">${s.status === "concluido" || s.status === "avaliado" ? "✅ Concluído" : "Aguardando início"}</div>`}
          </div>
          ${s.status === "aceito" ? `
            <button class="btn btn-pri btn-lg" id="bCheckin" ${s.pagamentoStatus === "ajuste_pendente" ? "disabled" : ""}>📍 Realizar check-in</button>
            ${s.pagamentoStatus === "ajuste_pendente" ? '<p class="card-sub">Aguarde a confirmação do pagamento adicional do cliente.</p>' : ""}
            <p class="card-sub" style="text-align:center;margin-top:8px">Valida a presença via geolocalização do dispositivo.</p>` : ""}
          ${s.status === "em_andamento" ? `
            <div class="barra verde" style="margin-bottom:8px"><span style="width:${pctCheck}%"></span></div>
            <div class="card-sub" style="margin-bottom:10px">Checklist: ${feitas}/${cheque.length} tarefas</div>
            <button class="btn btn-verde btn-lg" id="bCheckout" ${pctCheck < 100 || s.pagamentoStatus === "ajuste_pendente" || (diasDoContrato(s).length > 1 && diasDoContrato(s).at(-1) > hojeISO(0)) ? "disabled" : ""}>✅ Finalizar (check-out)</button>
            ${diasDoContrato(s).length > 1 && diasDoContrato(s).at(-1) > hojeISO(0) ? `<p class="card-sub">Check-out final disponível no último dia do contrato: ${fmtDataLonga(diasDoContrato(s).at(-1))}.</p>` : ""}
            ${pctCheck < 100 ? `<p class="card-sub" style="text-align:center;margin-top:6px">Complete o checklist de qualidade para liberar o check-out.</p>` : ""}` : ""}
        </div>
      </div>

      ${s.status === "em_andamento" || s.status === "concluido" || s.status === "avaliado" ? `
      <div class="card">
        <div class="flex-between"><h3 style="margin-bottom:10px">✅ Checklist de qualidade</h3><span class="chip ${pctCheck === 100 ? "chip-verde" : "chip-ambar"}">${pctCheck}%</span></div>
        ${cheque.map((c, i) => `
          <label class="checklist-item"><input type="checkbox" class="chk" data-i="${i}" ${c.feita ? "checked" : ""} ${s.status === "concluido" || s.status === "avaliado" ? "disabled" : ""} /><span style="flex:1;${c.feita ? "text-decoration:line-through;color:var(--texto-fraco)" : ""}">${c.tarefa}</span></label>`).join("")}
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">📸 Evidências e observações</h3>
        ${evidenciasServicoHtml(s, podeEditarEvidencias)}
        ${podeEditarEvidencias ? `
          <button type="button" class="btn btn-ghost btn-sm" id="bFoto" aria-expanded="false">＋ Anexar foto/evidência</button>
          <div class="flex evidencia-acoes" id="opcoesFoto" hidden><button type="button" class="btn btn-contorno btn-sm" id="bGaleria">🖼️ Galeria</button><button type="button" class="btn btn-contorno btn-sm" id="bCamera">📷 Câmera</button></div>
          <input id="fotoGaleria" type="file" accept="image/*" hidden />
          <input id="fotoCamera" type="file" accept="image/*" capture="environment" hidden />
          <div class="field" style="margin-top:10px"><label>Observações</label><textarea id="bObs">${s.observacoes || ""}</textarea></div>` : ""}
      </div>` : ""}

      ${["concluido", "avaliado"].includes(s.status) ? `<div class="card">
        <h3>⭐ Avaliação do cliente pelo profissional</h3>
        ${s.avaliacaoProfissional ? `<p class="card-sub">${listarEstrelas(s.avaliacaoProfissional.nota)} · ${escaparTextoDemo(s.avaliacaoProfissional.comentario)}</p>` : '<p class="card-sub">Registre sua avaliação para que Operações possa concluir a validação.</p><button class="btn btn-pri btn-sm" id="bAvaliarCliente">Avaliar cliente</button>'}
      </div>` : ""}

      <div class="flex servico-acoes" style="margin-top:6px">
        ${chatServicoAberto(s) ? `<button class="btn btn-contorno" id="bChat">💬 Falar com o Cliente</button>` : `<span class="card-sub">Chat encerrado ou ainda não liberado.</span>`}
        ${s.status === "aceito" && !s.checkinAt ? '<button class="btn btn-contorno" id="bCancelarParticipacao">Cancelar participação com justificativa</button>' : ""}
      </div>`;

    if ($("#bCheckin")) $("#bCheckin").onclick = () => fazerCheckin(s, render);
    if ($("#bCheckout")) $("#bCheckout").onclick = () => fazerCheckout(s, cheque, feitas, render);
    if ($("#bChat")) $("#bChat").onclick = () => abrirChat(s);
    if ($("#bCancelarParticipacao")) $("#bCancelarParticipacao").onclick = () => abrirCancelamentoServico(s, "profissional", () => navegar("/profissional/servicos"));
    if ($("#bAvaliarCliente")) $("#bAvaliarCliente").onclick = () => abrirAvaliacaoCliente(s, render);
    if ($("#bFoto")) $("#bFoto").onclick = () => {
      const opcoes = $("#opcoesFoto");
      opcoes.hidden = !opcoes.hidden;
      $("#bFoto").setAttribute("aria-expanded", String(!opcoes.hidden));
    };
    $$('[data-remover-evidencia]').forEach((botao) => botao.onclick = () => {
      const indice = Number(botao.dataset.removerEvidencia);
      confirmar('<h3>Retirar esta foto?</h3><p class="card-sub">Ela deixará de aparecer para o cliente e para Operações.</p>', () => {
        s.evidencias.splice(indice, 1); DB.salvar();
        if (CLOUD.connected) CLOUD.push().catch(() => toast("Foto retirada neste aparelho; sincronização pendente.", "erro"));
        render(); toast("Foto retirada.", "ok");
      });
    });
    if ($("#bGaleria")) $("#bGaleria").onclick = () => $("#fotoGaleria").click();
    if ($("#bCamera")) $("#bCamera").onclick = () => $("#fotoCamera").click();
    ["#fotoGaleria", "#fotoCamera"].forEach((seletor) => {
      const campo = $(seletor);
      if (campo) campo.onchange = async () => {
        const arquivo = campo.files?.[0];
        if (!arquivo) return;
        if (!arquivo.type.startsWith("image/")) { toast("Selecione uma imagem.", "erro"); return; }
        if ((s.evidencias || []).filter((item) => typeof item === "object").length >= 5) { toast("Limite de 5 fotos por serviço.", "erro"); return; }
        try {
          const imagem = await reduzirEvidencia(arquivo);
          s.evidencias = s.evidencias || [];
          s.evidencias.push({ nome: arquivo.name || "Foto do serviço", imagem, data: new Date().toISOString() });
          DB.salvar();
          if (CLOUD.connected) {
            try { await CLOUD.push(); }
            catch (_) { toast("Foto salva neste aparelho; sincronização pendente.", "erro"); }
          }
          render(); toast("Foto anexada ao serviço.", "ok");
        } catch (erro) { toast("Não foi possível ler a foto. Tente outra imagem.", "erro"); }
      };
    });
    if ($("#bObs")) $("#bObs").onchange = (e) => { s.observacoes = e.target.value; DB.salvar(); };
    $$("#app input[data-i]").forEach((cb) => cb.onchange = (e) => {
      cheque[Number(e.target.dataset.i)].feita = e.target.checked;
      s.checklist = cheque;
      DB.salvar();
      render();
    });
  };
  render();
}

function abrirAvaliacaoCliente(s, render) {
  if (!s.checkoutAt || s.avaliacaoProfissional) return;
  abrirModal(`<h3>⭐ Avaliar ${escaparTextoDemo(s.nomeCliente)}</h3>
    <p class="card-sub">Avalie a comunicação e as condições encontradas no atendimento.</p>
    <div class="field"><label for="notaCliente">Nota</label><select id="notaCliente">${[5,4,3,2,1].map((n) => `<option value="${n}">${n} estrela${n > 1 ? "s" : ""}</option>`).join("")}</select></div>
    <div class="field"><label for="comentarioCliente">Comentário</label><textarea id="comentarioCliente" maxlength="500" placeholder="Como foi a experiência?"></textarea></div>
    <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="cancelarAvaliacaoCliente">Cancelar</button><button class="btn btn-verde btn-sm" id="salvarAvaliacaoCliente">Enviar avaliação</button></div>`);
  $("#cancelarAvaliacaoCliente").onclick = fecharModal;
  $("#salvarAvaliacaoCliente").onclick = () => {
    s.avaliacaoProfissional = { nota: Number($("#notaCliente").value), comentario: $("#comentarioCliente").value.trim() || "Sem comentário.", data: new Date().toISOString() };
    s.timeline = s.timeline || [];
    s.timeline.push({ status: "avaliacao_profissional", data: hojeISO(0), hora: agoraHora() });
    DB.salvar(); fecharModal(); render(); toast("Avaliação registrada.", "ok");
  };
}

function fazerCheckin(s, render) {
  if (s.pagamentoStatus === "ajuste_pendente") { toast("Aguarde o pagamento adicional do cliente.", "erro"); return; }
  const concluir = (info) => {
    s.status = "em_andamento";
    s.checkinAt = `${hojeISO(0)} ${agoraHora()}`;
    s.timeline = s.timeline || [];
    s.timeline.push({ status: "em_andamento", data: hojeISO(0), hora: agoraHora() });
    DB.salvar();
    toast(`${info ? info + " · " : ""}Check-in realizado! Serviço em andamento. 🧽`, "ok");
    render();
  };
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const d = distanciaKm(pos.coords.latitude, pos.coords.longitude, s.endereco.lat, s.endereco.lng);
        concluir(`GPS: ${d.toFixed(1)} km do local${d > 3 ? " (abaixo do raio previsto)" : ""}`);
      },
      () => concluir("Geolocalização indisponível — presença validada manualmente (simulação)."),
      { timeout: 5000 }
    );
  } else {
    concluir("Geolocalização indisponível — presença validada manualmente (simulação).");
  }
}

function fazerCheckout(s, cheque, feitas, render) {
  if (s.pagamentoStatus === "ajuste_pendente") { toast("O contrato ainda tem pagamento adicional pendente.", "erro"); return; }
  if (diasDoContrato(s).length > 1 && diasDoContrato(s).at(-1) > hojeISO(0)) { toast("O check-out final só é permitido no último dia do contrato.", "erro"); return; }
  const pct = cheque.length ? Math.round((feitas / cheque.length) * 100) : 100;
  if (pct < 100) { toast("Complete o checklist de qualidade para finalizar.", "erro"); return; }
  confirmar(`<h3>Finalizar o serviço?</h3><p class="card-sub">Depois do check-out, cliente e profissional avaliam o atendimento. Operações confere as evidências antes de liberar o repasse de ${fmtBrl(liquidoDe(s))}.</p>`, () => {
    s.status = "concluido";
    s.checkoutAt = `${hojeISO(0)} ${agoraHora()}`;
    s.timeline = s.timeline || [];
    s.timeline.push({ status: "concluido", data: hojeISO(0), hora: agoraHora() });
    const u = usuarioAtual();
    DB.dados().logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `Serviço (${s.tipo}) concluído por ${u.nome} — aguardando avaliações e conferência de Operações.` });
    DB.salvar();
    toast("Check-out registrado. Faça sua avaliação do cliente. 💚", "ok");
    render();
  });
}

/* ---------- Financeiro e saques (RF06) ---------- */
function viewProfFinanceiro() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.diarias?.length ? s.diarias.some((d) => d.idProfissional === u.id) : s.idProfissional === u.id);
  const ganhoMeu = (s) => s.diarias?.length ? s.diarias.filter((d) => d.status === "concluida" && d.idProfissional === u.id).reduce((n, d) => n + liquidoDaDiaria(d), 0) : liquidoDe(s);
  const brutoMeu = (s) => s.diarias?.length ? s.diarias.filter((d) => d.status === "concluida" && d.idProfissional === u.id).reduce((n, d) => n + Number(d.valor || 0), 0) : brutoDe(s);
  const totalBruto = meus.filter((s) => ["concluido", "avaliado"].includes(s.status)).reduce((t, s) => t + brutoMeu(s), 0);
  const totalLiquido = meus.filter((s) => ["concluido", "avaliado"].includes(s.status)).reduce((t, s) => t + ganhoMeu(s), 0);
  const totalPendente = meus.filter((s) => ["concluido", "avaliado"].includes(s.status) && !s.repasseEm).reduce((t, s) => t + ganhoMeu(s), 0);

  const render = () => {
    app.innerHTML = `
      <h2>💰 Financeiro</h2>
      <p class="card-sub" style="margin-bottom:14px">Acompanhe seus ganhos e solicite transferências via PIX.</p>

      <div class="grid-3">
        <div class="card kpi-card" style="border-color:#bbf7d0"><div class="kpi-valor pos montante">${fmtBrl(u.saldoDisponivel)}</div><div class="kpi-rotulo">Disponível p/ saque</div></div>
        <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(totalPendente)}</div><div class="kpi-rotulo">Em validação / repasse</div></div>
        <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(totalLiquido)}</div><div class="kpi-rotulo">Total recebido</div></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">Últimas movimentações</h3>
        ${u.extrato.length ? u.extrato.map((m) => `
          <div class="linha"><span>${fmtDataCurta(m.data)} · ${m.desc}</span><b class="montante ${Number(m.valor) >= 0 ? "pos" : "neg"}">${Number(m.valor) >= 0 ? "+" : ""}${fmtBrl(m.valor)}</b></div>`).join("")
          : `<div class="vazio">Ainda sem movimentações.</div>`}
      </div>

      <button class="btn btn-verde btn-lg" id="bSaque" ${u.saldoDisponivel <= 0 ? "disabled" : ""}>🔑 Solicitar saque via PIX</button>
      ${u.saldoDisponivel <= 0 ? `<p class="card-sub" style="text-align:center;margin-top:6px">Nenhum saldo disponível no momento.</p>` : ""}`;

    $("#bSaque").onclick = () => {
      abrirModal(`
        <h3>🔑 Solicitar saque</h3>
        <p class="card-sub" style="margin-bottom:10px">Saldo disponível: <b class="pos">${fmtBrl(u.saldoDisponivel)}</b></p>
        <div class="field"><label>Valor (R$)</label><input id="sQtd" type="number" min="1" max="${u.saldoDisponivel}" value="${u.saldoDisponivel}" /></div>
        <div class="field"><label>Chave PIX</label><input id="sPix" placeholder="CPF, e-mail, telefone ou chave aleatória" /></div>
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="sCancela">Cancelar</button>
          <button class="btn btn-verde btn-sm" id="sConfirma">Solicitar</button>
        </div>`);
      $("#sCancela").onclick = fecharModal;
      $("#sConfirma").onclick = () => {
        const qtd = Number($("#sQtd").value) || 0;
        const pix = $("#sPix").value.trim();
        if (qtd <= 0 || qtd > u.saldoDisponivel) { toast("Valor inválido.", "erro"); return; }
        if (!pix) { toast("Informe uma chave PIX.", "erro"); return; }
        u.saldoDisponivel = Math.round((u.saldoDisponivel - qtd) * 100) / 100;
        u.extrato.unshift({ data: hojeISO(0), desc: "Saque via PIX solicitado", valor: -qtd });
        DB.salvar();
        fecharModal();
        toast("Saque solicitado! O valor será enviado via PIX (simulado).", "ok");
        render();
      };
    };
  };
  render();
}

/* ---------- Aguid@Educação (RF07) ---------- */
const CURSOS_QUIZ = {
  c1: [
    { p: "Para superfícies lisas (mesa, bancada), o ideal é:", o: ["Pano seco", "Pano úmido com produto diluído", "Palha de aço"], r: 1 },
    { p: "Antes de usar um produto, o recomendado é:", o: ["Ler o rótulo e seguir a diluição", "Usar sempre puro", "Misturar com outro produto"], r: 0 },
    { p: "A ordem correta numa limpeza de cima para baixo evita:", o: ["Cheiro forte", "Retrabalho (sujeira voltar)", "Gastar mais água"], r: 1 },
  ],
  c2: [
    { p: "Qual rotina garante um atendimento padronizado?", o: ["Fazer de cabeça", "Seguir o checklist de qualidade", "Só o que o cliente pedir"], r: 1 },
    { p: "Ao chegar no local, o primeiro passo é:", o: ["Começar a limpar", "Apresentar-se e confirmar o escopo com o cliente", "Pedir o pagamento"], r: 1 },
  ],
  c3: [
    { p: "Em pós-obra, a poeira fina deve ser removida primeiro com:", o: ["Água em excesso", "Aspirador ou pano levemente úmido", "Vassoura seca"], r: 1 },
    { p: "Rejuntes e bancadas recém-instalados devem ser limpos com:", o: ["Ácido forte", "Produto neutro diluído", "Palha de aço"], r: 1 },
  ],
  c4: [
    { p: "A melhor postura ao entrar na casa do cliente é:", o: ["Ir direto ao serviço", "Ser cordial, apresentar-se e seguir o combinado", "Pedir folga"], r: 1 },
    { p: "Para segurança no atendimento, o profissional deve:", o: ["Ignorar riscos", "Usar EPI adequado (luvas, calçado fechado)", "Trabalhar rápido sem proteção"], r: 1 },
  ],
};

function viewProfEducacao() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const render = () => {
    const cursos = dados.config.cursos || [];
    const selados = (u.cursos || []).filter((c) => c.concluido).length;
    const progressoGeral = cursos.length ? Math.round(cursos.reduce((s, c) => s + ((u.cursos || []).find((x) => x.idCurso === c.id)?.progresso || 0), 0) / cursos.length) : 0;
    const horas = cursos.reduce((s, c) => s + (Number(c.min) || 0), 0);
    const nivel = progressoGeral >= 75 ? "Avançado" : progressoGeral >= 40 ? "Intermediário" : "Iniciante";
    const destaques = cursos.slice(0, 2);
    app.innerHTML = `
      <div class="education-heading">
        <div><h2>Aguid@Educação</h2><p>Aprenda, acompanhe seu progresso e desenvolva suas habilidades profissionais.</p><span>Cursos, trilhas, vídeos e questionários para você se qualificar e avançar na carreira.</span></div>
        <span class="education-heading-icon">🎓</span>
      </div>
      <div class="education-kpis">
        <div class="education-kpi"><span class="education-kpi-icon">🎓</span><div><small>Cursos concluídos</small><strong>${selados}</strong><a href="#" data-scroll-cursos>Continue assim!</a></div></div>
        <div class="education-kpi"><span class="education-kpi-icon">📖</span><div><small>Horas de aprendizado</small><strong>${Math.floor(horas / 60)}h ${horas % 60}m</strong><em>Trilha atual</em></div></div>
        <div class="education-kpi"><span class="education-kpi-icon">🏆</span><div><small>Certificados conquistados</small><strong>${(u.selos || []).length}</strong><a href="#certificados" data-scroll-certificados>Ver todos</a></div></div>
        <div class="education-kpi"><span class="education-kpi-icon">↗</span><div><small>Nível atual</small><strong>${nivel}</strong><em>${Math.max(0, 100 - progressoGeral)} pts para o próximo nível</em><div class="education-mini-progress"><span style="width:${progressoGeral}%"></span></div></div></div>
      </div>
      <div class="education-columns">
        <div class="education-main-column">
          <section class="education-card" id="cursos">
            <div class="education-card-head"><div><h3>Cursos em andamento</h3><p>Assista aos vídeos e avance no seu ritmo.</p></div><button class="btn btn-ghost btn-sm" data-ver-cursos>Ver todos</button></div>
            <div class="education-course-list">
              ${destaques.map((c) => {
                const meu = (u.cursos || []).find((x) => x.idCurso === c.id);
                const prog = meu ? meu.progresso : 0;
                return `<article class="education-course-row" data-curso="${c.id}">
                  <div class="education-thumbnail" style="${c.poster ? `background-image:url('${c.poster}')` : ""}"><span>▶</span></div>
                  <div class="education-course-info"><h4>${c.titulo}</h4><p>${c.desc}</p><div class="education-progress-line"><div class="barra"><span style="width:${prog}%"></span></div><b>${prog}%</b></div></div>
                  <div class="education-course-meta"><span>◷ ${c.videoDuracao || `${c.min} min`}</span><button class="btn ${prog === 100 ? "btn-contorno" : "btn-pri"} btn-sm">${prog === 100 ? "Rever" : prog > 0 ? "Continuar" : "Iniciar"}</button></div>
                </article>`;
              }).join("")}
            </div>
          </section>
          <section class="education-card" id="trilhas">
            <div class="education-card-head"><div><h3>Trilhas de aprendizagem</h3><p>Organize seu próximo passo profissional.</p></div><button class="btn btn-ghost btn-sm" data-scroll-trilhas>Ver todas as trilhas</button></div>
            <div class="education-trails">
              ${[
                ["⭐", "Trilha Profissional de Limpeza", "Do básico ao avançado: torne-se um especialista.", 70, "8/12 cursos", "blue"],
                ["◌", "Sustentabilidade na Limpeza", "Práticas sustentáveis e produtos ecológicos.", 40, "3/5 cursos", "green"],
                ["♙", "Gestão e Carreira", "Desenvolva habilidades de gestão e empreendedorismo.", 20, "1/5 cursos", "purple"],
              ].map((t) => `<div class="education-trail"><span class="education-trail-icon ${t[5]}">${t[0]}</span><h4>${t[1]}</h4><p>${t[2]}</p><div class="education-progress-line"><div class="barra"><span style="width:${t[3]}%"></span></div><b>${t[3]}%</b></div><small>${t[4]}</small></div>`).join("")}
            </div>
          </section>
          <section class="education-card" id="categorias">
            <div class="education-card-head"><div><h3>Categorias de cursos</h3></div><button class="btn btn-ghost btn-sm" data-scroll-categorias>Ver todas</button></div>
            <div class="education-categories">${[["♨", "Técnicas", "18 cursos"], ["▣", "Higienização", "10 cursos"], ["♧", "Atendimento", "8 cursos"], ["↗", "Gestão e Negócios", "6 cursos"], ["♢", "Segurança", "7 cursos"], ["◒", "Sustentabilidade", "5 cursos"]].map((c) => `<div><span>${c[0]}</span><b>${c[1]}</b><small>${c[2]}</small></div>`).join("")}</div>
          </section>
          <div class="education-tip"><span>ⓘ</span><div><b>Aprendizado que gera oportunidades!</b><p>Profissionais certificados têm mais chances de receber serviços e melhores avaliações.</p></div><button class="btn btn-contorno btn-sm" data-ver-beneficios>Ver benefícios →</button></div>
        </div>
        <aside class="education-side-column">
          <section class="education-card" id="certificados"><div class="education-card-head"><h3>Certificados recentes</h3><button class="btn btn-ghost btn-sm" data-scroll-certificados>Ver todos</button></div>${(u.selos || []).slice(0, 3).map((s) => `<div class="education-certificate"><span>♢</span><div><b>${s}</b><small>Concluído recentemente</small></div><em>Válido</em></div>`).join("") || `<p class="card-sub">Conclua um curso para desbloquear certificados.</p>`}<a class="education-link" href="#certificados" data-scroll-certificados>Ver todos os certificados →</a></section>
          <section class="education-card"><div class="education-card-head"><h3>Recomendados para você</h3><button class="btn btn-ghost btn-sm" data-scroll-cursos>Ver todos</button></div>${cursos.slice(2, 4).map((c) => `<div class="education-recommended" data-curso="${c.id}"><span class="education-recommended-thumb">▶</span><div><b>${c.titulo}</b><small>◷ ${c.min} min</small></div><button class="btn btn-contorno btn-sm">Iniciar curso</button></div>`).join("")}</section>
          <section class="education-help"><span>◉</span><h3>Precisa de ajuda?</h3><p>Fale com nossa equipe de suporte educacional.</p><button class="btn btn-contorno btn-sm" data-falar-suporte>Falar com o suporte →</button></section>
        </aside>
      </div>`;
    $$('[data-curso]').forEach((el) => el.onclick = () => abrirCurso(cursos.find((x) => x.id === el.dataset.curso), u, render));
    $$('[data-ver-cursos], [data-scroll-cursos]').forEach((el) => el.onclick = (e) => { e.preventDefault(); $("#cursos")?.scrollIntoView({ behavior: "smooth" }); });
    $$('[data-scroll-certificados]').forEach((el) => el.onclick = (e) => { e.preventDefault(); $("#certificados")?.scrollIntoView({ behavior: "smooth", block: "start" }); });
    $$('[data-scroll-trilhas]').forEach((el) => el.onclick = () => $("#trilhas")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    $$('[data-scroll-categorias]').forEach((el) => el.onclick = () => $("#categorias")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    $$('[data-ver-beneficios]').forEach((el) => el.onclick = () => {
      abrirModal(`
      <div class="education-modal-heading"><div><span class="chip chip-pri">Aguid@Educação</span><h3>Aprendizado que gera oportunidades</h3><p>A capacitação ajuda a padronizar o serviço e fortalecer a confiança do cliente.</p></div><button class="icon-btn" id="beneficiosFechaTopo" aria-label="Fechar">×</button></div>
      <ul class="lista-check" style="margin:0">
        <li>Mais preparo para executar diferentes tipos de limpeza.</li>
        <li>Checklist para reduzir esquecimentos e retrabalho.</li>
        <li>Certificados que apoiam a apresentação profissional.</li>
        <li>Melhor acompanhamento do progresso e das próximas trilhas.</li>
      </ul>
      <div class="modal-acoes"><button class="btn btn-pri btn-sm" id="beneficiosFecha">Fechar</button></div>`);
      $("#beneficiosFechaTopo").onclick = fecharModal;
      $("#beneficiosFecha").onclick = fecharModal;
    });
    $$('[data-falar-suporte]').forEach((el) => el.onclick = () => abrirConversaSuporte(u));
  };
  render();
}

function abrirCurso(curso, u, render) {
  const quiz = CURSOS_QUIZ[curso.id] || [];
  const respondidas = new Set();
  let videoAssistido = !curso.video;
  abrirModal(`
    <div class="education-modal-heading"><div><span class="chip chip-pri">${curso.nivel}</span><h3>${curso.titulo}</h3><p>${curso.desc}</p></div><button class="icon-btn" id="cFechaTopo" aria-label="Fechar">×</button></div>
    ${curso.video ? `<div class="education-player"><video id="cursoVideo" controls preload="metadata" poster="${curso.poster || ""}"><source src="${curso.video}" type="video/mp4">Seu navegador não consegue reproduzir este vídeo.</video><div class="education-player-meta"><span>▶ Vídeo demonstrativo</span><b>${curso.videoDuracao || "Aula em vídeo"}</b></div></div>` : `<div class="education-video-empty"><span>▶</span><b>Vídeo desta aula em produção</b><small>O questionário já está disponível para teste.</small></div>`}
    <div class="aviso aviso-info">Assista ao conteúdo e responda ao questionário para registrar seu progresso.</div>
    <h3 style="margin:14px 0 6px">📝 Questionário rápido</h3>
    <div class="card-sub" style="margin-bottom:10px">Responda para concluir o curso e ganhar o selo de qualificação.</div>
    ${quiz.map((q, qi) => `
      <div style="margin-bottom:14px">
        <b style="font-size:.9rem">${qi + 1}. ${q.p}</b>
        <div class="flex-col" style="gap:6px;margin-top:6px">
          ${q.o.map((op, oi) => `<label class="checklist-item" style="cursor:pointer;margin-bottom:0"><input type="radio" name="q${qi}" data-q="${qi}" data-r="${oi}" /> <span>${op}</span></label>`).join("")}
        </div>
      </div>`).join("")}
    <div class="modal-acoes">
      <button class="btn btn-contorno btn-sm" id="cCancela">Fechar</button>
      <button class="btn btn-pri btn-sm" id="cConclui">Concluir curso</button>
    </div>`);
  $("#cursoVideo")?.addEventListener("ended", () => { videoAssistido = true; toast("Vídeo concluído. Agora responda ao questionário.", "ok"); });
  $("#cFechaTopo").onclick = fecharModal;
  $$('input[data-q]').forEach((r) => r.onchange = () => respondidas.add(Number(r.dataset.q)));
  $("#cCancela").onclick = fecharModal;
  $("#cConclui").onclick = () => {
    let certas = 0;
    quiz.forEach((q, qi) => {
      const escolhida = document.querySelector(`input[name="q${qi}"]:checked`);
      if (escolhida && Number(escolhida.dataset.r) === q.r) certas++;
    });
    if (!videoAssistido) { toast("Assista ao vídeo até o final antes de concluir.", "erro"); return; }
    if (respondidas.size < quiz.length) { toast("Responda todas as perguntas.", "erro"); return; }
    if (certas < quiz.length) { toast(`Você acertou ${certas}/${quiz.length}. Reveja o conteúdo e tente de novo!`, "erro"); return; }
    u.cursos = u.cursos || [];
    const ex = u.cursos.find((x) => x.idCurso === curso.id);
    if (ex) { ex.progresso = 100; ex.concluido = true; } else u.cursos.push({ idCurso: curso.id, progresso: 100, concluido: true });
    DB.salvar();
    fecharModal();
    toast(`Curso "${curso.titulo}" concluído! 🎖️`, "ok");
    render();
  };
}

/* ---------- Mensagens do profissional ---------- */
function viewProfMensagens() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idProfissional === u.id).sort((a, b) => b.data.localeCompare(a.data));
  app.innerHTML = `
    <h2>💬 Mensagens</h2>
    <p class="card-sub" style="margin-bottom:14px">Chat interno com seus clientes — sem expor números.</p>
    ${cartaoSuporteUsuario()}
    <div class="lista">
      ${meus.length ? meus.map((s) => `
        <div class="item" data-svc="${s.id}">
          <span class="item-icone">💬</span>
          <div class="item-corpo">
            <div class="item-titulo">${s.nomeCliente} — ${s.tipo}</div>
            <div class="item-sub">${(s.chat || []).length ? "Última: " + s.chat[s.chat.length - 1].texto : "Nenhuma mensagem ainda"}</div>
          </div>
          <span class="tag">${(s.chat || []).length}</span>
        </div>`).join("") : `<div class="card vazio">Você ainda não tem conversas.</div>`}
    </div>`;
  $$("[data-svc]").forEach((el) => el.onclick = () => abrirChat(dados.servicos.find((x) => x.id === el.dataset.svc)));
  $("#abrirSuporteUsuario").onclick = () => abrirConversaSuporte(u, viewProfMensagens);
}
