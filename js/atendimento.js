"use strict";

const PRAZO_NORMAL_HORAS = 48;
const PRAZO_MAXIMO_HORAS = 72;
const INICIO_EXPEDIENTE = 8;
const FIM_EXPEDIENTE = 17;
const FERIADOS_FIXOS = new Set(["01-01", "04-21", "05-01", "09-07", "10-12", "11-02", "11-15", "11-20", "12-25"]);
const ESTADOS_CHAMADO = {
  aberto: "Aberto",
  em_andamento: "Em andamento",
  encaminhado: "Encaminhado",
  respondido: "Respondido",
  fechado: "Fechado",
  reaberto: "Reaberto",
  cancelado: "Cancelado",
  finalizado: "Finalizado",
};
const ESTADOS_ATIVOS_CHAMADO = ["aberto", "em_andamento", "encaminhado", "respondido", "reaberto"];
const DATA_SUPORTE = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

function ehFeriado(data) {
  return FERIADOS_FIXOS.has(`${String(data.getMonth() + 1).padStart(2, "0")}-${String(data.getDate()).padStart(2, "0")}`);
}

function proximoHorarioUtil(valor) {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return new Date();
  while (data.getDay() === 0 || data.getDay() === 6 || ehFeriado(data)) {
    data.setDate(data.getDate() + 1);
    data.setHours(INICIO_EXPEDIENTE, 0, 0, 0);
  }
  if (data.getHours() < INICIO_EXPEDIENTE) data.setHours(INICIO_EXPEDIENTE, 0, 0, 0);
  if (data.getHours() >= FIM_EXPEDIENTE) {
    data.setDate(data.getDate() + 1);
    data.setHours(INICIO_EXPEDIENTE, 0, 0, 0);
    return proximoHorarioUtil(data);
  }
  return data;
}

function adicionarHorasUteis(inicio, horas) {
  let cursor = proximoHorarioUtil(inicio);
  let restantes = horas;
  while (restantes > 0) {
    const fimDoDia = new Date(cursor);
    fimDoDia.setHours(FIM_EXPEDIENTE, 0, 0, 0);
    const disponiveis = (fimDoDia - cursor) / 3600000;
    if (restantes <= disponiveis) return new Date(cursor.getTime() + restantes * 3600000);
    restantes -= disponiveis;
    cursor = new Date(cursor);
    cursor.setDate(cursor.getDate() + 1);
    cursor.setHours(INICIO_EXPEDIENTE, 0, 0, 0);
    cursor = proximoHorarioUtil(cursor);
  }
  return cursor;
}

function inicioAtendimento(registro, fallback = new Date().toISOString()) {
  return registro.iniciadoEm || registro.criadoEm || registro.mensagens?.[0]?.data || registro.historico?.[0]?.data || registro.atualizadoEm || fallback;
}

function prazoAtendimento(registro) {
  if (!registro) return null;
  const inicio = inicioAtendimento(registro);
  return {
    inicio: new Date(inicio),
    normal: adicionarHorasUteis(inicio, PRAZO_NORMAL_HORAS),
    maximo: adicionarHorasUteis(inicio, PRAZO_MAXIMO_HORAS),
  };
}

function statusPrazoAtendimento(registro, agora = new Date()) {
  if (["finalizado", "cancelado"].includes(registro?.estado)) return null;
  const prazo = prazoAtendimento(registro);
  if (!prazo) return null;
  if (agora >= prazo.maximo) return { ...prazo, estado: "vencido", rotulo: "Prazo máximo vencido" };
  if (agora >= prazo.normal) return { ...prazo, estado: "prioridade", rotulo: "Prioridade · até " + DATA_SUPORTE.format(prazo.maximo) };
  return { ...prazo, estado: "normal", rotulo: "Prazo normal · até " + DATA_SUPORTE.format(prazo.normal) };
}

function moduloAtendimento() {
  const dados = DB.dadosBase();
  if (!dados.atendimento) {
    const modelo = [
      ["cli-ana", "Alterar o horário da limpeza", "operacoes", "aberto", "Posso alterar o horário da próxima limpeza?"],
      ["prof-carlos", "Consultar o prazo de repasse", "financeiro", "encaminhado", "Gostaria de confirmar o prazo do meu repasse."],
    ];
    dados.atendimento = { conversas: [], chamados: [], solicitacoesAcesso: [], duvidasCadastro: [], suporteEquipe: [] };
    for (const [usuarioId, assunto, area, estado, texto] of modelo) {
      const pessoa = pessoasSuporte().find((u) => u.id === usuarioId);
      if (!pessoa) continue;
      const data = new Date().toISOString();
      dados.atendimento.conversas.push({ id: uid("at"), usuarioId, area: "atendimento", mensagens: [{ origem: "usuario", texto: `[Exemplo] ${texto}`, data }] });
      dados.atendimento.chamados.push({ id: uid("ch"), usuarioId, assunto, descricao: `Exemplo de demonstração. ${texto}`, area, estado, atualizadoEm: data, historico: [{ data, acao: "Chamado de exemplo", autor: "Demonstração" }] });
    }
  }
  dados.atendimento.conversas.forEach((conversa) => {
    if (!conversa.id) conversa.id = uid("at");
    if (!conversa.area) conversa.area = "atendimento";
  });
  if (!dados.atendimento.solicitacoesAcesso) dados.atendimento.solicitacoesAcesso = [];
  if (!dados.atendimento.duvidasCadastro) dados.atendimento.duvidasCadastro = [];
  if (!dados.atendimento.suporteEquipe) dados.atendimento.suporteEquipe = [];
  return dados.atendimento;
}

function pessoasSuporte() {
  const { clientes, profissionais } = DB.dadosBase().usuarios;
  return [...clientes, ...profissionais].filter((u) => !u.excluido);
}

