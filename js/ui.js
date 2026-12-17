"use strict";

/* ============================================================
   Aguid@Help — Utilitários de interface
   ============================================================ */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

/* ---------- Validações compartilhadas ---------- */
function validarCPF(cpf) {
  const numero = String(cpf ?? "").replace(/\D/g, "");
  if (numero.length !== 11 || /^(\d)\1{10}$/.test(numero)) return false;

  let soma = 0;
  for (let i = 0; i < 9; i++) soma += Number(numero[i]) * (10 - i);
  let digito = (soma * 10) % 11;
  if (digito === 10) digito = 0;
  if (digito !== Number(numero[9])) return false;

  soma = 0;
  for (let i = 0; i < 10; i++) soma += Number(numero[i]) * (11 - i);
  digito = (soma * 10) % 11;
  if (digito === 10) digito = 0;
  return digito === Number(numero[10]);
}

function formatarCPF(cpf) {
  const numero = String(cpf ?? "").replace(/\D/g, "").slice(0, 11);
  return numero
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}

function validarEmail(email) {
  const valor = String(email ?? "").trim();
  if (valor.length > 254 || /\s/.test(valor)) return false;
  const partes = valor.split("@");
  if (partes.length !== 2) return false;
  const [local, dominio] = partes;
  if (!local || local.startsWith(".") || local.endsWith(".") || local.includes("..")) return false;
  return /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) &&
    /^[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i.test(dominio);
}

function formatarTelefone(telefone) {
  const numero = String(telefone ?? "").replace(/\D/g, "").slice(0, 11);
  if (numero.length <= 2) return numero;
  if (numero.length <= 7) return `(${numero.slice(0, 2)}) ${numero.slice(2)}`;
  return `(${numero.slice(0, 2)}) ${numero.length === 11 ? numero.slice(2, 7) : numero.slice(2, 6)}-${numero.length === 11 ? numero.slice(7) : numero.slice(6)}`;
}

function validarTelefoneWhatsApp(telefone) {
  return /^[1-9]{2}9\d{8}$/.test(String(telefone ?? "").replace(/\D/g, ""));
}

function idadeEmAnos(dataNascimento) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dataNascimento ?? ""))) return -1;
  const [ano, mes, dia] = String(dataNascimento).split("-").map(Number);
  const nascimento = new Date(ano, mes - 1, dia);
  if (Number.isNaN(nascimento.getTime()) || nascimento.getFullYear() !== ano || nascimento.getMonth() !== mes - 1 || nascimento.getDate() !== dia) return -1;
  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const aniversarioAindaNaoOcorreu = hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate());
  if (aniversarioAindaNaoOcorreu) idade--;
  return idade;
}

function dataLimiteMaioridade(anos = 18) {
  const hoje = new Date();
  hoje.setFullYear(hoje.getFullYear() - anos);
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
}

function validarMaioridade(dataNascimento, idadeMinima = 18) {
  const idade = idadeEmAnos(dataNascimento);
  return idade >= idadeMinima;
}

function senhaAtendePolitica(senha) {
  const valor = String(senha ?? "");
  return valor.length >= 8 && /[a-z]/.test(valor) && /[A-Z]/.test(valor) && /\d/.test(valor) && /[^A-Za-z0-9]/.test(valor);
}

