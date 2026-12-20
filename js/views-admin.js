"use strict";

/* ============================================================
   Aguid@Help — Telas do Administrador (Gestão)
   RF16, RF17, RF18, RF19, RF20, RF21
   ============================================================ */

function viewAdminDashboard() {
  const app = $("#app");
  const dados = DB.dados();
  const aguardandoSuporte = podeVerSuporte() ? conversasAguardandoSuporte() : 0;
  const profs = dados.usuarios.profissionais;
  const clis = dados.usuarios.clientes;
  const serv = dados.servicos;
  const concluidos = serv.filter((s) => ["concluido", "avaliado"].includes(s.status));
  const faturamento = concluidos.reduce((t, s) => t + brutoDe(s), 0);
  const comissoes = concluidos.reduce((t, s) => t + comissaoDe(s), 0);
  const aptoRepasse = concluidos.filter(prontoParaRepasse).reduce((t, s) => t + liquidoDe(s), 0);
  const ativos = serv.filter((s) => ["oportunidade", "aceito", "em_andamento"].includes(s.status));
  const emAndamento = serv.filter((s) => s.status === "em_andamento");
  const aprovados = profs.filter((p) => p.status === "aprovado");
  const pendentes = profs.filter((p) => ["pendente", "em_analise", "correcao_solicitada"].includes(p.status));
  const reprovados = profs.filter((p) => ["reprovado", "recusado"].includes(p.status));
  const profissionaisAtivos = new Set(emAndamento.map((s) => s.idProfissional).filter(Boolean)).size;
  const porStatus = [
    ["oportunidade", "Oportunidades", "pri"],
    ["aceito", "Aceitos", "azul"],
    ["em_andamento", "Em andamento", "verde"],
    ["concluido", "Concluídos", "roxo"],
    ["avaliado", "Avaliados", "ambar"],
    ["cancelado", "Cancelados", "vermelho"],
  ].map(([st, label, tone]) => ({ st, label, tone, qtd: serv.filter((s) => s.status === st).length }));
  const maxSt = Math.max(1, ...porStatus.map((x) => x.qtd));
  const logs = dados.logs || [];

  app.innerHTML = `
    <div class="admin-dashboard">
      <div class="admin-dashboard-heading"><div><span class="perfil-kicker">Visão geral da operação</span><h2>🛡️ Dashboard gerencial</h2><p>Indicadores para acompanhar usuários, serviços, aprovações e resultados financeiros.</p></div>${contaEquipeDemo ? "" : '<a class="btn btn-contorno btn-sm" href="#/admin/equipe">Abrir equipe</a>'}</div>

      ${podeVerSuporte() ? `<section class="card admin-panel suporte-cabecalho">
        <div><h3>Suporte</h3><p class="card-sub">${aguardandoSuporte} ${aguardandoSuporte === 1 ? "conversa aguardando" : "conversas aguardando"} resposta</p></div>
        <a class="btn btn-pri btn-sm" href="#/admin/suporte">Abrir suporte</a>
      </section>` : ""}

      <section class="admin-metrics">
        <div class="admin-metric"><span class="admin-metric-icon blue">👥</span><div><strong>${clis.length}</strong><small>Clientes cadastrados</small><em>Base ativa da plataforma</em></div></div>
        <div class="admin-metric"><span class="admin-metric-icon purple">🧹</span><div><strong>${profs.length}</strong><small>Profissionais</small><em>${aprovados.length} aprovados</em></div></div>
        <div class="admin-metric"><span class="admin-metric-icon green">⚡</span><div><strong>${emAndamento.length}</strong><small>Serviços em andamento</small><em>${profissionaisAtivos} profissionais em atendimento</em></div></div>
        <div class="admin-metric"><span class="admin-metric-icon amber">⏳</span><div><strong>${pendentes.length}</strong><small>Cadastros pendentes</small><em>${reprovados.length} reprovados</em></div></div>
      </section>

      <section class="admin-finance-strip${contaEquipeDemo ? " admin-finance-resumo" : ""}">
        <div><small>Serviços concluídos (bruto)</small><strong class="montante">${fmtBrl(faturamento)}</strong></div>
        <div><small>Comissões previstas</small><strong class="montante pos">${fmtBrl(comissoes)}</strong></div>
        <div><small>Apto para repasse</small><strong class="montante">${fmtBrl(aptoRepasse)}</strong></div>
        ${contaEquipeDemo ? "" : '<a class="btn btn-contorno btn-sm" href="#/admin/repasses">Ver repasses →</a>'}
      </section>

      <div class="admin-dashboard-grid">
        <section class="card admin-panel"><div class="admin-panel-heading"><div><h3>Serviços por status</h3><p>Distribuição atual da operação.</p></div><span class="tag">${serv.length} no total</span></div><div class="admin-status-list">
          ${porStatus.map((x) => `<div class="admin-status-row"><span class="admin-status-label">${x.label}</span><div class="admin-status-track"><span class="${x.tone}" style="width:${Math.max(x.qtd ? 5 : 0, Math.round((x.qtd / maxSt) * 100))}%"></span></div><b>${x.qtd}</b></div>`).join("")}
        </div></section>

        <section class="card admin-panel"><div class="admin-panel-heading"><div><h3>Cadastros e aprovação</h3><p>Situação dos profissionais cadastrados.</p></div>${contaEquipeDemo ? "" : '<a class="btn btn-ghost btn-sm" href="#/admin/usuarios">Ver usuários</a>'}</div><div class="admin-approval-grid"><div><strong>${aprovados.length}</strong><span>Aprovados</span></div><div><strong>${pendentes.length}</strong><span>Pendentes</span></div><div><strong>${reprovados.length}</strong><span>Reprovados</span></div></div><div class="admin-approval-note">${pendentes.length ? `Existem ${pendentes.length} cadastro(s) aguardando decisão.` : "Nenhum cadastro pendente no momento."}</div></section>
      </div>

      <div class="admin-dashboard-grid">
        <section class="card admin-panel"><div class="admin-panel-heading"><div><h3>Serviços em andamento</h3><p>Acompanhamento dos atendimentos ativos.</p></div>${contaEquipeDemo ? "" : '<a class="btn btn-ghost btn-sm" href="#/admin/monitoramento">Monitorar</a>'}</div>${emAndamento.length ? `<div class="lista admin-active-services">${emAndamento.map(cardServico).join("")}</div>` : `<div class="vazio">Nenhum serviço em execução agora.</div>`}</section>
        <section class="card admin-panel"><div class="admin-panel-heading"><div><h3>Atividade recente</h3><p>Últimos eventos registrados.</p></div><span class="tag">${logs.length} eventos</span></div><div class="admin-feed">${logs.slice(0, 6).map((l) => `<div class="admin-feed-item"><span>•</span><div><b>${l.msg}</b><small>${l.data}</small></div></div>`).join("") || `<div class="vazio">Nenhuma atividade registrada.</div>`}</div></section>
      </div>
    </div>`;

  if (!contaEquipeDemo || ["operacoes", "administracao"].includes(contaEquipeDemo.area)) $$(".admin-active-services [data-servico]").forEach((el) => el.onclick = () => navegar(`/admin/servico/${el.dataset.servico}`));
}