function podeVerSuporte() {
  return sessao?.perfil === "admin";
}

function podeAtenderConversa(conversa) {
  return !contaEquipeDemo || contaEquipeDemo.area === "admin" || !conversa.area || conversa.area === contaEquipeDemo.area;
}

function conversasAguardandoSuporte() {
  const ids = new Set(pessoasSuporte().map((pessoa) => pessoa.id));
  return moduloAtendimento().conversas.filter((conversa) =>
    ids.has(conversa.usuarioId) && conversa.mensagens.at(-1)?.origem === "usuario"
  ).length;
}

function perfilChamados() {
  return contaEquipeDemo?.area || "admin";
}

function gerenciaChamados(area = perfilChamados()) {
  return area === "admin" || area === "atendimento";
}

function podeVerChamado(chamado, area = perfilChamados()) {
  return sessao?.perfil === "admin" && (gerenciaChamados(area) || chamado.area === area);
}

function rotuloPessoaSuporte(pessoa) {
  return `${pessoa.nome} · ${pessoa.perfil === "cliente" ? "Cliente" : "Profissional"}`;
}

function autorAtendimento() {
  return usuarioAtual()?.nome || "Equipe de suporte";
}

function cartaoSuporteUsuario() {
  const chamados = moduloAtendimento().chamados.filter((c) => c.usuarioId === sessao.id);
  return `<div class="card">
    <div class="suporte-cabecalho">
      <div><h3>Suporte do Aguid@Help</h3><p class="card-sub">Envie uma mensagem à equipe e acompanhe a resposta.</p></div>
      <button type="button" id="abrirSuporteUsuario" class="btn btn-contorno btn-sm">Falar com o suporte</button>
    </div>
    ${chamados.length ? `<details class="meus-chamados"><summary>Meus chamados (${chamados.length})</summary>
      <ul>${chamados.map((c) => `<li>${escaparTextoDemo(c.assunto)} · <b>${ESTADOS_CHAMADO[c.estado]}</b></li>`).join("")}</ul></details>` : ""}
  </div>`;
}

function renderSuporteFlutuante() {
  const botao = $("#suporteFlutuante");
  if (!botao) return;
  const rota = hashAtual();
  const publica = ["/login", "/cadastro", "/recuperar", "/ajuda-acesso", "/ajuda-cadastro"].includes(rota);
  const acessoPublico = ["/login", "/cadastro", "/recuperar"].includes(rota);
  const acessoUsuario = !publica && rota !== "/sair" && !!sessao && ["cliente", "profissional"].includes(sessao.perfil);
  const acessoEquipe = !publica && rota !== "/sair" && sessao?.perfil === "admin" && !!contaEquipeDemo;
  const visivel = acessoPublico || acessoUsuario || acessoEquipe;
  botao.hidden = !visivel;
  botao.style.display = visivel ? "flex" : "none";
  const descricao = rota === "/cadastro" ? "Ajuda com o cadastro" : acessoEquipe ? "Falar com o Administrador" : "Falar com o suporte";
  botao.setAttribute("aria-label", descricao);
  botao.title = descricao;
  botao.onclick = rota === "/cadastro" ? () => navegar("/ajuda-cadastro") : (rota === "/login" || rota === "/recuperar") ? () => navegar("/ajuda-acesso") : acessoUsuario ? () => abrirConversaSuporte(usuarioAtual()) : acessoEquipe ? () => abrirSuporteEquipe(contaEquipeDemo) : null;
}

function viewSuporteUsuario() {
  if (!sessao || !["cliente", "profissional"].includes(sessao.perfil)) return;
  const app = $("#app");
  app.innerHTML = `<h2>🛟 Suporte</h2>
    <p class="card-sub" style="margin-bottom:14px">Fale com o Atendimento sobre sua conta ou sobre qualquer situação que precise de ajuda.</p>
    ${cartaoSuporteUsuario()}
    <div class="card"><h3>Como funciona</h3><p class="card-sub">O Atendimento recebe sua mensagem, pode encaminhar o caso para outra área e mantém todo o histórico. O prazo é de até 48 horas úteis. Depois disso, o caso vira prioridade e deve ser resolvido até 72 horas úteis desde a primeira mensagem.</p></div>`;
  $("#abrirSuporteUsuario").onclick = () => abrirConversaSuporte(usuarioAtual(), () => viewSuporteUsuario());
}

function removerDadosAtendimento(dados, usuarioId) {
  if (!dados.atendimento) return;
  dados.atendimento.conversas = dados.atendimento.conversas.filter((c) => c.usuarioId !== usuarioId);
  for (const chamado of dados.atendimento.chamados) {
    if (chamado.usuarioId !== usuarioId) continue;
    chamado.usuarioId = "";
    chamado.assunto = "Chamado anonimizado";
    chamado.descricao = "Dados pessoais removidos.";
    for (const evento of chamado.historico) delete evento.nota;
  }
}

