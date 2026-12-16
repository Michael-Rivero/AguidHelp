"use strict";

const ATALHO_EQUIPE = { icone: "👥", label: "Equipe", hash: "/admin/equipe" };
const ATALHO_VOLTAR_EQUIPE = { icone: "↩", label: "Voltar à equipe", hash: "/admin/equipe/voltar" };
const ATALHO_ENCAMINHAMENTOS = { icone: "📥", label: "Encaminhamentos", hash: "/admin/encaminhamentos" };
const AREAS_EQUIPE = {
  administracao: {
    nome: "Administração", pessoa: "Helena Duarte", icone: ICONES.admin,
    resumo: "Acompanha indicadores e configura as regras da plataforma.",
    atalhos: [
      { icone: ICONES.home, label: "Dashboard", hash: "/admin/dashboard" },
      { icone: ICONES.config, label: "Configurações", hash: "/admin/config" },
    ],
  },
  cadastros: {
    nome: "Cadastros", pessoa: "Beatriz Nunes", icone: ICONES.moderacao,
    resumo: "Aprova, reprova e solicita correções nos cadastros de clientes e profissionais.",
    atalhos: [
      { icone: ICONES.perfil, label: "Usuários", hash: "/admin/usuarios" },
      { icone: ICONES.moderacao, label: "Aprovações", hash: "/admin/moderacao" },
      ATALHO_ENCAMINHAMENTOS,
    ],
  },
  operacoes: {
    nome: "Operações", pessoa: "Rafael Costa", icone: ICONES.monitor,
    resumo: "Acompanha serviços e responde a ocorrências de agendamento e execução.",
    atalhos: [
      { icone: ICONES.monitor, label: "Monitoramento", hash: "/admin/monitoramento" },
      ATALHO_ENCAMINHAMENTOS,
    ],
  },
  financeiro: {
    nome: "Financeiro", pessoa: "Camila Ribeiro", icone: ICONES.financeiro,
    resumo: "Confere valores e simula a liberação de repasses aos profissionais.",
    atalhos: [
      { icone: ICONES.repasses, label: "Repasses", hash: "/admin/repasses" },
      ATALHO_ENCAMINHAMENTOS,
    ],
  },
  atendimento: {
    nome: "Atendimento", pessoa: "Diego Santos", icone: ICONES.mensagens,
    resumo: "Recebe solicitações, encaminha casos e encerra chamados.",
    atalhos: [{ icone: ICONES.mensagens, label: "Chamados", hash: "/admin/chamados" }],
  },
};

const CHAVE_DEMO_EQUIPE = "aguidhelp:demo-equipe";
let contaEquipeDemo = null;

function atalhosEquipeDemo() {
  return AREAS_EQUIPE[contaEquipeDemo.area].atalhos;
}

function rotaPermitidaEquipeDemo(rota) {
  return rota === ATALHO_VOLTAR_EQUIPE.hash || atalhosEquipeDemo().some((item) => item.hash === rota);
}

function encerrarDemoAdministrativa() {
  contaEquipeDemo = null;
  DB.encerrarDemonstracao();
  try { sessionStorage.removeItem(CHAVE_DEMO_EQUIPE); } catch (erro) {}
}

function voltarParaEquipe() {
  contaEquipeDemo = null;
  DB.pausarDemonstracao();
  try { sessionStorage.removeItem(CHAVE_DEMO_EQUIPE); } catch (erro) {}
  navegar(ATALHO_EQUIPE.hash);
}

function ativarContaEquipeDemo(id) {
  if (sessao?.perfil !== "admin" || !Object.hasOwn(AREAS_EQUIPE, id)) return false;
  DB.iniciarDemonstracao();
  contaEquipeDemo = { id: `demo-${id}`, nome: AREAS_EQUIPE[id].pessoa, perfil: "admin", area: id };
  return true;
}

function restaurarContaEquipeDemo() {
  try {
    const id = sessionStorage.getItem(CHAVE_DEMO_EQUIPE);
    if (id) ativarContaEquipeDemo(id);
  } catch (erro) {}
}

