"use strict";

/* ============================================================
   Aguid@Help — Roteador e inicialização
   ============================================================ */

const ROTAS = {
  "/login": { fn: () => viewLogin(), publico: true },
  "/cadastro": { fn: () => viewCadastro(), publico: true },
  "/recuperar": { fn: () => viewRecuperarSenha(), publico: true },
  "/ajuda-acesso": { fn: () => viewAjudaAcesso(), publico: true },
  "/ajuda-cadastro": { fn: () => viewAjudaCadastro(), publico: true },
  "/sair": { fn: () => sair() },
  "/nova-senha": { fn: () => viewTrocaSenhaObrigatoria() },

  // Cliente
  "/cliente/home": { fn: () => viewClienteHome(), perfil: "cliente" },
  "/cliente/agendar": { fn: () => viewClienteAgendar(), perfil: "cliente" },
  "/cliente/pedidos": { fn: () => viewClientePedidos(), perfil: "cliente" },
  "/cliente/enderecos": { fn: () => viewClienteEnderecos(), perfil: "cliente" },
  "/cliente/pagamentos": { fn: () => viewClientePagamentos(), perfil: "cliente" },
  "/cliente/mensagens": { fn: () => viewClienteMensagens(), perfil: "cliente" },
  "/cliente/conta": { fn: () => viewContaLGPD("cliente"), perfil: "cliente" },
  "/cliente/config": { fn: () => viewConfiguracoesApp(), perfil: "cliente" },
  "/cliente/suporte": { fn: () => viewSuporteUsuario(), perfil: "cliente" },

  // Profissional
  "/profissional/home": { fn: () => viewProfHome(), perfil: "profissional" },
  "/profissional/perfil": { fn: () => viewProfPerfil(), perfil: "profissional" },
  "/profissional/documentos": { fn: () => navegar("/profissional/perfil"), perfil: "profissional" },
  "/profissional/mural": { fn: () => viewProfMural(), perfil: "profissional" },
  "/profissional/servicos": { fn: () => viewProfServicos(), perfil: "profissional" },
  "/profissional/financeiro": { fn: () => viewProfFinanceiro(), perfil: "profissional" },
  "/profissional/educacao": { fn: () => viewProfEducacao(), perfil: "profissional" },
  "/profissional/mensagens": { fn: () => viewProfMensagens(), perfil: "profissional" },
  "/profissional/conta": { fn: () => viewConfiguracoesApp(), perfil: "profissional" },
  "/profissional/config": { fn: () => viewConfiguracoesApp(), perfil: "profissional" },
  "/profissional/suporte": { fn: () => viewSuporteUsuario(), perfil: "profissional" },

  // Admin
  "/admin/dashboard": { fn: () => viewAdminDashboard(), perfil: "admin" },
  "/admin/usuarios": { fn: () => viewGestaoUsuarios(), perfil: "admin" },
  "/admin/comunicacao": { fn: () => viewComunicacaoEquipe(), perfil: "admin" },
  "/admin/moderacao": { fn: () => viewAdminModeracao(), perfil: "admin" },
  "/admin/monitoramento": { fn: () => viewAdminMonitoramento(), perfil: "admin" },
  "/admin/servico": { fn: (id) => viewAdminServico(id), perfil: "admin" },
  "/admin/repasses": { fn: () => viewAdminRepasses(), perfil: "admin" },
  "/admin/config": { fn: () => viewAdminConfig(), perfil: "admin" },
  "/admin/equipe": { fn: () => viewAdminEquipe(), perfil: "admin" },
  "/admin/equipe/voltar": { fn: () => voltarParaEquipe(), perfil: "admin" },
  "/admin/chamados": { fn: () => viewChamados(), perfil: "admin" },
  "/admin/encaminhamentos": { fn: () => navegar(ATALHO_CHAMADOS.hash), perfil: "admin" },
  "/admin/suporte": { fn: () => viewSuporteAdmin(), perfil: "admin" },

  // Telas com parâmetro (id)
  "/cliente/servico": { fn: (id) => viewClienteServico(id), perfil: "cliente" },
  "/profissional/servico": { fn: (id) => viewProfServico(id), perfil: "profissional" },
};