function viewSuporteAdmin(filtro = "todos") {
  if (!podeVerSuporte()) return;
  const modulo = moduloAtendimento();
  const conversas = modulo.conversas;
  const conversasEquipe = !contaEquipeDemo ? modulo.suporteEquipe.slice().sort((a, b) => (b.mensagens.at(-1)?.data || "").localeCompare(a.mensagens.at(-1)?.data || "")) : [];
  const pedidosAcesso = modulo.solicitacoesAcesso.filter((pedido) => pedido.estado !== "concluido" && (!contaEquipeDemo || pedido.area === contaEquipeDemo.area));
  const duvidasCadastro = modulo.duvidasCadastro.filter((duvida) => duvida.estado !== "finalizado" && (!contaEquipeDemo || duvida.area === contaEquipeDemo.area));
  const pessoas = pessoasSuporte().filter((pessoa) => filtro === "todos" || pessoa.perfil === filtro);
  const paraExibir = conversas
    .filter((c) => pessoas.some((u) => u.id === c.usuarioId) && c.mensagens.length && podeAtenderConversa(c))
    .sort((a, b) => b.mensagens.at(-1).data.localeCompare(a.mensagens.at(-1).data));
  const texto = escaparTextoDemo;
  $("#app").innerHTML = `
    <h2>Mensagens de suporte</h2>
    <p class="card-sub">Caixa de entrada compartilhada entre Atendimento e Administrador.</p>
    ${!contaEquipeDemo ? `<div class="card"><h3>Suporte interno da equipe</h3><p class="card-sub" style="margin:8px 0">Conversa privada entre cada área administrativa e o Administrador.</p>
      ${conversasEquipe.length ? conversasEquipe.map((conversa) => { const membro = DB.dados().admin.find((u) => u.id === conversa.usuarioId); return `<button class="item suporte-conversa" type="button" data-suporte-equipe="${texto(conversa.id)}"><span class="item-corpo"><b>${texto(membro?.nome || "Equipe")}</b><span class="item-sub">${texto(conversa.id)} · ${texto(conversa.mensagens.at(-1)?.texto || "Sem mensagem")}</span></span><span class="chip ${conversa.estado === "finalizado" ? "chip-verde" : "chip-ambar"}">${conversa.estado === "finalizado" ? "Finalizado" : "Aberto"}</span></button>`; }).join("") : '<p class="card-sub">Nenhuma mensagem interna.</p>'}
    </div>` : ""}
    <div class="card"><h3>Dúvidas sobre cadastro</h3><p class="card-sub" style="margin:8px 0">Perguntas enviadas antes de criar uma conta. A resposta é entregue pela equipe usando o canal informado.</p>
      ${duvidasCadastro.length ? duvidasCadastro.map((duvida) => `<button class="item suporte-conversa" type="button" data-duvida-cadastro="${texto(duvida.id)}"><span class="item-corpo"><b>${texto(duvida.id)} · ${texto(duvida.nome)}</b><span class="item-sub">${texto(duvida.contato)} · ${texto(duvida.pergunta)}</span></span><span class="chip chip-ambar">${duvida.area === "cadastros" ? "Cadastros" : "Atendimento"}</span></button>`).join("") : '<p class="card-sub">Nenhuma dúvida sobre cadastro nesta área.</p>'}
    </div>
    <div class="card"><h3>Ajuda para acessar a conta</h3><p class="card-sub" style="margin:8px 0">Solicitações sem login registradas neste navegador. O Atendimento confirma a identidade antes de encaminhar à Administração.</p>
      ${pedidosAcesso.length ? pedidosAcesso.map((pedido) => `<button class="item suporte-conversa" type="button" data-pedido-acesso="${texto(pedido.id)}"><span class="item-corpo"><b>${texto(pedido.id)} · ${texto(pedido.canal === "email" ? "E-mail" : pedido.canal === "sms" ? "SMS" : "WhatsApp")}</b><span class="item-sub">${texto(pedido.contato)} · ${texto(pedido.mensagem)}</span></span><span class="chip chip-ambar">${pedido.validadoEm ? "Identidade conferida" : "Aguardando conferência"}</span></button>`).join("") : '<p class="card-sub">Nenhum pedido de acesso nesta área.</p>'}
    </div>
    <div class="card suporte-cabecalho">
      <div class="field"><label for="filtroSuporte">Conversas</label>
        <select id="filtroSuporte">
          <option value="todos">Todas</option><option value="cliente">Clientes</option><option value="profissional">Profissionais</option>
        </select>
      </div>
      <button class="btn btn-pri btn-sm" id="novaConversaSuporte" type="button" ${pessoas.length ? "" : "disabled"}>Nova conversa</button>
    </div>
    <div class="lista">
      ${paraExibir.map((conversa) => {
        const pessoa = pessoas.find((u) => u.id === conversa.usuarioId);
        const ultima = conversa.mensagens.at(-1);
        const prazo = statusPrazoAtendimento(conversa);
        return `<button class="item suporte-conversa" type="button" data-conversa-suporte="${texto(pessoa.id)}">
          <span class="item-corpo"><b>${texto(rotuloPessoaSuporte(pessoa))}</b><span class="item-sub">${texto(conversa.id)} · ${texto(ultima.texto)}</span></span>
          <span class="chip ${prazo?.estado === "vencido" ? "chip-vermelho" : prazo?.estado === "prioridade" ? "chip-ambar" : ultima.origem === "usuario" ? "chip-ambar" : "chip-verde"}">${prazo?.estado === "vencido" ? "Prioridade vencida" : prazo?.estado === "prioridade" ? "Prioridade" : ultima.origem === "usuario" ? "Aguardando resposta" : "Respondida"}</span>
        </button>`;
      }).join("") || '<div class="card vazio">Nenhuma conversa neste filtro.</div>'}
    </div>`;
  $("#filtroSuporte").value = filtro;
  $("#filtroSuporte").onchange = (evento) => viewSuporteAdmin(evento.target.value);
  const atualizar = () => viewSuporteAdmin(filtro);
  $$('[data-suporte-equipe]').forEach((botao) => botao.onclick = () => {
    const conversa = modulo.suporteEquipe.find((item) => item.id === botao.dataset.suporteEquipe);
    const membro = DB.dados().admin.find((u) => u.id === conversa?.usuarioId);
    if (membro) abrirSuporteEquipe(membro, atualizar, conversa);
  });
  $$('[data-duvida-cadastro]').forEach((botao) => botao.onclick = () => abrirDuvidaCadastro(modulo.duvidasCadastro.find((item) => item.id === botao.dataset.duvidaCadastro), atualizar));
  $$('[data-pedido-acesso]').forEach((botao) => botao.onclick = () => abrirPedidoAcesso(modulo.solicitacoesAcesso.find((item) => item.id === botao.dataset.pedidoAcesso), atualizar));
  $$("[data-conversa-suporte]").forEach((botao) => {
    botao.onclick = () => abrirConversaSuporte(pessoas.find((u) => u.id === botao.dataset.conversaSuporte), atualizar);
  });
  $("#novaConversaSuporte").onclick = () => {
    abrirModal(`<h3>Nova conversa</h3>
      <div class="field"><label for="pessoaConversaSuporte">Cliente ou profissional</label>
      <select id="pessoaConversaSuporte">${pessoas.map((u) => `<option value="${texto(u.id)}">${texto(rotuloPessoaSuporte(u))}</option>`).join("")}</select></div>
      <div class="modal-acoes"><button type="button" class="btn btn-pri btn-sm" id="selecionarConversaSuporte">Abrir conversa</button></div>`);
    $("#selecionarConversaSuporte").onclick = () => abrirConversaSuporte(pessoas.find((u) => u.id === $("#pessoaConversaSuporte").value), atualizar);
  };
}