function gerarCodigoVerificacao() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/* Remove dados pessoais e desassocia o histórico operacional do titular. */
function anonimizarDadosUsuario(dados, usuario, tipo) {
  removerDadosAtendimento(dados, usuario.id);
  const relacionados = (dados.servicos || []).filter((s) =>
    tipo === "Cliente" ? s.idCliente === usuario.id : s.idProfissional === usuario.id
  );
  const nomeAnterior = usuario.nome;
  relacionados.forEach((s) => {
    if (tipo === "Cliente") {
      s.idCliente = null;
      s.nomeCliente = "Cliente anonimizado";
      s.endereco = { apelido: "Endereço removido", rua: "Endereço removido", cidade: "—", cep: "", lat: null, lng: null, principal: false };
    } else {
      s.idProfissional = null;
    }
    s.chat = [];
    s.observacoes = "";
    if (s.avaliacao) {
      s.avaliacao = { nota: s.avaliacao.nota, criterios: s.avaliacao.criterios || {} };
    }
  });

  usuario.nome = "(dados anonimizados)";
  usuario.email = `anonimizado-${usuario.id}@aguidhelp.local`;
  usuario.telefone = "";
  usuario.cpf = "";
  usuario.nascimento = "";
  usuario.senha = uid("anon");
  usuario.emailVerificado = false;
  usuario.telefoneVerificado = false;
  usuario.biografia = "";
  usuario.experiencia = "";
  usuario.foto = null;
  usuario.enderecos = [];
  usuario.formasPagamento = [];
  usuario.assinaturas = [];
  usuario.documentos = [];
  usuario.localizacao = null;
  usuario.areas = [];
  usuario.servicosOferecidos = [];
  usuario.competencias = {};
  usuario.cursos = [];
  usuario.selos = [];
  usuario.excluido = true;
  usuario.servicosAnonimizados = (Number(usuario.servicosAnonimizados) || 0) + relacionados.length;

  if (nomeAnterior && nomeAnterior !== "(dados anonimizados)") {
    dados.logs = (dados.logs || []).map((log) => ({
      ...log,
      msg: String(log.msg || "").replaceAll(nomeAnterior, "usuário anonimizado"),
    }));
  }
  return relacionados.length;
}