function viewAdminEquipe() {
  if (sessao?.perfil !== "admin" || contaEquipeDemo) return;
  const app = $("#app");
  app.innerHTML = `
    <h2>Equipe</h2>
    <p class="card-sub">Entre como uma das cinco contas para testar as telas e ações da área. As alterações da demonstração são temporárias.</p>
    <div class="equipe-demo-grid">
      ${Object.entries(AREAS_EQUIPE).map(([id, area]) => `
        <section class="card equipe-demo-card">
          <div class="flex"><span class="item-icone" aria-hidden="true">${area.icone}</span><div><h3>${area.nome}</h3><p class="card-sub">${area.pessoa}</p></div></div>
          <p>${area.resumo}</p>
          <button type="button" class="btn btn-contorno btn-sm" data-area-demo="${id}" aria-label="Testar como ${area.pessoa}, ${area.nome}">Testar acesso</button>
        </section>`).join("")}
    </div>`;
  $$("[data-area-demo]").forEach((botao) => {
    botao.onclick = () => {
      const id = botao.dataset.areaDemo;
      if (contaEquipeDemo || !ativarContaEquipeDemo(id)) return;
      try { sessionStorage.setItem(CHAVE_DEMO_EQUIPE, id); } catch (erro) {}
      navegar(homeDoPerfil("admin"));
    };
  });
}

function mostrarFaixaEquipeDemo() {
  const faixa = $("#faixaEquipeDemo");
  faixa.hidden = !contaEquipeDemo;
  if (!contaEquipeDemo) return;
  $("#identidadeEquipeDemo").textContent = `${AREAS_EQUIPE[contaEquipeDemo.area].nome} · ${contaEquipeDemo.nome}`;
  $("#voltarEquipeDemo").onclick = () => navegar(ATALHO_VOLTAR_EQUIPE.hash);
}