/* ---------- Gestão de usuários ---------- */
function viewAdminUsuarios() {
  const app = $("#app");
  const dados = DB.dados();
  let busca = "";
  let filtroPerfil = "todos";

  const montarLista = () => [
    ...dados.usuarios.clientes.map((u) => ({ ...u, tipo: "Cliente" })),
    ...dados.usuarios.profissionais.map((u) => ({ ...u, tipo: "Profissional" })),
  ];

  const servicosDoUsuario = (u) => dados.servicos.filter((s) =>
    u.tipo === "Cliente" ? s.idCliente === u.id : s.idProfissional === u.id
  );

  const rotuloStatus = (u) => {
    if (u.excluido) return `<span class="chip chip-cinza">Anonimizado</span>`;
    return u.status ? chipStatus(u.status) : `<span class="chip chip-verde">Ativo</span>`;
  };

  const render = () => {
    const termo = busca.trim().toLowerCase();
    const lista = montarLista().filter((u) => {
      const batePerfil = filtroPerfil === "todos" || u.tipo === filtroPerfil;
      const bateBusca = !termo || [u.nome, u.email, u.cpf, u.telefone].some((v) => String(v || "").toLowerCase().includes(termo));
      return batePerfil && bateBusca;
    });
    const totalAtivos = montarLista().filter((u) => !u.excluido && (!u.status || u.status === "aprovado")).length;
    const totalAnonimizados = montarLista().filter((u) => u.excluido).length;

    app.innerHTML = `
      <h2>👥 Gestão de usuários</h2>
      <p class="card-sub" style="margin-bottom:14px">Consulte clientes e profissionais. A exclusão preserva históricos de serviços quando necessário.</p>

      <div class="grid-3">
        <div class="card kpi-card"><div class="kpi-valor">${montarLista().length}</div><div class="kpi-rotulo">Contas cadastradas</div></div>
        <div class="card kpi-card"><div class="kpi-valor">${totalAtivos}</div><div class="kpi-rotulo">Contas ativas</div></div>
        <div class="card kpi-card"><div class="kpi-valor">${totalAnonimizados}</div><div class="kpi-rotulo">Anonimizadas</div></div>
      </div>

      <div class="card">
        <div class="grid-2">
          <div class="field"><label for="uBusca">Pesquisar</label><input id="uBusca" value="${busca}" placeholder="Nome, e-mail, CPF ou telefone" /></div>
          <div class="field"><label for="uPerfil">Perfil</label><select id="uPerfil"><option value="todos">Todos</option><option value="Cliente" ${filtroPerfil === "Cliente" ? "selected" : ""}>Clientes</option><option value="Profissional" ${filtroPerfil === "Profissional" ? "selected" : ""}>Profissionais</option></select></div>
        </div>
      </div>

      <div class="card scroll-x">
        <table class="tabela">
          <thead><tr><th>Usuário</th><th>Perfil</th><th>CPF</th><th>Contato</th><th>Status</th><th>Serviços</th><th>Ações</th></tr></thead>
          <tbody>
            ${lista.length ? lista.map((u) => `
              <tr>
                <td><div class="flex" style="gap:8px"><span class="avatar">${inicialNome(u.nome)}</span><div><b>${u.nome}</b><div class="card-sub">${u.email}</div></div></div></td>
                <td>${u.tipo}</td>
                <td><div><b>${u.cpf || "—"}</b></div>${u.cpf ? `<div class="card-sub">${validarCPF(u.cpf) ? "CPF válido" : "CPF inválido"}</div>` : `<div class="card-sub">Anonimizado</div>`}</td>
                <td>${u.telefone || "—"}</td>
                <td>${rotuloStatus(u)}</td>
                <td>${u.excluido ? (u.servicosAnonimizados || 0) : servicosDoUsuario(u).length}</td>
                <td><div class="acoes">
                  <button class="btn btn-ghost btn-sm" data-usuario-ver="${u.tipo}:${u.id}">Ver</button>
                  ${podeCorrigirDadosCadastrais() && !u.excluido ? `<button class="btn btn-contorno btn-sm" data-usuario-corrigir="${u.tipo}:${u.id}">Corrigir dados</button>` : ""}
                  ${podeRedefinirAcessoAdministrativo() && !u.excluido ? `<button class="btn btn-contorno btn-sm" data-usuario-acesso="${u.tipo}:${u.id}">Redefinir acesso</button>` : ""}
                  ${contaEquipeDemo ? (contaEquipeDemo.area === "cadastros" ? botoesDecisaoCadastroDemo(u, u.tipo) : "") : `
                    ${u.tipo === "Profissional" && !u.excluido ? `
                      ${u.status !== "aprovado" ? `<button class="btn btn-verde btn-sm" data-usuario-aprovar="${u.id}">Aprovar</button>` : ""}
                      ${u.status !== "reprovado" ? `<button class="btn btn-contorno btn-sm" data-usuario-reprovar="${u.id}">Reprovar</button>` : ""}` : ""}
                    ${!u.excluido ? `<button class="btn btn-vermelho btn-sm" data-usuario-excluir="${u.tipo}:${u.id}">Excluir dados pessoais</button>` : `<button class="btn btn-contorno btn-sm" data-usuario-limpar="${u.tipo}:${u.id}">Limpar referências</button>`}`}
                </div></td>
              </tr>`).join("") : `<tr><td colspan="7"><div class="vazio">Nenhum usuário encontrado.</div></td></tr>`}
          </tbody>
        </table>
      </div>
      ${podeRedefinirAcessoAdministrativo() ? `<div class="card scroll-x"><h3 style="margin-bottom:10px">Equipe administrativa</h3><p class="card-sub" style="margin-bottom:10px">Alterações de acesso e dados exigem confirmação de identidade.</p><table class="tabela"><thead><tr><th>Nome</th><th>Área</th><th>E-mail</th><th>Ações</th></tr></thead><tbody>${dados.admin.filter((u) => u.area && u.id !== sessao.id).map((u) => `<tr><td>${escaparTextoDemo(u.nome)}</td><td>${escaparTextoDemo(AREAS_EQUIPE[u.area]?.nome || u.area)}</td><td>${escaparTextoDemo(u.email)}</td><td><div class="acoes"><button class="btn btn-contorno btn-sm" data-equipe-acesso="${u.id}">Redefinir acesso</button>${!contaEquipeDemo ? `<button class="btn btn-contorno btn-sm" data-equipe-corrigir="${u.id}">Corrigir dados</button>` : ""}</div></td></tr>`).join("")}</tbody></table></div>` : ""}`;

    $("#uBusca").oninput = (e) => { busca = e.target.value; render(); const campo = $("#uBusca"); campo.focus(); campo.setSelectionRange(campo.value.length, campo.value.length); };
    $("#uPerfil").onchange = (e) => { filtroPerfil = e.target.value; render(); };
    if (contaEquipeDemo) ligarDecisoesCadastroDemo(dados, render);
    $$('[data-usuario-acesso]').forEach((botao) => botao.onclick = () => {
      if (!podeRedefinirAcessoAdministrativo()) return;
      const [tipo, id] = botao.dataset.usuarioAcesso.split(":");
      const lista = tipo === "Cliente" ? dados.usuarios.clientes : dados.usuarios.profissionais;
      abrirRedefinicaoAdministrativa(lista.find((u) => u.id === id));
    });
    $$('[data-equipe-acesso]').forEach((botao) => botao.onclick = () => {
      if (!podeRedefinirAcessoAdministrativo()) return;
      abrirRedefinicaoAdministrativa(dados.admin.find((u) => u.id === botao.dataset.equipeAcesso));
    });
    $$('[data-usuario-corrigir]').forEach((botao) => botao.onclick = () => {
      if (!podeCorrigirDadosCadastrais()) return;
      const [tipo, id] = botao.dataset.usuarioCorrigir.split(":");
      const lista = tipo === "Cliente" ? dados.usuarios.clientes : dados.usuarios.profissionais;
      abrirCorrecaoCadastral(lista.find((u) => u.id === id), tipo, render);
    });
    $$('[data-equipe-corrigir]').forEach((botao) => botao.onclick = () => {
      if (!podeCorrigirDadosCadastrais()) return;
      abrirCorrecaoCadastral(dados.admin.find((u) => u.id === botao.dataset.equipeCorrigir), "Administrativo", render);
    });

    $$('[data-usuario-ver]').forEach((botao) => botao.onclick = () => {
      const [tipo, id] = botao.dataset.usuarioVer.split(":");
      const u = tipo === "Cliente" ? dados.usuarios.clientes.find((x) => x.id === id) : dados.usuarios.profissionais.find((x) => x.id === id);
      if (!u) return;
      abrirModal(`
        <h3>👤 ${u.nome}</h3>
        <div class="lista" style="margin-top:10px">
          <div class="linha"><span>Perfil</span><b>${tipo}</b></div>
          <div class="linha"><span>E-mail</span><b>${u.email || "—"}</b></div>
          <div class="linha"><span>Telefone</span><b>${u.telefone || "—"}</b></div>
          <div class="linha"><span>CPF</span><b>${u.cpf || "Anonimizado"}</b></div>
          <div class="linha"><span>Serviços relacionados</span><b>${servicosDoUsuario({ ...u, tipo }).length}</b></div>
          <div class="linha"><span>Status</span>${rotuloStatus({ ...u, tipo })}</div>
          ${u.motivoRecusa ? `<div class="linha"><span>Motivo</span><b>${escaparTextoDemo(u.motivoRecusa)}</b></div>` : ""}
          ${tipo === "Profissional" ? `<div class="linha"><span>Áreas</span><b>${(u.areas || []).join(", ") || "—"}</b></div>` : ""}
        </div>
        <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="uFecha">Fechar</button></div>`);
      $("#uFecha").onclick = fecharModal;
    });

    $$('[data-usuario-aprovar]').forEach((botao) => botao.onclick = () => {
      const p = dados.usuarios.profissionais.find((x) => x.id === botao.dataset.usuarioAprovar);
      if (!p) return;
      confirmar(`<h3>Aprovar ${p.nome}?</h3><p class="card-sub">O CPF <b>${p.cpf || "não informado"}</b> foi validado no cadastro. O profissional será liberado para receber oportunidades.</p>`, () => {
        if (!documentosProfissionalAprovados(p)) { toast("Aprove os quatro documentos obrigatórios primeiro.", "erro"); return; }
        p.status = "aprovado";
        p.selos = ["Perfil verificado"];
        dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${p.nome} aprovado(a) pela administração na gestão de usuários.` });
        DB.salvar();
        render();
        toast(`${p.nome} aprovado! ✅`);
      });
    });

    $$('[data-usuario-reprovar]').forEach((botao) => botao.onclick = () => {
      const p = dados.usuarios.profissionais.find((x) => x.id === botao.dataset.usuarioReprovar);
      if (!p) return;
      abrirModal(`
        <h3>Reprovar ${p.nome}?</h3>
        <div class="field"><label for="uMotivo">Motivo da reprovação</label>
          <select id="uMotivo">
            <option>Documento de antecedentes criminais ausente</option>
            <option>Documento ilegível ou inválido</option>
            <option>Dados cadastrais inconsistentes</option>
            <option>Outro motivo</option>
          </select>
        </div>
        <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="uCancela">Cancelar</button><button class="btn btn-vermelho btn-sm" id="uConfirmaReprova">Reprovar</button></div>`);
      $("#uCancela").onclick = fecharModal;
      $("#uConfirmaReprova").onclick = () => {
        p.status = "reprovado";
        p.motivoRecusa = $("#uMotivo").value;
        dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${p.nome} reprovado(a) na gestão de usuários: ${p.motivoRecusa}` });
        DB.salvar();
        fecharModal();
        render();
        toast("Cadastro reprovado.");
      };
    });

    $$('[data-usuario-excluir]').forEach((botao) => botao.onclick = () => {
      const [tipo, id] = botao.dataset.usuarioExcluir.split(":");
      const listaBase = tipo === "Cliente" ? dados.usuarios.clientes : dados.usuarios.profissionais;
      const u = listaBase.find((x) => x.id === id);
      if (!u) return;
      const relacionados = servicosDoUsuario({ ...u, tipo });
      const texto = relacionados.length
        ? `Os dados pessoais serão apagados definitivamente e ${relacionados.length} serviço(s) permanecerão apenas como histórico anonimizado. O mesmo CPF poderá ser cadastrado novamente.`
        : "Todos os dados pessoais serão apagados e o cadastro será removido. O mesmo CPF poderá ser cadastrado novamente.";
      confirmar(`<h3>Excluir dados pessoais de ${u.nome}?</h3><p class="card-sub">${texto}</p>`, () => {
        if (relacionados.length) {
          anonimizarDadosUsuario(dados, u, tipo);
          toast("Dados pessoais apagados; histórico anonimizado.", "ok");
        } else {
          removerDadosAtendimento(dados, u.id);
          const i = listaBase.findIndex((x) => x.id === id);
          if (i >= 0) listaBase.splice(i, 1);
          toast("Conta excluída.", "ok");
        }
        dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${tipo}: dados pessoais excluídos pela administração; histórico preservado de forma anonimizada.` });
        DB.salvar();
        render();
      });
    });

    $$('[data-usuario-limpar]').forEach((botao) => botao.onclick = () => {
      const [tipo, id] = botao.dataset.usuarioLimpar.split(":");
      const listaBase = tipo === "Cliente" ? dados.usuarios.clientes : dados.usuarios.profissionais;
      const u = listaBase.find((x) => x.id === id);
      if (!u) return;
      const relacionados = servicosDoUsuario({ ...u, tipo });
      confirmar(`<h3>Limpar referências pessoais?</h3><p class="card-sub">Serão removidas cópias de dados pessoais que ainda estejam nos ${relacionados.length} serviço(s) histórico(s). Valores, datas e status operacionais serão preservados.</p>`, () => {
        anonimizarDadosUsuario(dados, u, tipo);
        dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${tipo}: referências pessoais removidas de histórico anonimizado.` });
        DB.salvar();
        render();
        toast("Referências pessoais removidas do histórico.", "ok");
      });
    });
  };
  render();
}