function abrirDuvidaCadastro(duvida, atualizar = () => {}) {
  if (!duvida || (contaEquipeDemo && duvida.area !== contaEquipeDemo.area)) return;
  const texto = escaparTextoDemo;
  abrirModal(`<h3>Dúvida de cadastro ${texto(duvida.id)}</h3>
    <p class="card-sub">${texto(duvida.nome)} · ${texto(duvida.canal === "email" ? "E-mail" : duvida.canal === "sms" ? "SMS" : "WhatsApp")}: <b>${texto(duvida.contato)}</b></p>
    <p style="margin:12px 0">${texto(duvida.pergunta)}</p>
    <div class="field"><label for="respostaDuvidaCadastro">Resposta para registrar</label><textarea id="respostaDuvidaCadastro" maxlength="1500" placeholder="Oriente a pessoa sobre o cadastro."></textarea></div>
    <label class="cadastro-opcao"><input id="respostaDuvidaEnviada" type="checkbox" /><span>Enviei a resposta pelo canal informado</span></label>
    <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="fecharDuvidaCadastro">Fechar</button>${duvida.area === "atendimento" ? '<button type="button" class="btn btn-contorno btn-sm" id="encaminharDuvidaCadastro">Encaminhar a Cadastros</button>' : ""}<button type="button" class="btn btn-pri btn-sm" id="salvarDuvidaCadastro">Registrar e finalizar</button></div>`);
  $("#fecharDuvidaCadastro").onclick = fecharModal;
  if ($("#encaminharDuvidaCadastro")) $("#encaminharDuvidaCadastro").onclick = () => {
    duvida.area = "cadastros";
    duvida.encaminhadaEm = new Date().toISOString();
    DB.salvarBase();
    fecharModal();
    atualizar();
    toast("Dúvida encaminhada à área de Cadastros.", "ok");
  };
  $("#salvarDuvidaCadastro").onclick = () => {
    const resposta = $("#respostaDuvidaCadastro").value.trim();
    if (resposta.length < 10 || !$("#respostaDuvidaEnviada").checked) { toast("Escreva a resposta e confirme seu envio pelo canal informado.", "erro"); return; }
    duvida.resposta = resposta;
    duvida.estado = "finalizado";
    duvida.respondidoPor = autorAtendimento();
    duvida.finalizadoEm = new Date().toISOString();
    DB.salvarBase();
    fecharModal();
    atualizar();
    toast("Resposta registrada e dúvida finalizada.", "ok");
  };
}

function abrirPedidoAcesso(pedido, atualizar = () => {}) {
  if (!pedido || (contaEquipeDemo && pedido.area !== contaEquipeDemo.area)) return;
  const dados = DB.dados();
  const contas = [...dados.usuarios.clientes, ...dados.usuarios.profissionais, ...dados.admin];
  const contato = String(pedido.contato || "").toLowerCase();
  const pessoa = contas.find((u) => !u.excluido && (pedido.canal === "email" ? u.email?.toLowerCase() === contato : String(u.telefone || "").replace(/\D/g, "") === contato.replace(/\D/g, "")));
  const podeRedefinir = podeRedefinirAcessoAdministrativo();
  const podeCorrigir = podeCorrigirDadosCadastrais() && (pessoa?.perfil !== "admin" || !contaEquipeDemo);
  const acaoCorrigir = pedido.assunto === "dados" && podeCorrigir;
  const acaoRedefinir = pedido.assunto !== "dados" && podeRedefinir;
  const destino = pedido.assunto === "dados" && pessoa?.perfil === "admin" ? "admin" : "administracao";
  abrirModal(`<h3>Pedido de acesso ${escaparTextoDemo(pedido.id)}</h3>
    <p class="card-sub">Canal solicitado: <b>${pedido.canal === "email" ? "E-mail" : pedido.canal === "sms" ? "SMS" : "WhatsApp"}</b> · ${escaparTextoDemo(pedido.contato)}</p>
    <p class="card-sub" style="margin:10px 0"><b>${pedido.assunto === "dados" ? "Correção de dados" : "Recuperação de acesso"}:</b> ${escaparTextoDemo(pedido.mensagem)}</p>
    <p class="card-sub">${pessoa ? `Conta localizada: <b>${escaparTextoDemo(pessoa.nome)}</b>.` : "Conta não localizada neste aparelho; confira os dados com o solicitante."}</p>
    ${!pedido.validadoEm ? '<label class="cadastro-opcao"><input id="pedidoIdentidadeConferida" type="checkbox" /><span>Confirmei a identidade da pessoa e o canal de contato por outros meios</span></label>' : '<p class="card-sub">Identidade conferida pelo Atendimento.</p>'}
    <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="pedidoFechar">Fechar</button><button type="button" class="btn btn-pri btn-sm" id="pedidoAvancar" ${pessoa ? "" : "disabled"}>${acaoCorrigir ? "Corrigir dados" : acaoRedefinir ? "Redefinir acesso" : destino === "admin" ? "Encaminhar ao Administrador" : "Encaminhar à Administração"}</button></div>`);
  $("#pedidoFechar").onclick = fecharModal;
  $("#pedidoAvancar").onclick = () => {
    if (!pessoa) return;
    if (!pedido.validadoEm) {
      if (!$("#pedidoIdentidadeConferida").checked) { toast("Confirme primeiro a identidade e o canal de contato.", "erro"); return; }
      pedido.validadoEm = new Date().toISOString();
      pedido.validadoPor = autorAtendimento();
    }
    if (acaoCorrigir) {
      DB.salvarBase();
      abrirCorrecaoCadastral(pessoa, pessoa.perfil === "cliente" ? "Cliente" : pessoa.perfil === "admin" ? "Administrativo" : "Profissional", () => {
        pedido.estado = "concluido";
        pedido.concluidoEm = new Date().toISOString();
        pedido.concluidoPor = autorAtendimento();
        DB.salvarBase();
        atualizar();
      }, pedido.id);
      return;
    }
    if (!acaoRedefinir) {
      pedido.area = destino;
      pedido.estado = "encaminhado";
      DB.salvarBase();
      fecharModal();
      atualizar();
      toast(`Pedido encaminhado ${destino === "admin" ? "ao Administrador" : "à Administração"} com o protocolo.`, "ok");
      return;
    }
    DB.salvarBase();
    abrirRedefinicaoAdministrativa(pessoa, () => {
      pedido.estado = "concluido";
      pedido.concluidoEm = new Date().toISOString();
      pedido.concluidoPor = autorAtendimento();
      DB.salvarBase();
      atualizar();
    });
  };
}