function escaparTextoDemo(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

function botoesDecisaoCadastroDemo(usuario, tipo) {
  if (usuario.excluido) return "";
  const status = usuario.status || "aprovado";
  return [
    ["aprovado", "Aprovar", "btn-verde"],
    ["reprovado", "Reprovar", "btn-contorno"],
    ["correcao_solicitada", "Solicitar correção", "btn-contorno"],
  ].filter(([destino]) => status !== destino).map(([destino, rotulo, classe]) =>
    `<button type="button" class="btn btn-sm ${classe}" data-decisao-cadastro="${destino}" data-tipo-cadastro="${tipo}" data-id-cadastro="${usuario.id}">${rotulo}</button>`
  ).join("");
}

function ligarDecisoesCadastroDemo(dados, render) {
  if (contaEquipeDemo?.area !== "cadastros") return;
  const textos = {
    aprovado: ["Aprovar", "Cadastro aprovado."],
    reprovado: ["Reprovar", "Cadastro reprovado."],
    correcao_solicitada: ["Solicitar correção", "Correção solicitada."],
  };
  $$("[data-decisao-cadastro]").forEach((botao) => botao.onclick = () => {
    const { decisaoCadastro: destino, tipoCadastro: tipo, idCadastro: id } = botao.dataset;
    const usuarios = tipo === "Cliente" ? dados.usuarios.clientes : dados.usuarios.profissionais;
    const pessoa = usuarios.find((item) => item.id === id && !item.excluido);
    if (!pessoa) return;
    const [acao, mensagem] = textos[destino];
    const exigeMotivo = destino !== "aprovado";
    abrirModal(`
      <h3>${acao} · ${escaparTextoDemo(pessoa.nome)}</h3>
      <form id="formDecisaoCadastro">
        ${exigeMotivo ? '<div class="field"><label for="motivoDecisaoCadastro">Motivo ou ajuste necessário</label><textarea id="motivoDecisaoCadastro" required maxlength="300"></textarea></div>' : '<p class="card-sub">Confirme a aprovação do cadastro.</p>'}
        <div class="modal-acoes">
          <button type="button" id="cancelarDecisaoCadastro" class="btn btn-contorno btn-sm">Cancelar</button>
          <button type="submit" class="btn btn-pri btn-sm">${acao}</button>
        </div>
      </form>`);
    $("#cancelarDecisaoCadastro").onclick = fecharModal;
    $("#formDecisaoCadastro").onsubmit = (evento) => {
      evento.preventDefault();
      const motivo = exigeMotivo ? $("#motivoDecisaoCadastro").value.trim() : "";
      if (exigeMotivo && !motivo) { toast("Informe o motivo.", "erro"); return; }
      pessoa.status = destino;
      pessoa.motivoRecusa = motivo;
      if (tipo === "Profissional" && destino === "aprovado") {
        pessoa.selos = [...new Set([...(pessoa.selos || []), "Perfil verificado"])];
      }
      registrarAcaoEquipe(dados, `${mensagem} ${escaparTextoDemo(pessoa.nome)}${motivo ? " · " + escaparTextoDemo(motivo) : ""}`);
      fecharModal();
      render();
      toast(mensagem, "ok");
    };
  });
}

function registrarAcaoEquipe(dados, mensagem) {
  dados.logs.unshift({
    id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`,
    msg: contaEquipeDemo ? `${mensagem} · ${contaEquipeDemo.nome}` : mensagem,
  });
}

function viewChamadosDemo() {
  const dados = DB.dados();
  dados.chamadosDemo ||= [
    { id: "agendamento", nome: "Ana Souza", assunto: "Alterar o horário da limpeza", estado: "Aberto" },
    { id: "pagamento", nome: "Carlos Lima", assunto: "Consultar o prazo de repasse", estado: "Encaminhado", area: "financeiro" },
  ];
  const areaAtual = contaEquipeDemo.area;
  const atende = areaAtual === "atendimento";
  const chamados = dados.chamadosDemo.filter((chamado) => atende || chamado.area === areaAtual && chamado.estado === "Encaminhado");
  $("#app").innerHTML = `
    <h2>${atende ? "Chamados" : "Encaminhamentos"}</h2>
    <p class="card-sub">${atende ? "Acompanhe solicitações e encaminhe os casos à área responsável." : "Registre o retorno para a equipe de Atendimento."}</p>
    <div class="lista">
      ${chamados.map((chamado) => `
        <section class="card">
          <div class="flex-between"><h3>${chamado.assunto}</h3><span class="tag">${chamado.estado}</span></div>
          <p class="card-sub">${chamado.nome}${chamado.area ? " · " + AREAS_EQUIPE[chamado.area].nome : ""}</p>
          ${chamado.resposta ? `<p>Retorno de ${AREAS_EQUIPE[chamado.area].nome}: ${escaparTextoDemo(chamado.resposta)}</p>` : ""}
          <div class="acoes">
            ${atende && chamado.estado === "Aberto" ? `
              <select id="destino-${chamado.id}" aria-label="Área responsável por ${chamado.assunto}">
                <option value="operacoes">Operações</option><option value="cadastros">Cadastros</option><option value="financeiro">Financeiro</option>
              </select>
              <button class="btn btn-contorno btn-sm" data-encaminhar-demo="${chamado.id}">Encaminhar</button>` : ""}
            ${atende && ["Aberto", "Respondido"].includes(chamado.estado) ? `<button class="btn btn-pri btn-sm" data-encerrar-demo="${chamado.id}">Encerrar</button>` : ""}
            ${!atende ? `<button class="btn btn-pri btn-sm" data-responder-demo="${chamado.id}">Registrar retorno</button>` : ""}
          </div>
        </section>`).join("") || '<div class="card vazio">Nenhum chamado aguardando retorno.</div>'}
    </div>`;
  $$("[data-encaminhar-demo]").forEach((botao) => botao.onclick = () => {
    const chamado = chamados.find((item) => item.id === botao.dataset.encaminharDemo);
    chamado.area = $("#destino-" + chamado.id).value;
    chamado.estado = "Encaminhado";
    registrarAcaoEquipe(dados, `Chamado encaminhado a ${AREAS_EQUIPE[chamado.area].nome}.`);
    viewChamadosDemo();
  });
  $$("[data-encerrar-demo]").forEach((botao) => botao.onclick = () => {
    const chamado = chamados.find((item) => item.id === botao.dataset.encerrarDemo);
    chamado.estado = "Encerrado";
    registrarAcaoEquipe(dados, `Chamado encerrado: ${chamado.assunto}.`);
    viewChamadosDemo();
  });
  $$("[data-responder-demo]").forEach((botao) => botao.onclick = () => {
    const chamado = chamados.find((item) => item.id === botao.dataset.responderDemo);
    abrirModal(`
      <h3>Registrar retorno</h3>
      <form id="formRetornoDemo">
        <div class="field"><label for="retornoDemo">Resposta para Atendimento</label><textarea id="retornoDemo" required maxlength="500"></textarea></div>
        <div class="modal-acoes"><button type="submit" class="btn btn-pri btn-sm">Salvar retorno</button></div>
      </form>`);
    $("#formRetornoDemo").onsubmit = (evento) => {
      evento.preventDefault();
      const resposta = $("#retornoDemo").value.trim();
      if (!resposta) { toast("Escreva o retorno.", "erro"); return; }
      chamado.resposta = resposta;
      chamado.estado = "Respondido";
      registrarAcaoEquipe(dados, `Retorno registrado: ${chamado.assunto}.`);
      fecharModal();
      viewChamadosDemo();
    };
  });
}