function abrirCorrecaoCadastral(usuario, tipo, atualizar = () => {}, protocoloInicial = "") {
  if (!podeCorrigirDadosCadastrais() || !usuario || usuario.excluido || (tipo === "Administrativo" && contaEquipeDemo)) return;
  abrirModal(`<h3>Corrigir dados de ${escaparTextoDemo(usuario.nome)}</h3>
    <p class="card-sub">Registre o protocolo do atendimento e confirme a identidade antes de alterar dados sensíveis.</p>
    <div class="field"><label for="corrProtocolo">Protocolo do atendimento</label><input id="corrProtocolo" maxlength="60" placeholder="Ex.: AC123 ou AT123" value="${escaparTextoDemo(protocoloInicial)}" /></div>
    <div class="field"><label for="corrNome">Nome e sobrenome</label><input id="corrNome" value="${escaparTextoDemo(usuario.nome)}" maxlength="100" /></div>
    <div class="field"><label for="corrEmail">E-mail</label><input id="corrEmail" type="email" value="${escaparTextoDemo(usuario.email)}" maxlength="120" /></div>
    <div class="field"><label for="corrTelefone">Telefone (WhatsApp)</label><input id="corrTelefone" inputmode="tel" value="${escaparTextoDemo(usuario.telefone || "")}" /></div>
    <div class="field"><label for="corrCpf">CPF</label><input id="corrCpf" inputmode="numeric" value="${escaparTextoDemo(usuario.cpf || "")}" /></div>
    <div class="field"><label for="corrNascimento">Data de nascimento</label><input id="corrNascimento" type="date" value="${escaparTextoDemo(usuario.nascimento || "")}" /></div>
    <label class="cadastro-opcao"><input id="corrIdentidade" type="checkbox" /><span>Confirmei a identidade e os novos contatos por outros meios</span></label>
    <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="corrCancelar">Cancelar</button><button class="btn btn-pri btn-sm" id="corrSalvar">Salvar correção</button></div>`);
  $("#corrCancelar").onclick = fecharModal;
  $("#corrSalvar").onclick = () => {
    if (!podeCorrigirDadosCadastrais()) return;
    const protocolo = $("#corrProtocolo").value.trim();
    const nome = $("#corrNome").value.trim();
    const email = $("#corrEmail").value.trim().toLowerCase();
    const telefone = formatarTelefone($("#corrTelefone").value.trim());
    const cpf = formatarCPF($("#corrCpf").value.trim());
    const nascimento = $("#corrNascimento").value;
    if (!protocolo || !$("#corrIdentidade").checked) { toast("Informe o protocolo e confirme a identidade.", "erro"); return; }
    const administrativo = tipo === "Administrativo";
    if (nome.split(/\s+/).length < 2 || !validarEmail(email) || (!administrativo || telefone ? !validarTelefoneWhatsApp(telefone) : false) || (!administrativo || cpf ? !validarCPF(cpf) : false) || (nascimento && !validarMaioridade(nascimento, 18))) { toast("Confira nome, e-mail, telefone, CPF e data de nascimento.", "erro"); return; }
    const dados = DB.dados();
    const outras = [...dados.usuarios.clientes, ...dados.usuarios.profissionais, ...dados.admin].filter((u) => u.id !== usuario.id && !u.excluido);
    if (outras.some((u) => u.email?.toLowerCase() === email)) { toast("E-mail já cadastrado.", "erro"); return; }
    if (telefone && outras.some((u) => String(u.telefone || "").replace(/\D/g, "") === telefone.replace(/\D/g, ""))) { toast("Telefone já cadastrado.", "erro"); return; }
    if (cpf && outras.some((u) => String(u.cpf || "").replace(/\D/g, "") === cpf.replace(/\D/g, ""))) { toast("CPF já cadastrado.", "erro"); return; }
    const novos = { nome, email, telefone, cpf, nascimento };
    const campos = Object.keys(novos).filter((campo) => (usuario[campo] || "") !== (novos[campo] || ""));
    if (!campos.length) { toast("Nenhuma alteração encontrada.", "erro"); return; }
    Object.assign(usuario, novos);
    usuario.emailVerificado = true;
    if (telefone) usuario.telefoneVerificado = true;
    if (tipo === "Cliente" && campos.includes("nome")) dados.servicos.filter((s) => s.idCliente === usuario.id).forEach((s) => { s.nomeCliente = nome; });
    registrarGestaoUsuario(usuario, `Dados de ${tipo.toLowerCase()} corrigidos · campos: ${campos.join(", ")}`, `Protocolo ${protocolo}`);
    DB.salvar();
    fecharModal();
    atualizar();
    toast("Dados corrigidos e vinculados ao protocolo.", "ok");
  };
}