function abrirConversaSuporte(pessoa, atualizar = () => {}) {
  const equipe = podeVerSuporte();
  if (!pessoa || pessoa.excluido || (!equipe && (sessao?.perfil === "admin" || sessao?.id !== pessoa.id))) return;
  const { conversas } = moduloAtendimento();
  const conversaExistente = equipe
    ? conversas.find((c) => c.usuarioId === pessoa.id)
    : conversas.find((c) => c.usuarioId === pessoa.id && c.estado !== "finalizado");
  const conversa = conversaExistente || { id: uid("at"), usuarioId: pessoa.id, area: "atendimento", estado: "aberto", mensagens: [] };
  const origem = equipe ? "suporte" : "usuario";
  const texto = escaparTextoDemo;
  abrirModal(`<h3>${equipe ? texto(rotuloPessoaSuporte(pessoa)) : "Suporte do Aguid@Help"}</h3>
    <p class="card-sub">Protocolo ${texto(conversa.id)}</p>
    ${equipe ? `<p class="card-sub">Área atual: <b>${texto(AREAS_EQUIPE[conversa.area || "atendimento"]?.nome || "Atendimento")}</b>. O histórico acompanha qualquer transferência.</p>` : '<p class="card-sub">Sua mensagem chega à equipe de Atendimento. O Administrador também pode responder por aqui.</p>'}
    <div id="historicoSuporte" class="chat-box" role="log" aria-label="Histórico da conversa">
      ${conversa.mensagens.map((m) => {
        const autor = m.origem === "usuario" ? pessoa.nome : equipe && m.autor ? m.autor : "Suporte";
        return `<div class="msg ${m.origem === origem ? "minha" : "deles"}"><b>${texto(autor)}</b><div>${texto(m.texto)}</div><time class="mt" datetime="${m.data}">${DATA_SUPORTE.format(new Date(m.data))}</time></div>`;
      }).join("") || '<p class="card-sub">Envie a primeira mensagem para começar.</p>'}
    </div>
    <form id="formMensagemSuporte" class="suporte-form">
      <div class="field"><label for="textoSuporte">Mensagem</label><textarea id="textoSuporte" maxlength="1500" required></textarea></div>
      <div class="modal-acoes">
        <button type="button" class="btn btn-contorno btn-sm" id="fecharConversaSuporte">Fechar</button>
        ${equipe && conversa.estado !== "finalizado" ? `<button type="button" class="btn btn-contorno btn-sm" id="transferirConversaSuporte">Transferir</button><button type="button" class="btn btn-contorno btn-sm" id="criarChamadoConversa">Criar chamado interno</button><button type="button" class="btn btn-verde btn-sm" id="finalizarConversaSuporte">Finalizar atendimento</button>` : ""}
        <button type="submit" class="btn btn-pri btn-sm" ${conversa.estado === "finalizado" ? "disabled" : ""}>Enviar</button>
      </div>
    </form>`);
  const historico = $("#historicoSuporte");
  historico.scrollTop = historico.scrollHeight;
  $("#fecharConversaSuporte").onclick = fecharModal;
  if (equipe && $("#criarChamadoConversa")) $("#criarChamadoConversa").onclick = () => abrirNovoChamado(viewChamados, pessoa.id);
  if (equipe && $("#finalizarConversaSuporte")) $("#finalizarConversaSuporte").onclick = () => {
    conversa.estado = "finalizado";
    conversa.finalizadoEm = new Date().toISOString();
    conversa.mensagens.push({ origem: "sistema", texto: "Atendimento finalizado pela última área responsável.", data: conversa.finalizadoEm, autor: autorAtendimento() });
    if (!conversas.includes(conversa)) conversas.push(conversa);
    DB.salvarBase();
    fecharModal();
    atualizar();
    toast("Atendimento finalizado.", "ok");
  };
  if (equipe && $("#transferirConversaSuporte")) $("#transferirConversaSuporte").onclick = () => {
    abrirModal(`<h3>Transferir conversa</h3><p class="card-sub">O histórico completo será mantido para a próxima área.</p><div class="field"><label for="areaDestinoSuporte">Área responsável</label><select id="areaDestinoSuporte">${Object.entries(AREAS_EQUIPE).filter(([id]) => id !== (conversa.area || "atendimento")).map(([id, area]) => `<option value="${id}">${texto(area.nome)}</option>`).join("")}</select></div><div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="cancelarTransferencia">Voltar</button><button type="button" class="btn btn-pri btn-sm" id="confirmarTransferencia">Transferir</button></div>`);
    $("#cancelarTransferencia").onclick = fecharModal;
    $("#confirmarTransferencia").onclick = () => {
      conversa.area = $("#areaDestinoSuporte").value;
      conversa.mensagens.push({ origem: "sistema", texto: `Conversa transferida para ${AREAS_EQUIPE[conversa.area].nome}. O histórico foi preservado.`, data: new Date().toISOString(), autor: autorAtendimento() });
      DB.salvarBase();
      fecharModal();
      fecharModal();
      atualizar();
      toast("Conversa transferida com o histórico.", "ok");
    };
  };
  $("#formMensagemSuporte").onsubmit = (evento) => {
    evento.preventDefault();
    if (conversa.estado === "finalizado") { toast("Este atendimento já foi finalizado. Abra uma nova conversa pelo Suporte.", "erro"); return; }
    const mensagem = $("#textoSuporte").value.trim();
    if (!mensagem) { toast("Digite a mensagem.", "erro"); return; }
    if (!conversas.includes(conversa)) conversas.push(conversa);
    const data = new Date().toISOString();
    if (!conversa.iniciadoEm) conversa.iniciadoEm = data;
    const registro = { origem, texto: mensagem, data };
    if (equipe) registro.autor = autorAtendimento();
    conversa.mensagens.push(registro);
    DB.salvarBase();
    atualizar();
    abrirConversaSuporte(pessoa, atualizar);
    $("#textoSuporte").focus();
  };
}

