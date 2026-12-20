"use strict";

/* Gestão de contas: decisões e mudanças ficam identificadas no histórico. */
function gestorPodeGerirUsuarios() {
  return sessao?.perfil === "admin" && (!contaEquipeDemo || ["cadastros", "administracao", "atendimento"].includes(contaEquipeDemo.area));
}

function gestorPodeGerirEquipe() {
  return sessao?.perfil === "admin" && !contaEquipeDemo;
}

function registrarGestaoUsuario(usuario, acao, motivo = "") {
  const dados = DB.dados();
  if (!dados.auditoriaUsuarios) dados.auditoriaUsuarios = [];
  const autor = usuarioAtual();
  const evento = {
    id: uid("aud"), usuarioId: usuario.id, acao, motivo,
    autorId: autor?.id || sessao?.id, autor: autor?.nome || "Administrador",
    data: new Date().toISOString(),
  };
  dados.auditoriaUsuarios.unshift(evento);
  dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${acao} · ${usuario.nome} (${usuario.id}) · por ${evento.autor}${motivo ? " · " + motivo : ""}` });
  DB.salvar();
}

function estadoAcessoUsuario(usuario) {
  return usuario.excluido ? "excluida" : usuario.acessoEstado || "ativa";
}

function abrirGestaoConta(usuario, tipo, atualizar) {
  if (!usuario || !gestorPodeGerirUsuarios()) return;
  const dados = DB.dados();
  const t = escaparTextoDemo;
  const equipe = tipo === "Equipe";
  const podeEditarEquipe = equipe && gestorPodeGerirEquipe() && usuario.id !== sessao.id;
  const podeEditar = !usuario.excluido && (!equipe || podeEditarEquipe);
  const podeDecidir = podeEditar && (!contaEquipeDemo || ["cadastros", "administracao"].includes(contaEquipeDemo.area));
  const status = usuario.status || "aprovado";
  const acesso = estadoAcessoUsuario(usuario);
  const eventos = (dados.auditoriaUsuarios || []).filter((item) => item.usuarioId === usuario.id);
  const servicos = dados.servicos.filter((s) => tipo === "Cliente" ? s.idCliente === usuario.id : tipo === "Profissional" && s.idProfissional === usuario.id);
  const docs = tipo === "Profissional" ? (usuario.documentos || []) : [];
  abrirModal(`<div class="gestao-detalhe">
    <div class="gestao-detalhe-topo"><span class="avatar">${t(inicialNome(usuario.nome))}</span><div><h3>${t(usuario.nome)}</h3><p class="card-sub">${t(tipo)} · ${t(usuario.id)}</p></div></div>
    <div class="gestao-chips"><span class="chip ${acesso === "ativa" ? "chip-verde" : "chip-ambar"}">Acesso ${t(acesso)}</span>${usuario.excluido ? '<span class="chip chip-cinza">Conta apagada</span>' : !equipe ? chipStatus(status) : `<span class="chip chip-cinza">${t(AREAS_EQUIPE[usuario.area]?.nome || "Administrador")}</span>`}</div>
    <div class="gestao-dados">
      <div><small>E-mail</small><b>${t(usuario.email || "—")}</b></div>
      <div><small>Telefone</small><b>${t(usuario.telefone || "—")}</b></div>
      <div><small>CPF</small><b>${t(usuario.cpf || "—")}</b></div>
      <div><small>Nascimento</small><b>${t(usuario.nascimento || "—")}</b></div>
      <div><small>E-mail confirmado</small><b>${usuario.emailVerificado ? "Sim" : "Não informado"}</b></div>
      <div><small>Telefone confirmado</small><b>${usuario.telefoneVerificado ? "Sim" : "Não informado"}</b></div>
      <div><small>Serviços</small><b>${servicos.length}</b></div>
      <div><small>Área / perfil</small><b>${equipe ? t(AREAS_EQUIPE[usuario.area]?.nome || "Administrador") : t(tipo)}</b></div>
    </div>
    ${tipo === "Cliente" ? `<details><summary>Endereços cadastrados (${(usuario.enderecos || []).length})</summary><div class="gestao-lista">${(usuario.enderecos || []).map((e) => `<p>${t([e.apelido, e.rua, e.bairro, e.cidade, e.cep].filter(Boolean).join(" · "))}</p>`).join("") || "Nenhum endereço."}</div></details>` : ""}
    ${tipo === "Cliente" ? `<details><summary>Formas de pagamento cadastradas</summary><div class="gestao-lista">${(usuario.formasPagamento || []).map((p) => `<p>${t(p.tipo)} · ${t(p.desc || "Sem descrição")}</p>`).join("") || "Nenhuma forma cadastrada."}</div></details>` : ""}
    ${tipo === "Profissional" ? `<details open><summary>Documentos e competências</summary><div class="gestao-lista"><p>Áreas: ${t((usuario.areas || []).join(", ") || "—")}</p><p>Experiência: ${t(usuario.experiencia || "—")}</p>${docs.map((d) => `<p>${t(d.tipo)} · ${t(d.nome || "Arquivo não enviado")} · <b>${t(d.status || "pendente")}</b> ${podeDecidir && d.status === "em_analise" ? `<button type="button" class="btn btn-ghost btn-sm" data-gestao-doc="${t(d.tipo)}">Aprovar documento</button>` : ""}</p>`).join("")}</div></details>` : ""}
    ${tipo === "Profissional" ? `<details><summary>Serviços oferecidos</summary><div class="gestao-lista"><p>${t((usuario.servicosOferecidos || []).join(", ") || "Não informados")}</p><p>Biografia: ${t(usuario.biografia || "Não informada")}</p></div></details>` : ""}
    ${usuario.motivoRecusa ? `<p class="aviso aviso-alerta">Motivo registrado: ${t(usuario.motivoRecusa)}</p>` : ""}
    <details><summary>Histórico de alterações (${eventos.length})</summary><div class="gestao-lista">${eventos.map((e) => `<p><b>${t(e.acao)}</b> · ${t(e.autor)} · ${DATA_SUPORTE.format(new Date(e.data))}${e.motivo ? `<br>${t(e.motivo)}` : ""}</p>`).join("") || "Nenhuma alteração registrada."}</div></details>
    ${podeEditar ? `<div class="gestao-acoes">
      ${!equipe && podeDecidir ? `<button type="button" class="btn btn-verde btn-sm" data-gestao-acao="aprovado">Aprovar</button><button type="button" class="btn btn-contorno btn-sm" data-gestao-acao="correcao_solicitada">Solicitar correção</button><button type="button" class="btn btn-contorno btn-sm" data-gestao-acao="reprovado">Reprovar</button>` : ""}
      ${podeCorrigirDadosCadastrais() ? '<button type="button" class="btn btn-contorno btn-sm" data-gestao-acao="corrigir">Corrigir dados</button>' : ""}
      ${podeRedefinirAcessoAdministrativo() ? '<button type="button" class="btn btn-contorno btn-sm" data-gestao-acao="senha">Redefinir acesso</button>' : ""}
      ${podeDecidir ? (acesso === "ativa" ? '<button type="button" class="btn btn-contorno btn-sm" data-gestao-acao="restrita">Restringir</button><button type="button" class="btn btn-contorno btn-sm" data-gestao-acao="pausada">Pausar</button>' : '<button type="button" class="btn btn-verde btn-sm" data-gestao-acao="ativa">Reativar</button>') + '<button type="button" class="btn btn-vermelho btn-sm" data-gestao-acao="excluir">Apagar conta</button>' : ""}
    </div>` : ""}
    <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="fecharGestaoConta">Fechar</button></div>
  </div>`);
  $("#fecharGestaoConta").onclick = fecharModal;
  $$("[data-gestao-doc]").forEach((botao) => botao.onclick = () => {
    const doc = docs.find((item) => item.tipo === botao.dataset.gestaoDoc && item.status === "em_analise");
    if (!doc || !podeDecidir) return;
    doc.status = "aprovado";
    registrarGestaoUsuario(usuario, `Documento ${doc.tipo} aprovado`);
    atualizar(); abrirGestaoConta(usuario, tipo, atualizar);
  });
  $$("[data-gestao-acao]").forEach((botao) => botao.onclick = () => {
    const acao = botao.dataset.gestaoAcao;
    if (!podeEditar) return;
    if (["aprovado", "reprovado", "correcao_solicitada", "restrita", "pausada", "ativa", "excluir"].includes(acao) && !podeDecidir) return;
    if (acao === "corrigir" && !podeCorrigirDadosCadastrais()) return;
    if (acao === "senha" && !podeRedefinirAcessoAdministrativo()) return;
    if (acao === "corrigir") { fecharModal(); abrirCorrecaoCadastral(usuario, equipe ? "Administrativo" : tipo, atualizar); return; }
    if (acao === "senha") { fecharModal(); abrirRedefinicaoAdministrativa(usuario, atualizar); return; }
    const exigeMotivo = ["reprovado", "correcao_solicitada", "restrita", "pausada", "excluir"].includes(acao);
    abrirModal(`<h3>${t({ aprovado: "Aprovar", reprovado: "Reprovar", correcao_solicitada: "Solicitar correção", restrita: "Restringir", pausada: "Pausar", ativa: "Reativar", excluir: "Apagar" }[acao])} · ${t(usuario.nome)}</h3>
      <p class="card-sub">${acao === "excluir" ? "Os dados pessoais serão removidos. O histórico necessário para os serviços e a auditoria ficará anonimizado." : "A mudança ficará registrada com seu nome e horário."}</p>
      <form id="formAcaoGestao">${exigeMotivo ? '<div class="field"><label for="motivoAcaoGestao">Motivo</label><textarea id="motivoAcaoGestao" maxlength="400" required></textarea></div>' : ""}
        <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="cancelarAcaoGestao">Cancelar</button><button type="submit" class="btn btn-pri btn-sm">Confirmar</button></div>
      </form>`);
    $("#cancelarAcaoGestao").onclick = () => abrirGestaoConta(usuario, tipo, atualizar);
    $("#formAcaoGestao").onsubmit = (evento) => {
      evento.preventDefault();
      const motivo = exigeMotivo ? $("#motivoAcaoGestao").value.trim() : "";
      if (exigeMotivo && !motivo) return;
      if (acao === "aprovado" && tipo === "Profissional" && !documentosProfissionalAprovados(usuario)) { toast("Aprove os quatro documentos obrigatórios antes de liberar o profissional.", "erro"); return; }
      if (["aprovado", "reprovado", "correcao_solicitada"].includes(acao)) {
        usuario.status = acao;
        usuario.motivoRecusa = acao === "aprovado" ? "" : motivo;
        if (tipo === "Profissional" && acao === "aprovado") usuario.selos = [...new Set([...(usuario.selos || []), "Perfil verificado"])];
      } else if (acao === "excluir") {
        if (equipe) {
          const nomeAnterior = usuario.nome;
          usuario.excluido = true;
          usuario.acessoEstado = "pausada";
          usuario.nome = "Conta administrativa removida";
          usuario.email = `removido-${usuario.id}@invalid.local`;
          usuario.telefone = ""; usuario.cpf = ""; usuario.senha = uid("senha");
          dados.logs = (dados.logs || []).map((log) => ({ ...log, msg: String(log.msg || "").replaceAll(nomeAnterior, "membro removido") }));
          (dados.comunicacaoEquipe || []).forEach((conversa) => (conversa.mensagens || []).forEach((mensagem) => {
            if (mensagem.autorId === usuario.id) mensagem.autor = "Membro removido";
          }));
        } else {
          anonimizarDadosUsuario(dados, usuario, tipo);
          removerDadosAtendimento(dados, usuario.id);
        }
      } else usuario.acessoEstado = acao;
      registrarGestaoUsuario(usuario, { aprovado: "Cadastro aprovado", reprovado: "Cadastro reprovado", correcao_solicitada: "Correção solicitada", restrita: "Conta restringida", pausada: "Conta pausada", ativa: "Conta reativada", excluir: "Conta apagada" }[acao], motivo);
      fecharModal(); atualizar(); toast("Alteração registrada.", "ok");
    };
  });
}

function viewGestaoUsuarios(filtroInicial = "todos") {
  if (!gestorPodeGerirUsuarios()) { navegar(homeDoPerfil(sessao.perfil)); return; }
  const app = $("#app");
  const dados = DB.dados();
  const t = escaparTextoDemo;
  let filtro = filtroInicial, busca = "";
  const todos = () => [
    ...dados.usuarios.clientes.map((u) => ({ usuario: u, tipo: "Cliente" })),
    ...dados.usuarios.profissionais.map((u) => ({ usuario: u, tipo: "Profissional" })),
    ...(!contaEquipeDemo || contaEquipeDemo.area === "administracao" ? dados.admin.map((u) => ({ usuario: u, tipo: "Equipe" })) : []),
  ];
  const render = () => {
    const contas = todos();
    const visiveis = contas.filter(({ usuario: u, tipo }) => (filtro === "todos" || filtro === tipo) && [u.nome, u.email, u.cpf, u.telefone, u.id].some((v) => String(v || "").toLowerCase().includes(busca.toLowerCase())));
    app.innerHTML = `<div class="gestao-cabecalho"><div><span class="perfil-kicker">Administração da plataforma</span><h2>Gestão de usuários</h2><p class="card-sub">Analise cadastros, consulte dados e registre as decisões de cada conta.</p></div></div>
      <div class="gestao-resumo"><div class="card"><b>${contas.length}</b><span>Contas</span></div><div class="card"><b>${contas.filter(({usuario:u,tipo}) => tipo !== "Equipe" && u.status === "pendente").length}</b><span>Pendentes</span></div><div class="card"><b>${contas.filter(({usuario:u}) => estadoAcessoUsuario(u) !== "ativa").length}</b><span>Com acesso limitado</span></div></div>
      <div class="card gestao-filtros"><div class="field"><label for="buscaGestao">Pesquisar</label><input id="buscaGestao" type="search" value="${t(busca)}" placeholder="Nome, ID, e-mail, CPF ou telefone"></div><div class="field"><label for="filtroGestao">Perfil</label><select id="filtroGestao"><option value="todos">Todos</option><option value="Cliente">Clientes</option><option value="Profissional">Profissionais</option>${!contaEquipeDemo || contaEquipeDemo.area === "administracao" ? '<option value="Equipe">Equipe interna</option>' : ""}</select></div></div>
      <div class="gestao-grade">${visiveis.map(({usuario:u,tipo}) => `<article class="card gestao-cartao"><div class="gestao-cartao-topo"><span class="avatar">${t(inicialNome(u.nome))}</span><div><strong>${t(u.nome)}</strong><small>${t(tipo)} · ${t(u.id)}</small></div></div><p>${t(u.email || "Sem e-mail")}</p><div class="gestao-chips">${u.excluido ? '<span class="chip chip-cinza">Conta apagada</span>' : tipo === "Equipe" ? `<span class="chip chip-cinza">${t(AREAS_EQUIPE[u.area]?.nome || "Administrador")}</span>` : chipStatus(u.status || "aprovado")}<span class="chip ${estadoAcessoUsuario(u) === "ativa" ? "chip-verde" : "chip-ambar"}">${t(estadoAcessoUsuario(u))}</span></div><button class="btn btn-contorno btn-sm" type="button" data-abrir-gestao="${t(tipo)}:${t(u.id)}">Ver e gerenciar</button></article>`).join("") || '<div class="card vazio">Nenhuma conta encontrada.</div>'}</div>`;
    $("#filtroGestao").value = filtro;
    $("#filtroGestao").onchange = (e) => { filtro = e.target.value; render(); };
    $("#buscaGestao").oninput = (e) => { busca = e.target.value; render(); const campo = $("#buscaGestao"); campo.focus(); campo.setSelectionRange(campo.value.length, campo.value.length); };
    $$("[data-abrir-gestao]").forEach((b) => b.onclick = () => {
      const [tipo, id] = b.dataset.abrirGestao.split(":");
      const registro = todos().find((item) => item.tipo === tipo && item.usuario.id === id);
      if (registro) abrirGestaoConta(registro.usuario, tipo, render);
    });
  };
  render();
}