/* ---------- Moderação (RF17) ---------- */
function viewAdminModeracao() {
  const app = $("#app");
  const dados = DB.dados();
  const render = () => {
    const lista = dados.usuarios.profissionais;
    app.innerHTML = `
      <h2>🔎 Curadoria e moderação</h2>
      <p class="card-sub" style="margin-bottom:14px">Analise documentos e aprove ou reprove perfis.</p>
      <div class="card scroll-x">
        <table class="tabela">
          <thead><tr><th>Profissional</th><th>Áreas</th><th>Documentos</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            ${lista.map((p) => `
              <tr>
                <td>
                  <div class="flex" style="gap:8px">
                    <span class="avatar">${inicialNome(p.nome)}</span>
                    <div><b>${p.nome}</b><div class="card-sub">${p.email}</div></div>
                  </div>
                </td>
                <td>${p.areas.join(", ") || "—"}</td>
                <td><span class="tag">${p.documentos.length}/4</span></td>
                <td>${p.excluido ? `<span class="chip chip-cinza">Anonimizado</span>` : chipStatus(p.status)}</td>
                <td>
                  <div class="acoes">
                    ${!p.excluido ? `<button class="btn btn-ghost btn-sm" data-docs="${p.id}">📄</button>
                    ${contaEquipeDemo ? botoesDecisaoCadastroDemo(p, "Profissional") : `${p.status !== "aprovado" ? `<button class="btn btn-verde btn-sm" data-aprov="${p.id}">Aprovar</button>` : ""}
                    ${p.status !== "reprovado" ? `<button class="btn btn-vermelho btn-sm" data-reprov="${p.id}">Reprovar</button>` : ""}`}` : `<span class="card-sub">Sem ações</span>`}
                  </div>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;

    if (contaEquipeDemo) ligarDecisoesCadastroDemo(dados, render);
    $$("[data-docs]").forEach((b) => b.onclick = () => {
      const p = lista.find((x) => x.id === b.dataset.docs);
      abrirModal(`
        <h3>📄 Documentos — ${p.nome}</h3>
        ${p.documentos.length ? `<div class="lista" style="margin-top:10px">
          ${p.documentos.map((d) => `<div class="doc-item"><span>📄</span><div class="nome">${d.tipo}</div><div class="status">${d.status === "aprovado" ? "✓" : d.status === "em_analise" ? "⏳" : "✕"}</div></div>`).join("")}
        </div>` : `<div class="vazio">Nenhum documento enviado.</div>`}
        ${p.documentos.filter((d) => d.status === "em_analise").length ? `<button class="btn btn-pri btn-sm btn-lg" id="dAprovaTodos">✓ Aprovar documentos em análise</button>` : ""}
        <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="dFecha">Fechar</button></div>`);
      $("#dFecha").onclick = fecharModal;
      if ($("#dAprovaTodos")) $("#dAprovaTodos").onclick = () => {
        p.documentos.forEach((d) => { if (d.status === "em_analise") d.status = "aprovado"; });
        registrarGestaoUsuario(p, "Documentos em análise aprovados");
        DB.salvar(); fecharModal(); render(); toast("Documentos aprovados.");
      };
    });

    $$("[data-aprov]").forEach((b) => b.onclick = () => {
      const p = lista.find((x) => x.id === b.dataset.aprov);
      confirmar(`<h3>Aprovar ${p.nome}?</h3><p class="card-sub">O profissional será liberado para receber oportunidades no mural.</p>`, () => {
        if (!documentosProfissionalAprovados(p)) { toast("Aprove os quatro documentos obrigatórios primeiro.", "erro"); return; }
        p.status = "aprovado";
        p.selos = ["Perfil verificado"];
        registrarGestaoUsuario(p, "Cadastro aprovado pela curadoria");
        DB.salvar(); render(); toast(`${p.nome} aprovado! ✅`);
      });
    });
    $$("[data-reprov]").forEach((b) => b.onclick = () => {
      const p = lista.find((x) => x.id === b.dataset.reprov);
      abrirModal(`
        <h3>Reprovar ${p.nome}?</h3>
        <div class="field"><label>Motivo da reprovação</label>
          <select id="rMotivo">
            <option>Documento de antecedentes criminais ausente</option>
            <option>Documento ilegível ou inválido</option>
            <option>Dados cadastrais inconsistentes</option>
            <option>Outro motivo</option>
          </select>
        </div>
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="rCancela">Cancelar</button>
          <button class="btn btn-vermelho btn-sm" id="rConfirma">Reprovar</button>
        </div>`);
      $("#rCancela").onclick = fecharModal;
      $("#rConfirma").onclick = () => {
        p.status = "reprovado";
        p.motivoRecusa = $("#rMotivo").value;
        registrarGestaoUsuario(p, "Cadastro reprovado pela curadoria", p.motivoRecusa);
        DB.salvar(); fecharModal(); render(); toast("Cadastro reprovado.");
      };
    });
  };
  render();
}