function abrirSuporteEquipe(membro, atualizar = () => {}, conversaSelecionada = null) {
  const administrador = sessao?.perfil === "admin" && !contaEquipeDemo;
  const proprioMembro = sessao?.perfil === "admin" && contaEquipeDemo?.id === membro?.id;
  if (!membro || (!administrador && !proprioMembro)) return;
  const conversas = moduloAtendimento().suporteEquipe;
  const conversa = conversaSelecionada || conversas.find((item) => item.usuarioId === membro.id && item.estado !== "finalizado") || {
    id: uid("eq"), usuarioId: membro.id, estado: "aberto", mensagens: [],
  };
  if (conversa.usuarioId !== membro.id) return;
  const texto = escaparTextoDemo;
  const origem = administrador ? "administrador" : "equipe";
  const encerrada = conversa.estado === "finalizado";
  abrirModal(`<h3>${administrador ? texto(membro.nome) + " · suporte interno" : "Suporte direto com o Administrador"}</h3>
    <p class="card-sub">Protocolo ${texto(conversa.id)} · ${encerrada ? "Finalizado" : "Em atendimento"}</p>
    <p class="card-sub">Esta conversa fica visível apenas para ${texto(membro.nome)} e o Administrador.</p>
    <div id="historicoSuporteEquipe" class="chat-box" role="log" aria-label="Histórico do suporte interno">
      ${conversa.mensagens.map((mensagem) => `<div class="msg ${mensagem.origem === origem ? "minha" : "deles"}"><b>${texto(mensagem.origem === "administrador" ? "Administrador" : mensagem.origem === "equipe" ? membro.nome : "Sistema")}</b><div>${texto(mensagem.texto)}</div><time class="mt" datetime="${texto(mensagem.data)}">${DATA_SUPORTE.format(new Date(mensagem.data))}</time></div>`).join("") || '<p class="card-sub">Envie a primeira mensagem ao Administrador.</p>'}
    </div>
    <form id="formSuporteEquipe" class="suporte-form">
      <div class="field"><label for="textoSuporteEquipe">Mensagem</label><textarea id="textoSuporteEquipe" maxlength="1500" required ${encerrada ? "disabled" : ""}></textarea></div>
      <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="fecharSuporteEquipe">Fechar</button>
        ${administrador && !encerrada ? '<button type="button" class="btn btn-verde btn-sm" id="finalizarSuporteEquipe">Finalizar</button>' : ""}
        <button type="submit" class="btn btn-pri btn-sm" ${encerrada ? "disabled" : ""}>Enviar</button></div>
    </form>`);
  const historico = $("#historicoSuporteEquipe");
  historico.scrollTop = historico.scrollHeight;
  $("#fecharSuporteEquipe").onclick = fecharModal;
  if (administrador && !encerrada) $("#finalizarSuporteEquipe").onclick = () => {
    const data = new Date().toISOString();
    conversa.estado = "finalizado";
    conversa.finalizadoEm = data;
    conversa.mensagens.push({ origem: "sistema", texto: "Atendimento interno finalizado pelo Administrador.", data });
    if (!conversas.includes(conversa)) conversas.push(conversa);
    DB.salvarBase();
    fecharModal();
    atualizar();
    toast("Atendimento interno finalizado.", "ok");
  };
  $("#formSuporteEquipe").onsubmit = (evento) => {
    evento.preventDefault();
    if (encerrada) return;
    const mensagem = $("#textoSuporteEquipe").value.trim();
    if (!mensagem) return;
    const data = new Date().toISOString();
    if (!conversa.iniciadoEm) conversa.iniciadoEm = data;
    if (!conversas.includes(conversa)) conversas.push(conversa);
    conversa.mensagens.push({ origem, texto: mensagem, data });
    DB.salvarBase();
    atualizar();
    abrirSuporteEquipe(membro, atualizar, conversa);
    $("#textoSuporteEquipe").focus();
  };
}