const TABS = {
  cliente: [
    { icone: ICONES.perfil, label: "Perfil", hash: "/cliente/conta" },
    { icone: ICONES.agenda, label: "Agendamentos", hash: "/cliente/agendar" },
    { icone: ICONES.home, label: "Início", hash: "/cliente/home" },
    { icone: ICONES.financeiro, label: "Financeiro", hash: "/cliente/pagamentos" },
    { icone: ICONES.servico, label: "Serviços", hash: "/cliente/pedidos" },
  ],
  profissional: [
    { icone: ICONES.perfil, label: "Perfil", hash: "/profissional/perfil" },
    { icone: ICONES.mural, label: "Oportunidades", hash: "/profissional/mural" },
    { icone: ICONES.home, label: "Início", hash: "/profissional/home" },
    { icone: ICONES.financeiro, label: "Financeiro", hash: "/profissional/financeiro" },
    { icone: ICONES.educacao, label: "Educação", hash: "/profissional/educacao" },
  ],
  admin: [
    { icone: ICONES.usuarios, label: "Usuários", hash: "/admin/usuarios" },
    ATALHO_CHAMADOS,
    { icone: ICONES.home, label: "Início", hash: "/admin/dashboard" },
    ATALHO_EQUIPE,
    { icone: ICONES.repasses, label: "Repasses", hash: "/admin/repasses" },
  ],
};

function mostrarBarra(sel) {
  const el = $(sel);
  el.hidden = false;
  el.style.display = sel === "#topbar" || sel === "#tabbar" ? "flex" : "block";
}
function ocultarBarra(sel) {
  const el = $(sel);
  el.hidden = true;
  el.style.display = "none";
}

function rotear() {
  if (!window.DB_CARREGADO) return;
  fecharDrawer();
  fecharModal();
  const raw = hashAtual();
  const partes = raw.split("/").filter(Boolean); // ex.: ["cliente","servico","svc-1"]
  const base = "/" + partes.join("/");
  let rota = ROTAS[base];
  let param = null;
  if (!rota && partes.length >= 3) {
    const chave = "/" + partes.slice(0, 2).join("/");
    rota = ROTAS[chave];
    param = partes[2];
  }
  if (!rota) { rota = ROTAS["/login"]; param = null; }

  // Guarda de perfil
  if (contaEquipeDemo && !rotaPermitidaEquipeDemo(base)) {
    toast("Acesso disponível apenas para a área responsável.", "erro");
    navegar(homeDoPerfil("admin"));
    return;
  }
  if (base === "/admin/equipe/voltar" && sessao?.perfil === "admin") {
    voltarParaEquipe();
    return;
  }
  if (sessao && base !== "/sair" && !rota.publico) {
    const conta = usuarioAtual();
    if (!conta || conta.excluido || (conta.acessoEstado && conta.acessoEstado !== "ativa")) {
      toast("Esta conta está restrita ou pausada. Fale com o suporte.", "erro");
      if (contaEquipeDemo && sessao.id === "adm-1") voltarParaEquipe(); else sair();
      return;
    }
  }
  if (!rota.publico) {
    if (!sessao) { navegar("/login"); return; }
    if (rota.perfil && sessao.perfil !== rota.perfil) {
      toast("Acesso restrito ao seu perfil.", "erro");
      navegar(homeDoPerfil(sessao.perfil));
      return;
    }
  }
  if (sessao && usuarioAtual()?.senhaTemporaria && base !== "/nova-senha" && base !== "/sair") {
    navegar("/nova-senha");
    return;
  }

  // Atualiza UI comum
  if (rota.publico || raw === "/sair" || raw === "") {
    document.body.classList.add("rota-publica");
    $("#app").classList.add("app-publico");
    ocultarBarra("#topbar");
    ocultarBarra("#tabbar");
    renderSuporteFlutuante();
  } else {
    document.body.classList.remove("rota-publica");
    $("#app").classList.remove("app-publico");
    mostrarBarra("#topbar");
    mostrarBarra("#tabbar");
    montarMenus();
    renderTopbar();
    const tabs = contaEquipeDemo ? [...atalhosEquipeDemo(), sessao.id === "adm-1" ? ATALHO_VOLTAR_EQUIPE : { icone: ICONES.sair, label: "Sair", hash: "/sair" }] : TABS[sessao.perfil] || [];
    renderTabbar(tabs.map((t) => ({ ...t })), base);
    sincronizarMenuResponsivo();
    renderSuporteFlutuante();
  }

  // Executa a tela
  rota.fn(param);
  mostrarFaixaEquipeDemo();
  $("#app").scrollTop = 0;
  window.scrollTo(0, 0);
}