/* ---------- Monitoramento (RF18) ---------- */
function viewAdminMonitoramento() {
  const app = $("#app");
  const dados = DB.dadosBase();
  const ativos = dados.servicos.filter((s) => ["aceito", "em_andamento"].includes(s.status));
  const aguardandoConfirmacao = dados.servicos.filter((s) => ["concluido", "avaliado"].includes(s.status) && !s.operacaoConfirmadaEm);
  app.innerHTML = `
    <h2>🛰️ Monitoramento em tempo real</h2>
    <p class="card-sub" style="margin-bottom:14px">Acompanhe a execução dos serviços ativos. Mapa logístico com Google Maps API (simulado).</p>
    <div class="card" style="background:var(--pri-claro);border-color:#bfdbfe;margin-bottom:14px">
      <div class="flex-between">
        <div><b>🗺️ Mapa operacional</b><div class="card-sub">Marcadores gerados a partir dos check-ins dos profissionais.</div></div>
        <button class="btn btn-pri btn-sm" id="bRecarregar">Recarregar</button>
      </div>
    </div>
    <div class="lista">
      ${ativos.length ? ativos.map((s) => `
        <button class="item operacao-item" type="button" data-admin-servico="${escaparTextoDemo(s.id)}">
          <span class="item-icone">${s.status === "em_andamento" ? "🧽" : "📅"}</span>
          <div class="item-corpo">
            <div class="item-titulo">${s.tipo} — ${s.nomeCliente}</div>
            <div class="item-sub">${formatarEndereco(s.endereco)} <span class="tag">lat ${s.endereco.lat?.toFixed(4)} / lng ${s.endereco.lng?.toFixed(4)}</span></div>
          </div>
          <div>${chipStatus(s.status)}</div>
        </button>`).join("") : `<div class="card vazio">Nenhum serviço ativo no momento.</div>`}
    </div>
    <section class="card" style="margin-top:14px"><div class="flex-between"><div><h3>Todos os agendamentos</h3><p class="card-sub">Abra qualquer serviço para consultar e resolver alterações administrativas.</p></div><span class="tag">${dados.servicos.length}</span></div><div class="operacao-lista">${dados.servicos.map((s) => `<button class="operacao-resumo" type="button" data-admin-servico="${escaparTextoDemo(s.id)}"><span><b>${escaparTextoDemo(s.tipo)} · ${escaparTextoDemo(s.id)}</b><small>${escaparTextoDemo(s.nomeCliente || "Cliente")} · ${escaparTextoDemo(fmtDataCurta(s.data))} às ${escaparTextoDemo(formatarHorario(s.hora))}</small></span>${chipStatus(s.status)}</button>`).join("") || '<p class="card-sub">Nenhum serviço cadastrado.</p>'}</div></section>
    ${aguardandoConfirmacao.length ? `<section class="card" style="margin-top:14px"><h3>Finalizações aguardando confirmação</h3><p class="card-sub">Confira checklist, foto e avaliações das duas partes antes de encerrar o chat do serviço.</p><div class="lista">${aguardandoConfirmacao.map((s) => {
      const pendencias = pendenciasFinalizacao(s);
      return `<div class="card"><h3>${escaparTextoDemo(s.tipo)} — ${escaparTextoDemo(s.nomeCliente)}</h3><p class="card-sub">${formatarEndereco(s.endereco)} · ${s.id}</p>${s.diarias?.length ? fichaDiarias(s) : `<h4 style="margin-top:12px">Fotos e evidências</h4>${evidenciasServicoHtml(s)}`}${s.observacoes ? `<p class="card-sub"><b>Observações:</b> ${escaparTextoDemo(s.observacoes)}</p>` : ""}<p class="card-sub">Avaliação do cliente: ${s.avaliacao ? `${s.avaliacao.nota}/5` : "pendente"} · Avaliação do profissional: ${s.avaliacaoProfissional ? `${s.avaliacaoProfissional.nota}/5` : "pendente"}</p>${pendencias.length ? `<p class="aviso aviso-info">Falta: ${pendencias.join(", ")}.</p>` : `<label class="flex" style="margin:14px 0"><input type="checkbox" data-revisao-operacao="${s.id}" /> Conferi o serviço e as evidências</label><button class="btn btn-pri btn-sm" data-confirmar-operacao="${s.id}" disabled>Confirmar finalização</button>`}</div>`;
    }).join("")}</div></section>` : ""}`;
  $("#bRecarregar").onclick = async () => {
    if (CLOUD.connected) await CLOUD.pull();
    viewAdminMonitoramento();
    toast(CLOUD.lastError || "Dados atualizados.", CLOUD.lastError ? "erro" : "ok");
  };
  $$("[data-admin-servico]").forEach((botao) => botao.onclick = () => navegar(`/admin/servico/${botao.dataset.adminServico}`));
  $$('[data-revisao-operacao]').forEach((campo) => campo.onchange = () => {
    const botao = $$('[data-confirmar-operacao]').find((item) => item.dataset.confirmarOperacao === campo.dataset.revisaoOperacao);
    if (botao) botao.disabled = !campo.checked;
  });
  $$('[data-confirmar-operacao]').forEach((botao) => botao.onclick = () => {
    const servico = dados.servicos.find((s) => s.id === botao.dataset.confirmarOperacao);
    if (!servico || pendenciasFinalizacao(servico).length || servico.operacaoConfirmadaEm) return;
    const agora = `${hojeISO(0)} ${agoraHora()}`;
    servico.operacaoConfirmadaEm = agora;
    servico.chatEncerradoEm = agora;
    servico.timeline = servico.timeline || [];
    servico.timeline.push({ status: "operacao_confirmada", data: hojeISO(0), hora: agoraHora() });
    dados.logs.unshift({ id: uid("log"), data: agora, msg: `Operações confirmou a finalização do serviço ${servico.id}. Chat encerrado.` });
    DB.salvarBase();
    toast("Finalização confirmada e chat encerrado.", "ok");
    viewAdminMonitoramento();
  });
}