function prazoChamado(chamado) {
  if (["cancelado", "finalizado"].includes(chamado.estado)) return null;
  return prazoAtendimento(chamado)?.maximo || null;
}

function acoesChamado(chamado, area = perfilChamados()) {
  if (!podeVerChamado(chamado, area)) return [];
  const estado = chamado.estado;
  const coordena = gerenciaChamados(area);
  const acoes = [];
  if (["aberto", "encaminhado", "reaberto"].includes(estado)) acoes.push("iniciar");
  if (ESTADOS_ATIVOS_CHAMADO.includes(estado)) {
    if (estado !== "respondido") acoes.push("retornar");
    if (coordena) acoes.push("encaminhar");
    acoes.push("fechar");
    if (coordena) acoes.push("cancelar");
  }
  if (estado === "fechado") {
    acoes.push("reabrir");
    if (coordena) acoes.push("finalizar");
  }
  if (estado === "cancelado" && coordena) acoes.push("reabrir");
  return acoes;
}

const ACOES_CHAMADO = {
  iniciar: ["Iniciar atendimento", "em_andamento"],
  encaminhar: ["Encaminhar", "encaminhado"],
  retornar: ["Registrar retorno", "respondido"],
  fechar: ["Fechar", "fechado"],
  reabrir: ["Reabrir", "reaberto"],
  cancelar: ["Cancelar chamado", "cancelado"],
  finalizar: ["Finalizar", "finalizado"],
};

function opcoesAreaChamado(selecionada, excluir = "") {
  return Object.entries(AREAS_EQUIPE).filter(([id]) => id !== excluir).map(([id, area]) =>
    `<option value="${id}" ${id === selecionada ? "selected" : ""}>${area.nome}</option>`
  ).join("");
}

function viewChamados(filtro = "ativos") {
  if (sessao?.perfil !== "admin") return;
  const texto = escaparTextoDemo;
  const pessoas = new Map(pessoasSuporte().map((u) => [u.id, u]));
  const visiveis = moduloAtendimento().chamados.filter((c) => podeVerChamado(c)).sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
  const agora = Date.now();
  const lista = visiveis.filter((c) => {
    if (filtro === "todos") return true;
    if (filtro === "ativos") return ESTADOS_ATIVOS_CHAMADO.includes(c.estado);
    if (filtro === "atrasados") return prazoChamado(c)?.getTime() <= agora;
    return c.estado === filtro;
  });
  const pendentes = visiveis.filter((c) => ESTADOS_ATIVOS_CHAMADO.includes(c.estado)).length;
  const atrasados = visiveis.filter((c) => prazoChamado(c)?.getTime() <= agora).length;
  $("#app").innerHTML = `
    <h2>Chamados</h2>
    <p class="card-sub">A contagem começa na primeira mensagem ou abertura. O prazo normal é de ${PRAZO_NORMAL_HORAS} horas úteis. Depois disso, o caso vira prioridade e deve ser concluído até ${PRAZO_MAXIMO_HORAS} horas úteis, sem reiniciar ao transferir de área.</p>
    <div class="card suporte-cabecalho">
      <div><b>${pendentes} em aberto · ${atrasados} em atraso</b>
      <div class="field"><label for="filtroChamados">Status</label>
        <select id="filtroChamados"><option value="ativos">Em aberto</option><option value="atrasados">Em atraso</option><option value="todos">Todos</option>
          ${Object.entries(ESTADOS_CHAMADO).map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}
        </select></div></div>
      <button type="button" class="btn btn-pri btn-sm" id="novoChamado">Novo chamado</button>
    </div>
    <div class="lista suporte-lista">
      ${lista.map((c) => {
        const pessoa = pessoas.get(c.usuarioId);
        const prazo = prazoAtendimento(c);
        const statusPrazo = statusPrazoAtendimento(c, new Date(agora));
        const atrasado = statusPrazo?.estado === "vencido";
        const prioritario = statusPrazo?.estado === "prioridade";
        return `<section class="card">
          <div class="suporte-cabecalho"><h3>${texto(c.assunto)}</h3><span class="chip ${atrasado ? "chip-vermelho" : prioritario ? "chip-ambar" : "chip-pri"}">${ESTADOS_CHAMADO[c.estado]}${prioritario ? " · Prioridade" : ""}</span></div>
          <p class="card-sub">${pessoa ? texto(rotuloPessoaSuporte(pessoa)) : "Chamado interno"} · ${AREAS_EQUIPE[c.area].nome}</p>
          <p class="chamado-texto">${texto(c.descricao)}</p>
          ${prazo ? `<p class="card-sub ${atrasado || prioritario ? "neg" : ""}">${statusPrazo?.rotulo || "Prazo"} · limite máximo ${DATA_SUPORTE.format(prazo.maximo)}</p>` : ""}
          <details><summary>Histórico (${c.historico.length})</summary><ol>
            ${c.historico.map((evento) => `<li><b>${texto(evento.acao)}</b> · ${texto(evento.autor)} <time datetime="${evento.data}">${DATA_SUPORTE.format(new Date(evento.data))}</time>${evento.nota ? `<p class="chamado-texto">${texto(evento.nota)}</p>` : ""}</li>`).join("")}
          </ol></details>
          <div class="chamado-acoes">
            ${acoesChamado(c).map((acao) => `<button type="button" class="btn btn-contorno btn-sm" data-acao-chamado="${acao}" data-chamado-id="${texto(c.id)}">${ACOES_CHAMADO[acao][0]}</button>`).join("")}
            ${pessoa && podeVerSuporte() ? `<button type="button" class="btn btn-ghost btn-sm" data-chamado-conversa="${texto(pessoa.id)}">Abrir conversa</button>` : ""}
          </div>
        </section>`;
      }).join("") || '<div class="card vazio">Nenhum chamado neste filtro.</div>'}
    </div>`;
  $("#filtroChamados").value = filtro;
  $("#filtroChamados").onchange = (evento) => viewChamados(evento.target.value);
  const atualizar = () => viewChamados(filtro);
  $("#novoChamado").onclick = () => abrirNovoChamado(viewChamados);
  $$("[data-acao-chamado]").forEach((botao) => {
    botao.onclick = () => abrirAcaoChamado(botao.dataset.chamadoId, botao.dataset.acaoChamado, atualizar);
  });
  $$("[data-chamado-conversa]").forEach((botao) => {
    botao.onclick = () => abrirConversaSuporte(pessoas.get(botao.dataset.chamadoConversa), atualizar);
  });
}