/* ---------- Atualização automática do PWA ---------- */
let atualizacaoPwaEmCurso = false;
const VERSAO_APP = "86";
async function conferirVersaoPublicada() {
  if (atualizacaoPwaEmCurso || !navigator.onLine) return;
  try {
    const resposta = await fetch(`./index.html?verificar=${Date.now()}`, { cache: "no-store" });
    if (!resposta.ok) return;
    const html = await resposta.text();
    const versao = html.match(/js\/app\.js\?v=(\d+)/)?.[1];
    if (versao && versao !== VERSAO_APP) {
      atualizacaoPwaEmCurso = true;
      const destino = new URL(location.href);
      destino.searchParams.set("v", versao);
      location.replace(destino.href);
    }
  } catch (erro) { /* Sem rede, mantém a versão local. */ }
}
function verificarAtualizacaoPwa() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.getRegistration().then((registro) => {
    if (registro) registro.update();
  }).catch(() => {});
  conferirVersaoPublicada();
}

/* ---------- Registro de service worker (PWA) ---------- */
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (atualizacaoPwaEmCurso) return;
    atualizacaoPwaEmCurso = true;
    window.location.reload();
  });
  window.addEventListener("load", () => {
  navigator.serviceWorker.register("sw.js?v=86", { updateViaCache: "none" }).then((registro) => {
      registro.update();
      conferirVersaoPublicada();
    }).catch(() => {});
  });
  window.addEventListener("pageshow", verificarAtualizacaoPwa);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") verificarAtualizacaoPwa();
  });
  window.addEventListener("focus", verificarAtualizacaoPwa);
}

/* ---------- Inicialização ---------- */
async function iniciar() {
  document.body.classList.add("splash-ativo");
  const inicioSplash = Date.now();
  await DB.detectar();
  if (typeof CLOUD !== "undefined") {
    await Promise.race([CLOUD.init().catch(() => {}), new Promise((resolve) => setTimeout(resolve, 2500))]);
  }
  window.DB_CARREGADO = true;

  // restaura sessão da aba (login via sessionStorage)
  const s = carregarSessao();
  if (s && s.id && s.perfil) {
    const dados = DB.dados();
    const existe =
      (s.perfil === "cliente" && dados.usuarios.clientes.find((x) => x.id === s.id)) ||
      (s.perfil === "profissional" && dados.usuarios.profissionais.find((x) => x.id === s.id)) ||
      (s.perfil === "admin" && dados.admin.find((x) => x.id === s.id));
    if (existe) {
      sessao = s;
      if (s.perfil === "admin") restaurarContaEquipeDemo();
    }
    else limparSessao();
  }

  window.addEventListener("hashchange", rotear);
  aoPrimeiroUso();
  if (!location.hash) navegar(sessao ? homeDoPerfil(sessao.perfil) : "/login");
  else rotear();
  const restante = Math.max(0, 5000 - (Date.now() - inicioSplash));
  setTimeout(() => {
    const splash = $("#splash");
    if (!splash) return;
    splash.classList.add("saindo");
    setTimeout(() => {
      splash.hidden = true;
      document.body.classList.remove("splash-ativo");
    }, 900);
  }, restante);
}

/* Aviso rápido na primeira visita */
function aoPrimeiroUso() {
  try {
    if (localStorage.getItem("aguidhelp:visitado")) return;
    localStorage.setItem("aguidhelp:visitado", "1");
    setTimeout(() => {
      if (!sessao) toast("👋 Bem-vindo ao Aguid@Help! Use os botões de demonstração para explorar os 3 perfis.", "ok");
    }, 600);
  } catch (e) {}
}

document.addEventListener("DOMContentLoaded", iniciar);

/* ---------- Proteção contra zoom por gesto ---------- */
function bloquearZoomPorGesto() {
  const impedir = (evento) => evento.preventDefault();
  ["gesturestart", "gesturechange", "gestureend"].forEach((tipo) => {
    document.addEventListener(tipo, impedir, { passive: false });
  });
  document.addEventListener("touchmove", (evento) => {
    if (evento.touches && evento.touches.length > 1) evento.preventDefault();
  }, { passive: false });
  window.addEventListener("wheel", (evento) => {
    if (evento.ctrlKey) evento.preventDefault();
  }, { passive: false });
}
if (typeof document !== "undefined") bloquearZoomPorGesto();