/* ---------- Repasses (RF20) ---------- */
function viewAdminRepasses() {
  const app = $("#app");
  const dados = DB.dados();
  const render = () => {
    const concluidos = dados.servicos.filter((s) => (s.diarias?.length ? profissionaisDaDiaria(s).length : s.idProfissional) && ["concluido", "avaliado"].includes(s.status) && !s.repasseEm);
    const aptos = concluidos.filter(prontoParaRepasse);
    const totalApto = aptos.reduce((soma, s) => soma + liquidoDoContrato(s), 0);
    const totalEmValidacao = concluidos.filter((s) => !prontoParaRepasse(s)).reduce((soma, s) => soma + liquidoDoContrato(s), 0);

    app.innerHTML = `
      <h2>🔄 Conciliação e repasses</h2>
      <p class="card-sub">Cada repasse só é liberado após checklist, evidência, avaliações das duas partes e confirmação de Operações.</p>
      <div class="grid-2">
        <div class="card kpi-card"><div class="kpi-valor montante pos">${fmtBrl(totalApto)}</div><div class="kpi-rotulo">Apto para repasse</div></div>
        <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(totalEmValidacao)}</div><div class="kpi-rotulo">Aguardando validação</div></div>
      </div>
      <div class="card"><button class="btn btn-pri btn-lg" id="bPagar" ${!aptos.length ? "disabled" : ""}>Repassar serviços aprovados (lote)</button></div>
      <div class="card scroll-x"><table class="tabela">
        <thead><tr><th>Serviço</th><th>Profissional</th><th>Valor líquido</th><th>Situação</th><th>Ação</th></tr></thead>
        <tbody>${concluidos.map((s) => {
          const p = dados.usuarios.profissionais.find((u) => u.id === s.idProfissional);
          const pendencias = pendenciasFinalizacao(s);
          const situacao = pendencias.length ? `Falta: ${pendencias.join(", ")}` : !s.operacaoConfirmadaEm ? "Aguardando Operações" : "Apto";
          return `<tr><td><b>${s.id}</b><div class="card-sub">${s.tipo}</div></td><td>${s.diarias?.length ? profissionaisDaDiaria(s).map((id) => escaparTextoDemo(dados.usuarios.profissionais.find((u) => u.id === id)?.nome || id)).join(", ") : p ? escaparTextoDemo(p.nome) : "—"}</td><td class="montante">${fmtBrl(liquidoDoContrato(s))}</td><td>${situacao}</td><td><button class="btn btn-verde btn-sm" data-repasse="${s.id}" ${prontoParaRepasse(s) ? "" : "disabled"}>Repassar</button></td></tr>`;
        }).join("") || '<tr><td colspan="5">Nenhum serviço concluído aguardando repasse.</td></tr>'}</tbody>
      </table></div>`;

    const repassar = (s) => {
      if (!prontoParaRepasse(s)) { toast("O serviço ainda tem validações pendentes.", "erro"); return; }
      if (s.diarias?.length) {
        const repasses = s.diarias.filter((d) => d.status === "concluida" && d.idProfissional).map((d) => ({ data: d.data, profissionalId: d.idProfissional, valor: liquidoDaDiaria(d) }));
        if (!repasses.length || repasses.some((r) => !dados.usuarios.profissionais.some((p) => p.id === r.profissionalId))) return;
        s.repasseEm = `${hojeISO(0)} ${agoraHora()}`; s.repassesDiarias = repasses;
        repasses.forEach((r) => { const p = dados.usuarios.profissionais.find((u) => u.id === r.profissionalId); p.saldoDisponivel = Math.round((Number(p.saldoDisponivel || 0) + r.valor) * 100) / 100; p.extrato = p.extrato || []; p.extrato.unshift({ data: hojeISO(0), desc: `Repasse da diária ${r.data} · ${s.id} (simulado)`, valor: r.valor }); });
        registrarAcaoEquipe(dados, `Repasses por diária do serviço ${s.id}: ${fmtBrl(liquidoDoContrato(s))}.`); DB.salvar(); render(); return;
      }
      const p = dados.usuarios.profissionais.find((u) => u.id === s.idProfissional);
      if (!p) return;
      const valor = Math.round(liquidoDe(s) * 100) / 100;
      s.repasseEm = `${hojeISO(0)} ${agoraHora()}`;
      p.saldoDisponivel = Math.round((Number(p.saldoDisponivel || 0) + valor) * 100) / 100;
      p.extrato = p.extrato || [];
      p.extrato.unshift({ data: hojeISO(0), desc: `Repasse do serviço ${s.id} (simulado)`, valor });
      registrarAcaoEquipe(dados, `Repasse de ${fmtBrl(valor)} do serviço ${s.id} liberado para ${escaparTextoDemo(p.nome)}.`);
      DB.salvar();
      toast(`Repasse do serviço ${s.id} liberado.`, "ok");
      render();
    };

    $("#bPagar").onclick = () => confirmar(`<h3>Repassar serviços aprovados?</h3><p class="card-sub">${fmtBrl(totalApto)} serão movidos para as carteiras de demonstração.</p>`, () => aptos.slice().forEach(repassar));
    $$("[data-repasse]").forEach((botao) => botao.onclick = () => {
      const s = dados.servicos.find((item) => item.id === botao.dataset.repasse);
      if (!s || !prontoParaRepasse(s)) return;
      confirmar(`<h3>Repassar ${s.id}?</h3><p class="card-sub">Valor: ${fmtBrl(liquidoDoContrato(s))}.</p>`, () => repassar(s));
    });
  };
  render();
}