function abrirNovoChamado(atualizar, usuarioId = "") {
  if (sessao?.perfil !== "admin") return;
  const areaAtual = perfilChamados();
  const coordena = gerenciaChamados(areaAtual);
  const texto = escaparTextoDemo;
  abrirModal(`<h3>Novo chamado</h3>
    <form id="formNovoChamado" class="suporte-form">
      <div class="field"><label for="assuntoChamado">Assunto</label><input id="assuntoChamado" required maxlength="100"></div>
      <div class="field"><label for="descricaoChamado">Descrição</label><textarea id="descricaoChamado" required maxlength="1500"></textarea></div>
      ${coordena ? `<div class="field"><label for="pessoaChamado">Cliente ou profissional</label><select id="pessoaChamado">
        <option value="">Chamado interno</option>
        ${pessoasSuporte().map((u) => `<option value="${texto(u.id)}" ${u.id === usuarioId ? "selected" : ""}>${texto(rotuloPessoaSuporte(u))}</option>`).join("")}
      </select></div><div class="field"><label for="areaChamado">Área responsável</label><select id="areaChamado">${opcoesAreaChamado("atendimento")}</select></div>` : `<p class="card-sub">Área responsável · ${AREAS_EQUIPE[areaAtual].nome}</p>`}
      <div class="modal-acoes"><button type="button" class="btn btn-contorno btn-sm" id="voltarNovoChamado">Voltar</button><button type="submit" class="btn btn-pri btn-sm">Criar chamado</button></div>
    </form>`);
  $("#voltarNovoChamado").onclick = fecharModal;
  $("#formNovoChamado").onsubmit = (evento) => {
    evento.preventDefault();
    const assunto = $("#assuntoChamado").value.trim();
    const descricao = $("#descricaoChamado").value.trim();
    if (!assunto || !descricao) { toast("Preencha assunto e descrição.", "erro"); return; }
    const data = new Date().toISOString();
    moduloAtendimento().chamados.push({
      id: uid("ch"), usuarioId: coordena ? $("#pessoaChamado").value : "",
      assunto, descricao, area: coordena ? $("#areaChamado").value : areaAtual,
      estado: "aberto", criadoEm: data, iniciadoEm: data, atualizadoEm: data, historico: [{ data, acao: "Chamado criado", autor: autorAtendimento() }],
    });
    DB.salvarBase();
    fecharModal();
    if (hashAtual() === ATALHO_CHAMADOS.hash) atualizar();
    else navegar(ATALHO_CHAMADOS.hash);
    toast("Chamado criado.", "ok");
  };
}

function aplicarAcaoChamado(chamado, acao, nota, destino, data = new Date().toISOString()) {
  if (!acoesChamado(chamado).includes(acao)) return false;
  if (acao === "encaminhar" && (!Object.hasOwn(AREAS_EQUIPE, destino) || destino === chamado.area)) return false;
  if (["retornar", "reabrir", "cancelar"].includes(acao) && !nota.trim()) return false;
  const [rotulo, estado] = ACOES_CHAMADO[acao];
  const descricao = acao === "encaminhar" ? `Encaminhado para ${AREAS_EQUIPE[destino].nome}` : rotulo;
  if (acao === "encaminhar") chamado.area = destino;
  chamado.estado = estado;
  chamado.atualizadoEm = data;
  chamado.historico.push({ data, acao: descricao, nota: nota.trim(), autor: autorAtendimento() });
  DB.salvarBase();
  return true;
}

function abrirAcaoChamado(id, acao, atualizar) {
  const chamado = moduloAtendimento().chamados.find((c) => c.id === id);
  if (!chamado || !acoesChamado(chamado).includes(acao)) return;
  const rotulo = ACOES_CHAMADO[acao][0];
  const exigeNota = ["retornar", "reabrir", "cancelar"].includes(acao);
  abrirModal(`<h3>${rotulo}</h3>
    <p class="card-sub">${escaparTextoDemo(chamado.assunto)}</p>
    <form id="formAcaoChamado" class="suporte-form">
      ${acao === "encaminhar" ? `<div class="field"><label for="destinoChamado">Área responsável</label><select id="destinoChamado">${opcoesAreaChamado("", chamado.area)}</select></div>` : ""}
      <div class="field"><label for="notaChamado">${exigeNota ? "Motivo ou retorno" : "Observação (opcional)"}</label><textarea id="notaChamado" maxlength="1000" ${exigeNota ? "required" : ""}></textarea></div>
      <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="voltarAcaoChamado" type="button">Voltar</button><button class="btn btn-pri btn-sm" type="submit">Confirmar</button></div>
    </form>`);
  $("#voltarAcaoChamado").onclick = fecharModal;
  $("#formAcaoChamado").onsubmit = (evento) => {
    evento.preventDefault();
    if (!aplicarAcaoChamado(chamado, acao, $("#notaChamado").value, $("#destinoChamado")?.value)) {
      toast("Confira os campos e o status do chamado.", "erro");
      return;
    }
    fecharModal();
    atualizar();
    toast("Chamado atualizado.", "ok");
  };
}
