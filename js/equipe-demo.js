"use strict";

const ATALHO_EQUIPE = { icone: ICONES.equipe, label: "Equipe", hash: "/admin/equipe" };
const ATALHO_VOLTAR_EQUIPE = { icone: "↩", label: "Voltar à equipe", hash: "/admin/equipe/voltar" };
const ATALHO_CHAMADOS = { icone: "📋", label: "Chamados", hash: "/admin/chamados" };
const ATALHO_SUPORTE = { icone: ICONES.suporte, label: "Suporte", hash: "/admin/suporte" };
const ATALHO_COMUNICACAO = { icone: ICONES.mensagens, label: "Equipe · mensagens", hash: "/admin/comunicacao" };
const AREAS_EQUIPE = {
  administracao: {
    nome: "Administração", pessoa: "Helena Duarte", icone: ICONES.admin,
    resumo: "Acompanha indicadores e configura as regras da plataforma.",
    atalhos: [
      { icone: ICONES.home, label: "Dashboard", hash: "/admin/dashboard" },
      { icone: ICONES.config, label: "Configurações", hash: "/admin/config" },
      { icone: ICONES.usuarios, label: "Usuários", hash: "/admin/usuarios" },
      ATALHO_SUPORTE,
      ATALHO_CHAMADOS,
    ],
  },
  cadastros: {
    nome: "Cadastros", pessoa: "Beatriz Nunes", icone: ICONES.moderacao,
    resumo: "Aprova, reprova e solicita correções nos cadastros de clientes e profissionais.",
    atalhos: [
      { icone: ICONES.usuarios, label: "Usuários", hash: "/admin/usuarios" },
      { icone: ICONES.moderacao, label: "Aprovações", hash: "/admin/moderacao" },
      ATALHO_SUPORTE,
      ATALHO_CHAMADOS,
      { icone: ICONES.config, label: "Configurações", hash: "/admin/config" },
    ],
  },
  operacoes: {
    nome: "Operações", pessoa: "Rafael Costa", icone: ICONES.monitor,
    resumo: "Acompanha serviços e responde a ocorrências de agendamento e execução.",
    atalhos: [
      { icone: ICONES.monitor, label: "Monitoramento", hash: "/admin/monitoramento" },
      ATALHO_SUPORTE,
      ATALHO_CHAMADOS,
      { icone: ICONES.config, label: "Configurações", hash: "/admin/config" },
    ],
  },
  financeiro: {
    nome: "Financeiro", pessoa: "Camila Ribeiro", icone: ICONES.financeiro,
    resumo: "Confere valores e simula a liberação de repasses aos profissionais.",
    atalhos: [
      { icone: ICONES.repasses, label: "Repasses", hash: "/admin/repasses" },
      ATALHO_SUPORTE,
      ATALHO_CHAMADOS,
      { icone: ICONES.config, label: "Configurações", hash: "/admin/config" },
    ],
  },
  atendimento: {
    nome: "Atendimento", pessoa: "Diego Santos", icone: ICONES.mensagens,
    resumo: "Recebe solicitações, encaminha casos e encerra chamados.",
    atalhos: [ATALHO_SUPORTE, ATALHO_CHAMADOS, { icone: ICONES.usuarios, label: "Usuários", hash: "/admin/usuarios" }, { icone: ICONES.config, label: "Configurações", hash: "/admin/config" }],
  },
};

const CHAVE_DEMO_EQUIPE = "aguidhelp:demo-equipe";
let contaEquipeDemo = null;

function atalhosEquipeDemo() {
  return [...AREAS_EQUIPE[contaEquipeDemo.area].atalhos, ATALHO_COMUNICACAO];
}

function rotaPermitidaEquipeDemo(rota) {
  if (rota === "/admin/encaminhamentos") rota = ATALHO_CHAMADOS.hash;
  if (rota.startsWith("/admin/servico/") && ["operacoes", "administracao"].includes(contaEquipeDemo.area)) return true;
  return rota === "/sair" || rota === "/nova-senha" || (rota === ATALHO_VOLTAR_EQUIPE.hash && sessao?.id === "adm-1") || atalhosEquipeDemo().some((item) => item.hash === rota);
}

function encerrarDemoAdministrativa() {
  contaEquipeDemo = null;
  DB.encerrarDemonstracao();
  try { sessionStorage.removeItem(CHAVE_DEMO_EQUIPE); } catch (erro) {}
}

function voltarParaEquipe() {
  if (sessao?.id !== "adm-1") { toast("Acesso restrito ao Administrador.", "erro"); return; }
  contaEquipeDemo = null;
  DB.pausarDemonstracao();
  try { sessionStorage.removeItem(CHAVE_DEMO_EQUIPE); } catch (erro) {}
  navegar(ATALHO_EQUIPE.hash);
}

function ativarContaEquipeDemo(id) {
  if (sessao?.perfil !== "admin" || sessao.id !== "adm-1" || !Object.hasOwn(AREAS_EQUIPE, id)) return false;
  const conta = DB.dados().admin.find((usuario) => usuario.id === `adm-${id}`);
  if (!conta || conta.excluido || (conta.acessoEstado && conta.acessoEstado !== "ativa")) return false;
  DB.iniciarDemonstracao();
  contaEquipeDemo = conta;
  return true;
}

function restaurarContaEquipeDemo() {
  const usuario = DB.dados().admin.find((item) => item.id === sessao?.id);
  if (usuario?.area) { contaEquipeDemo = usuario; return; }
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
    <p class="card-sub">Entre como uma das cinco áreas para acompanhar o mesmo cenário usado por clientes e profissionais.</p>
    <div class="equipe-demo-grid">
      ${Object.entries(AREAS_EQUIPE).map(([id, area]) => `
        <section class="card equipe-demo-card">
          <div class="flex"><span class="item-icone" aria-hidden="true">${area.icone}</span><div><h3>${area.nome}</h3><p class="card-sub">${area.pessoa}</p></div></div>
          <p class="card-sub">${id}@aguidhelp.com${DB.dados().admin.find((usuario) => usuario.id === `adm-${id}`)?.senha === "Equipe@2026" ? " · senha inicial Equipe@2026" : ""}</p>
          <p>${area.resumo}</p>
          <button type="button" class="btn btn-contorno btn-sm" data-area-demo="${id}" aria-label="Iniciar como ${area.pessoa}, ${area.nome}" ${(() => { const conta = DB.dados().admin.find((u) => u.id === `adm-${id}`); return !conta || conta.excluido || (conta.acessoEstado && conta.acessoEstado !== "ativa") ? "disabled" : ""; })()}>Iniciar</button>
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
      if (tipo === "Profissional" && destino === "aprovado" && !documentosProfissionalAprovados(pessoa)) {
        toast("Aprove os quatro documentos obrigatórios antes de liberar o profissional.", "erro");
        return;
      }
      pessoa.status = destino;
      pessoa.motivoRecusa = motivo;
      if (tipo === "Profissional" && destino === "aprovado") {
        pessoa.selos = [...new Set([...(pessoa.selos || []), "Perfil verificado"])];
      }
      registrarGestaoUsuario(pessoa, mensagem, motivo);
      DB.salvarBase();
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
