"use strict";

const PRAZO_CHAMADO_HORAS = 48;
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

function moduloAtendimento() {
  const dados = DB.dadosBase();
  if (!dados.atendimento) {
    const modelo = [
      ["cli-ana", "Alterar o horário da limpeza", "operacoes", "aberto", "Posso alterar o horário da próxima limpeza?"],
      ["prof-carlos", "Consultar o prazo de repasse", "financeiro", "encaminhado", "Gostaria de confirmar o prazo do meu repasse."],
    ];
    dados.atendimento = { conversas: [], chamados: [] };
    for (const [usuarioId, assunto, area, estado, texto] of modelo) {
      const pessoa = pessoasSuporte().find((u) => u.id === usuarioId);
      if (!pessoa) continue;
      const data = new Date().toISOString();
      dados.atendimento.conversas.push({ usuarioId, mensagens: [{ origem: "usuario", texto: `[Exemplo] ${texto}`, data }] });
      dados.atendimento.chamados.push({ id: uid("ch"), usuarioId, assunto, descricao: `Exemplo de demonstração. ${texto}`, area, estado, atualizadoEm: data, historico: [{ data, acao: "Chamado de exemplo", autor: "Demonstração" }] });
    }
  }
  return dados.atendimento;
}

function pessoasSuporte() {
  const { clientes, profissionais } = DB.dadosBase().usuarios;
  return [...clientes, ...profissionais].filter((u) => !u.excluido);
}

function podeVerSuporte() {
  return sessao?.perfil === "admin" && (!contaEquipeDemo || contaEquipeDemo.area === "atendimento");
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
  const conversas = moduloAtendimento().conversas;
  const pessoas = pessoasSuporte().filter((pessoa) => filtro === "todos" || pessoa.perfil === filtro);
  const paraExibir = conversas
    .filter((c) => pessoas.some((u) => u.id === c.usuarioId) && c.mensagens.length)
    .sort((a, b) => b.mensagens.at(-1).data.localeCompare(a.mensagens.at(-1).data));
  const texto = escaparTextoDemo;
  $("#app").innerHTML = `
    <h2>Mensagens de suporte</h2>
    <p class="card-sub">Caixa de entrada compartilhada entre Atendimento e Administrador.</p>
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
        return `<button class="item suporte-conversa" type="button" data-conversa-suporte="${texto(pessoa.id)}">
          <span class="item-corpo"><b>${texto(rotuloPessoaSuporte(pessoa))}</b><span class="item-sub">${texto(ultima.texto)}</span></span>
          <span class="chip ${ultima.origem === "usuario" ? "chip-ambar" : "chip-verde"}">${ultima.origem === "usuario" ? "Aguardando resposta" : "Respondida"}</span>
        </button>`;
      }).join("") || '<div class="card vazio">Nenhuma conversa neste filtro.</div>'}
    </div>`;
  $("#filtroSuporte").value = filtro;
  $("#filtroSuporte").onchange = (evento) => viewSuporteAdmin(evento.target.value);
  const atualizar = () => viewSuporteAdmin(filtro);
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

function abrirConversaSuporte(pessoa, atualizar = () => {}) {
  const equipe = podeVerSuporte();
  if (!pessoa || pessoa.excluido || (!equipe && (sessao?.perfil === "admin" || sessao?.id !== pessoa.id))) return;
  const { conversas } = moduloAtendimento();
  const conversa = conversas.find((c) => c.usuarioId === pessoa.id) || { usuarioId: pessoa.id, mensagens: [] };
  const origem = equipe ? "suporte" : "usuario";
  const texto = escaparTextoDemo;
  abrirModal(`<h3>${equipe ? texto(rotuloPessoaSuporte(pessoa)) : "Suporte do Aguid@Help"}</h3>
    ${equipe ? "" : '<p class="card-sub">Sua mensagem chega à equipe de Atendimento. O Administrador também pode responder por aqui.</p>'}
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
        ${equipe ? '<button type="button" class="btn btn-contorno btn-sm" id="criarChamadoConversa">Criar chamado</button>' : ""}
        <button type="submit" class="btn btn-pri btn-sm">Enviar</button>
      </div>
    </form>`);
  const historico = $("#historicoSuporte");
  historico.scrollTop = historico.scrollHeight;
  $("#fecharConversaSuporte").onclick = fecharModal;
  if (equipe) $("#criarChamadoConversa").onclick = () => abrirNovoChamado(viewChamados, pessoa.id);
  $("#formMensagemSuporte").onsubmit = (evento) => {
    evento.preventDefault();
    const mensagem = $("#textoSuporte").value.trim();
    if (!mensagem) { toast("Digite a mensagem.", "erro"); return; }
    if (!conversas.includes(conversa)) conversas.push(conversa);
    const registro = { origem, texto: mensagem, data: new Date().toISOString() };
    if (equipe) registro.autor = autorAtendimento();
    conversa.mensagens.push(registro);
    DB.salvarBase();
    atualizar();
    abrirConversaSuporte(pessoa, atualizar);
    $("#textoSuporte").focus();
  };
}

function prazoChamado(chamado) {
  if (["cancelado", "finalizado"].includes(chamado.estado)) return null;
  return new Date(new Date(chamado.atualizadoEm).getTime() + PRAZO_CHAMADO_HORAS * 60 * 60 * 1000);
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
    <p class="card-sub">Cada etapa tem ${PRAZO_CHAMADO_HORAS} horas para acompanhamento. Fechar mantém o chamado disponível para reabertura. Finalizar conclui o caso.</p>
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
        const prazo = prazoChamado(c);
        const atrasado = prazo?.getTime() <= agora;
        return `<section class="card">
          <div class="suporte-cabecalho"><h3>${texto(c.assunto)}</h3><span class="chip ${atrasado ? "chip-vermelho" : "chip-pri"}">${ESTADOS_CHAMADO[c.estado]}</span></div>
          <p class="card-sub">${pessoa ? texto(rotuloPessoaSuporte(pessoa)) : "Chamado interno"} · ${AREAS_EQUIPE[c.area].nome}</p>
          <p class="chamado-texto">${texto(c.descricao)}</p>
          ${prazo ? `<p class="card-sub ${atrasado ? "neg" : ""}">${atrasado ? "Prazo vencido" : c.estado === "fechado" ? "Prazo para revisar o fechamento" : "Prazo da etapa"} · ${DATA_SUPORTE.format(prazo)}</p>` : ""}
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
      estado: "aberto", atualizadoEm: data, historico: [{ data, acao: "Chamado criado", autor: autorAtendimento() }],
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