/* ---------- Configuração do negócio (RF19) + checklist (RF21) ---------- */
function viewAdminConfig() {
  const app = $("#app");
  if (contaEquipeDemo && contaEquipeDemo.area !== "administracao") {
    app.innerHTML = `<h2>⚙️ Configurações</h2><p class="card-sub" style="margin-bottom:14px">Acesso da sua conta administrativa.</p>${cardTrocaSenha()}${cardPerguntasRecuperacao()}`;
    ligarCardTrocaSenha();
    ligarCardPerguntasRecuperacao();
    return;
  }
  const dados = DB.dados();
  const cfg = dados.config;
  const render = () => {
    app.innerHTML = `
      <h2>⚙️ Configuração do negócio</h2>
      <p class="card-sub" style="margin-bottom:14px">Preços, comissões e categorias — sem necessidade de programação.</p>

      <div class="card">
        <h3 style="margin-bottom:10px">💰 Preços e taxas</h3>
        <div class="grid-2">
          <div class="field"><label>Residencial (R$ / cômodo)</label><input id="cRes" type="number" value="${cfg.precoResidencial}" /></div>
          <div class="field"><label>Comercial (R$ / cômodo)</label><input id="cCom" type="number" value="${cfg.precoComercial}" /></div>
          <div class="field"><label>Pós-obra (R$ / m²)</label><input id="cPos" type="number" value="${cfg.precoPosObraM2}" /></div>
          <div class="field"><label>Comissão da plataforma (%)</label><input id="cComi" type="number" min="0" max="50" step="0.5" value="${Math.round(cfg.comissaoPct * 100 * 10) / 10}" /></div>
        </div>
        <div class="card-sub" style="margin-bottom:8px">Adicionais cobrados:</div>
        ${cfg.adicionais.map((a, i) => `
          <div class="linha"><span>${a.nome}</span><b class="montante">+${fmtBrl(a.extra)}</b></div>`).join("")}
        <button class="btn btn-pri" id="cSalva">Salvar configurações</button>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">✅ Check-lists de qualidade</h3>
        <p class="card-sub" style="margin-bottom:12px">Modelos de tarefas obrigatórias exibidas ao profissional durante a execução.</p>
        ${Object.keys(cfg.checklist).map((cat) => `
          <div style="margin-bottom:14px">
            <b>${cat}</b>
            ${cfg.checklist[cat].map((t, i) => `
              <div class="linha">
                <span style="flex:1">${t}</span>
                <button class="btn btn-ghost btn-sm" data-delchk="${cat}|${i}" style="color:var(--vermelho)">✕</button>
              </div>`).join("")}
            <div class="flex" style="margin-top:6px">
              <input id="novaTarefa_${cat}" placeholder="Nova tarefa..." style="flex:1;min-height:40px;border:1px solid var(--borda-forte);border-radius:10px;padding:8px 12px" />
              <button class="btn btn-ghost btn-sm" data-addchk="${cat}">+ Adicionar</button>
            </div>
          </div>`).join("")}
      </div>
      ${CLOUD.cardHtml()}
      ${cardTrocaSenha()}
      ${cardPerguntasRecuperacao()}`;

    CLOUD.bindCard(render);
    ligarCardTrocaSenha();
    ligarCardPerguntasRecuperacao();

    $("#cSalva").onclick = () => {
      cfg.precoResidencial = Number($("#cRes").value) || 40;
      cfg.precoComercial = Number($("#cCom").value) || 55;
      cfg.precoPosObraM2 = Number($("#cPos").value) || 15;
      cfg.precosVersao = 2;
      cfg.comissaoPct = (Number($("#cComi").value) || 15) / 100;
      DB.salvar();
      toast("Configurações atualizadas! Os próximos orçamentos já refletem os valores. 💰", "ok");
    };
    $$("[data-delchk]").forEach((b) => b.onclick = () => {
      const [cat, i] = b.dataset.delchk.split("|");
      cfg.checklist[cat].splice(Number(i), 1);
      DB.salvar(); render();
    });
    $$("[data-addchk]").forEach((b) => b.onclick = () => {
      const cat = b.dataset.addchk;
      const inp = document.getElementById("novaTarefa_" + cat);
      const t = inp.value.trim();
      if (!t) { toast("Escreva a tarefa.", "erro"); return; }
      cfg.checklist[cat].push(t);
      DB.salvar(); render(); toast("Tarefa adicionada ao checklist.");
    });
  };
  render();
}