function toast(msg, tipo) {
  const box = $("#toasts");
  const el = document.createElement("div");
  el.className = "toast " + (tipo || "");
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

function abrirModal(html) {
  $("#modalBox").innerHTML = html;
  $("#modalBackdrop").hidden = false;
  $("#modalBackdrop").style.display = "grid";
  document.body.style.overflow = "hidden";
}
function fecharModal() {
  $("#modalBackdrop").hidden = true;
  $("#modalBackdrop").style.display = "none";
  $("#modalBox").innerHTML = "";
  document.body.style.overflow = "";
}
$("#modalBackdrop").addEventListener("click", (e) => {
  if (e.target === $("#modalBackdrop")) fecharModal();
});

function confirmar(html, onOk) {
  const box = $("#confirmBox");
  box.innerHTML = html + `
    <div class="modal-acoes">
      <button class="btn btn-contorno btn-sm" id="confNao">Cancelar</button>
      <button class="btn btn-pri btn-sm" id="confSim">Confirmar</button>
    </div>`;
  $("#confirmBackdrop").hidden = false;
  $("#confirmBackdrop").style.display = "grid";
  const fechar = () => { $("#confirmBackdrop").hidden = true; $("#confirmBackdrop").style.display = "none"; box.innerHTML = ""; };
  $("#confNao").onclick = fechar;
  $("#confSim").onclick = () => { fechar(); onOk && onOk(); };
}

function evidenciasServicoHtml(servico, removiveis = false) {
  const itens = servico.evidencias || [];
  if (!itens.length) return '<p class="card-sub">Nenhuma foto anexada.</p>';
  return `<div class="evidencias-lista">${itens.map((item, indice) => {
    if (typeof item === "string") return `<span class="tag">🖼 ${escaparTextoDemo(item)}</span>`;
    const imagem = /^data:image\/(?:jpeg|png|webp);base64,/.test(item.imagem || "") ? item.imagem : "";
    if (!imagem) return "";
    return `<figure class="evidencia-foto"><img src="${imagem}" alt="Foto de evidência do serviço" /><figcaption>${escaparTextoDemo(item.nome || "Foto")}</figcaption>${removiveis ? `<button type="button" class="evidencia-remover" data-remover-evidencia="${indice}" aria-label="Remover foto ${indice + 1}">×</button>` : ""}</figure>`;
  }).join("")}</div>`;
}

function chipStatus(status) {
  const mapa = {
    "oportunidade": ["chip-ambar", "Oportunidade"],
    "aceito": ["chip-pri", "Aceito / agendado"],
    "em_andamento": ["chip-pri", "Em andamento"],
    "concluido": ["chip-verde", "Concluído"],
    "avaliado": ["chip-verde", "Avaliado"],
    "cancelado": ["chip-vermelho", "Cancelado"],
    "aprovado": ["chip-verde", "Aprovado"],
    "em_analise": ["chip-ambar", "Em análise"],
    "correcao_solicitada": ["chip-ambar", "Correção solicitada"],
    "reprovado": ["chip-vermelho", "Reprovado"],
    "pendente": ["chip-ambar", "Pendente"],
    "recusado": ["chip-vermelho", "Recusado"],
    "pago": ["chip-verde", "Pago"],
    "em_confirmacao": ["chip-ambar", "A confirmar"],
  };
  const c = mapa[status] || ["chip-cinza", status];
  return `<span class="chip ${c[0]}">${c[1]}</span>`;
}

function avatar(nome, cls) {
  return `<span class="avatar${cls ? " " + cls : ""}">${inicialNome(nome)}</span>`;
}

function estrelasHtml(nota) {
  const n = Math.round(Number(nota) || 0);
  let s = "";
  for (let i = 1; i <= 5; i++) s += `<span style="color:${i <= n ? "var(--ambar)" : "var(--borda-forte)"}">★</span>`;
  return `<span class="estrelas">${s}</span> <b>${(Number(nota) || 0).toFixed(1).replace(".", ",")}</b>`;
}

function listarEstrelas(nota) {
  let s = "";
  for (let i = 1; i <= 5; i++) s += (i <= Math.round(nota || 0) ? "★" : "☆");
  return s;
}

/* ---------- Navegação (hash) ---------- */
function navegar(hash) {
  location.hash = hash;
}
function hashAtual() {
  return location.hash.replace(/^#/, "") || "/login";
}

/* ---------- Barra de navegação inferior + menu ---------- */
function renderTabbar(itens, ativo) {
  const tab = $("#tabbar");
  tab.hidden = false;
  tab.innerHTML = "";
  for (const it of itens) {
    const b = document.createElement("button");
    b.className = it.hash === ativo ? "ativo" : "";
    b.setAttribute("aria-label", it.label);
    b.innerHTML = `<span class="tab-icone">${it.icone}</span><span>${it.label}</span>`;
    b.onclick = () => navegar(it.hash);
    tab.appendChild(b);
  }
}

function renderDrawer(itens, extraHtml) {
  const d = $("#drawer");
  const atual = hashAtual();
  const base = atual.split("/").slice(0, 3).join("/");
  const fixo = menuLateralFixo();
  d.innerHTML = (extraHtml || "") + itens.map((it) =>
    `<button class="menu-item ${it.hash === atual || it.hash === base ? "ativo" : ""}" data-goto="${it.hash}" ${it.hash === atual || it.hash === base ? "aria-current=page" : ""}>${it.icone} <span>${it.label}</span></button>`).join("");
  d.querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => { if (!menuTelaLarga()) fecharDrawer(); navegar(b.dataset.goto); });
  $("#overlay").hidden = fixo;
  $("#overlay").style.display = fixo ? "none" : "block";
  $("#btnMenu").hidden = false;
  $("#btnMenu").innerHTML = "×";
  $("#btnMenu").setAttribute("aria-label", "Fechar menu");
  d.hidden = false;
  d.style.display = "block";
}
function menuTelaLarga() {
  return typeof sessao !== "undefined" && !!sessao && window.innerWidth > window.innerHeight && window.innerWidth >= 760;
}
function menuLateralFixo() {
  if (!menuTelaLarga()) return false;
  return localStorage.getItem("aguidhelp:menu-paisagem") !== "fechado";
}
function sincronizarMenuResponsivo() {
  if (typeof sessao === "undefined" || !sessao) return;
  const fixo = menuLateralFixo();
  document.body.classList.toggle("menu-fixo", fixo);
  if (fixo) renderDrawer(MENU_ITENS_SESSAO, DRAWER_EXTRA);
  else fecharDrawer();
}
let inicioGestoDrawer = null;

function fecharDrawer() {
  inicioGestoDrawer = null;
  document.body.classList.remove("menu-fixo");
  $("#overlay").hidden = true;
  $("#overlay").style.display = "none";
  $("#drawer").hidden = true;
  $("#drawer").style.display = "none";
  if (typeof sessao !== "undefined" && sessao) {
    $("#btnMenu").hidden = false;
    $("#btnMenu").innerHTML = "☰";
    $("#btnMenu").setAttribute("aria-label", "Abrir menu");
  }
}

function recolherDrawer() {
  if (menuTelaLarga()) localStorage.setItem("aguidhelp:menu-paisagem", "fechado");
  fecharDrawer();
}

const painelMenu = $("#drawer");
painelMenu.addEventListener("touchstart", (evento) => {
  if (painelMenu.hidden || evento.touches.length !== 1) {
    inicioGestoDrawer = null;
    return;
  }
  const toque = evento.touches[0];
  inicioGestoDrawer = { id: toque.identifier, x: toque.clientX, y: toque.clientY };
}, { passive: true });

painelMenu.addEventListener("touchcancel", () => { inicioGestoDrawer = null; }, { passive: true });
painelMenu.addEventListener("touchend", (evento) => {
  const inicio = inicioGestoDrawer;
  inicioGestoDrawer = null;
  if (!inicio || painelMenu.hidden || evento.touches.length) return;
  const fim = Array.from(evento.changedTouches).find((toque) => toque.identifier === inicio.id);
  if (!fim) return;

  const distanciaEsquerda = inicio.x - fim.clientX;
  const distanciaVertical = Math.abs(inicio.y - fim.clientY);
  if (distanciaEsquerda < 48 || distanciaEsquerda < distanciaVertical * 1.4) return;
  if (evento.cancelable) evento.preventDefault();
  recolherDrawer();
}, { passive: false });

$("#overlay").addEventListener("click", fecharDrawer);
$("#btnMenu").addEventListener("click", () => {
  if (!$("#drawer").hidden) {
    recolherDrawer();
  } else {
    if (menuTelaLarga()) localStorage.setItem("aguidhelp:menu-paisagem", "aberto");
    sincronizarMenuResponsivo();
    if (!menuTelaLarga()) renderDrawer(MENU_ITENS_SESSAO, DRAWER_EXTRA);
  }
});
window.addEventListener("resize", () => sincronizarMenuResponsivo());
window.addEventListener("orientationchange", () => setTimeout(sincronizarMenuResponsivo, 120));

/* ---------- Cartão de serviço (reuso) ---------- */
function cardServico(s) {
  const temProf = s.idProfissional;
  const ehProfissional = typeof usuarioAtual === "function" && usuarioAtual()?.perfil === "profissional";
  const valorExibido = ehProfissional ? liquidoDe(s) : brutoDe(s);
  return `
  <div class="item" data-servico="${s.id}">
    <span class="item-icone">🧼</span>
    <div class="item-corpo">
      <div class="item-titulo">${s.tipo} — ${fmtDataCurta(s.data)} às ${formatarHorario(s.hora)}</div>
      <div class="item-sub">${formatarEndereco(s.endereco)}${temProf ? " · " + nomeProfissional(temProf) : ""}</div>
      <div style="margin-top:5px">${chipStatus(s.status)}</div>
    </div>
    <div class="item-valor montante">${fmtBrl(valorExibido)}</div>
  </div>`;
}
function nomeProfissional(id) {
  const p = DB.dados().usuarios.profissionais.find((x) => x.id === id);
  return p ? p.nome : "";
}
function nomeCliente(id) {
  const c = DB.dados().usuarios.clientes.find((x) => x.id === id);
  return c ? c.nome : "";
}

/* ---------- Helpers de fluxo financeiro ---------- */
function taxaComissao() { return Number(DB.dados().config.comissaoPct) || 0.15; }
function arredondarParaCinco(valor) { return Math.max(0, Math.ceil((Number(valor) || 0) / 5) * 5); }
function valorClienteParaProfissional(valorProfissional) {
  const taxa = Math.min(0.5, Math.max(0, taxaComissao()));
  return Math.ceil(arredondarParaCinco(valorProfissional) / (1 - taxa));
}
function brutoDe(s) { return Number(s.valor) || 0; }
function liquidoDe(s) {
  const taxa = Math.min(0.5, Math.max(0, taxaComissao()));
  return Math.floor(((brutoDe(s) * (1 - taxa)) + 1e-9) / 5) * 5;
}
function comissaoDe(s) { return Math.max(0, brutoDe(s) - liquidoDe(s)); }
