"use strict";

/* ============================================================
   Aguid@Help — Telas comuns: login, cadastro, menu, LGPD
   ============================================================ */

let sessao = null;
let deferredInstallPrompt = null;

/* ---------- Instalação do PWA ---------- */
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

async function promptInstalar() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    try { await deferredInstallPrompt.userChoice; } catch (err) {}
    deferredInstallPrompt = null;
    return;
  }
  abrirModal(`
    <h3>📲 Instalar o Aguid@Help</h3>
    <p class="card-sub" style="margin-bottom:12px">Para a instalação o navegador precisa estar em uma conexão <b>HTTPS</b>.</p>
    <ol style="padding-left:18px;font-size:.88rem;line-height:1.8">
      <li><b>No celular:</b> rode o <b>tunel-celular.cmd</b> no notebook e abra no celular o link <b>https://...trycloudflare.com</b> que aparecer — depois toque em <b>Instalar</b> (ou ⋮ → <b>Adicionar à tela inicial</b>).</li>
      <li><b>No notebook (Chrome/Edge):</b> clique no ícone de instalar (⬇) na barra de endereço de <code>http://localhost:8933</code>.</li>
      <li>Ou use o menu ⋮ do navegador <b>→ Adicionar à tela inicial</b>.</li>
    </ol>
    <div class="modal-acoes"><button class="btn btn-pri btn-sm" id="instFecha">Entendi</button></div>`);
  $("#instFecha").onclick = fecharModal;
}

function barraPublica() {
  return `<header class="public-brandbar">
    <img src="icons/icon-192.png" alt="" class="brand-logo" />
    <div class="public-brand-text"><h1>Aguid<span>@Help</span></h1><p>Limpeza profissional</p></div>
  </header>`;
}

const ICONES = {
  home: "🏠", agenda: "📅", agendar: "➕", mural: "🗂️", servico: "🧽",
  financeiro: "💰", educacao: "🎓", perfil: "👤", enderecos: "🗺️",
  pagamentos: "💳", mensagens: "💬", admin: "🛡️", moderacao: "🔎",
  monitor: "🛰️", config: "⚙️", repasses: "🔄", suporte: '<span class="icone-suporte"><img src="icons/suporte-operador.png" alt="" /></span>', usuarios: "🪪", equipe: "👥", sair: "🚪",
};

/* ---------- Login ---------- */
function viewLogin() {
  const app = $("#app");
  const dados = DB.dados();
  const senhaDemo = (id, perfil, inicial) => {
    const lista = perfil === "cliente" ? dados.usuarios.clientes : perfil === "profissional" ? dados.usuarios.profissionais : dados.admin;
    return lista.find((u) => u.id === id)?.senha === inicial ? `senha inicial ${inicial}` : "senha alterada";
  };
  sessao = null;
  encerrarDemoAdministrativa();
  limparSessao();
  app.innerHTML = `
    ${barraPublica()}
    <div class="login-wrap centro">
      <div class="card" style="text-align:left">
        <h3 id="loginTitulo" class="public-titulo">Login</h3>
        <p class="card-sub public-instrucao">Faça login na sua conta ou cadastre uma para começar.</p>
        <div class="field">
          <label for="lEmail">E-mail</label>
          <input id="lEmail" type="email" placeholder="voce@email.com" autocomplete="username" />
        </div>
        <div class="field">
          <label for="lSenha">Senha</label>
          <input id="lSenha" type="password" placeholder="••••" autocomplete="current-password" />
        </div>
        <button class="btn btn-pri btn-lg" id="btnLogin">Entrar</button>
        <p style="text-align:center;font-size:.8rem;margin-top:10px"><a href="#/recuperar" style="color:var(--pri);font-weight:700">Esqueci minha senha</a></p>
        <p style="text-align:center;font-size:0.8rem;margin-top:10px">
          Não tem conta? <a href="#/cadastro" style="color:var(--pri);font-weight:700">Criar cadastro</a>
        </p>
        <p style="text-align:center;font-size:0.8rem;margin-top:6px"><a href="#/ajuda-acesso" style="color:var(--pri);font-weight:700">Preciso de ajuda para acessar</a></p>
      </div>

      <div class="card" style="text-align:left">
        <p class="card-sub" style="margin-bottom:10px"><b>Acesso rápido de demonstração</b> (banca)</p>
        <button class="demo-btn" data-demo="ana"><b>🧑‍💼 Ana Souza — Cliente</b><span>ana@demo.com · ${senhaDemo("cli-ana", "cliente", "1234")}</span></button>
        <button class="demo-btn" data-demo="carlos"><b>🧑‍🔧 Carlos Lima — Profissional aprovado</b><span>carlos@demo.com · ${senhaDemo("prof-carlos", "profissional", "1234")}</span></button>
        <button class="demo-btn" data-demo="maria"><b>🧑‍🔧 Maria Jesus — Profissional em análise</b><span>maria@demo.com · ${senhaDemo("prof-maria", "profissional", "1234")}</span></button>
        <button class="demo-btn" data-demo="admin"><b>🛡️ Marcos Oliveira — Administrador</b><span>admin@aguidhelp.com · ${senhaDemo("adm-1", "admin", "admin123")}</span></button>
      </div>

      <p style="font-size:0.72rem;color:var(--texto-fraco);margin-top:14px">
        Projeto Integrador · Análise e Desenvolvimento de Sistemas · MVP de demonstração
      </p>

      <button class="btn btn-contorno btn-lg" id="btnInstalar" style="margin-top:10px">📲 Instalar o aplicativo</button>

      <footer class="login-rodape">
        <p class="login-social-titulo">Acompanhe nossas redes sociais</p>
        <div class="login-sociais" aria-label="Redes sociais do Aguid@Help">
          <span class="social-icone social-whatsapp" title="WhatsApp" aria-label="WhatsApp"><img src="https://cdn.simpleicons.org/whatsapp/ffffff" alt="" /></span>
          <span class="social-icone social-instagram" title="Instagram" aria-label="Instagram"><img src="https://cdn.simpleicons.org/instagram/ffffff" alt="" /></span>
          <span class="social-icone social-facebook" title="Facebook" aria-label="Facebook"><img src="https://cdn.simpleicons.org/facebook/ffffff" alt="" /></span>
          <span class="social-icone social-threads" title="Threads" aria-label="Threads"><img src="https://cdn.simpleicons.org/threads/ffffff" alt="" /></span>
          <span class="social-icone social-tiktok" title="TikTok" aria-label="TikTok"><img src="https://cdn.simpleicons.org/tiktok/ffffff" alt="" /></span>
          <span class="social-icone social-youtube" title="YouTube" aria-label="YouTube"><img src="https://cdn.simpleicons.org/youtube/ffffff" alt="" /></span>
          <span class="social-icone social-email" title="E-mail" aria-label="E-mail"><svg class="email-svg" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m4 7 8 6 8-6"></path></svg></span>
        </div>
        <p class="login-copyright">© 2026 Aguid@Help · Todos os direitos reservados.</p>
      </footer>
    </div>`;

  $("#btnLogin").onclick = () => autenticar($("#lEmail").value.trim(), $("#lSenha").value);
  $("#btnInstalar").onclick = () => promptInstalar();
  $$(".demo-btn").forEach((b) => b.onclick = () => {
    const mapa = {
      ana: ["cli-ana", "cliente"], carlos: ["prof-carlos", "profissional"],
      maria: ["prof-maria", "profissional"], admin: ["adm-1", "admin"],
    };
    const [id, perfil] = mapa[b.dataset.demo];
    entrar(id, perfil, true);
  });
}

function autenticar(email, senha) {
  if (!email || !senha) { toast("Informe e-mail e senha.", "erro"); return; }
  const dados = DB.dados();
  const bases = [
    [dados.usuarios.clientes, "cliente"],
    [dados.usuarios.profissionais, "profissional"],
    [dados.admin, "admin"],
  ];
  for (const [base, perfil] of bases) {
    const u = base.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.senha === senha && !x.senhaTemporariaUsada);
    if (u) { entrar(u.id, perfil); return; }
  }
  toast("E-mail ou senha inválidos.", "erro");
}

function entrar(id, perfil, acessoDemo = false) {
  const dados = DB.dados();
  let u = null;
  if (perfil === "cliente") u = dados.usuarios.clientes.find((x) => x.id === id);
  else if (perfil === "profissional") u = dados.usuarios.profissionais.find((x) => x.id === id);
  else u = dados.admin.find((x) => x.id === id);
  if (!u) { toast("Usuário não encontrado.", "erro"); return; }
  if (u.excluido || (u.acessoEstado && u.acessoEstado !== "ativa")) { toast("Esta conta está restrita ou pausada. Fale com o suporte.", "erro"); return; }
  if (u.senhaTemporaria && (u.senhaTemporariaUsada || acessoDemo)) { toast("Conclua a redefinição com a senha provisória recebida pelo Suporte.", "erro"); return; }
  if (u.senhaTemporaria) { u.senhaTemporariaUsada = true; DB.salvar(); }
  sessao = { id: u.id, perfil };
  if (perfil === "admin" && u.area) contaEquipeDemo = u;
  salvarSessao();
  toast(`Bem-vindo(a), ${u.nome.split(" ")[0]}!`, "ok");
  navegar(u.senhaTemporaria ? "/nova-senha" : homeDoPerfil(perfil));
}

function sair() {
  sessao = null;
  encerrarDemoAdministrativa();
  limparSessao();
  navegar("/login");
}

function homeDoPerfil(p) {
  if (p === "admin" && contaEquipeDemo) return AREAS_EQUIPE[contaEquipeDemo.area].atalhos[0].hash;
  return p === "cliente" ? "/cliente/home" : p === "profissional" ? "/profissional/home" : "/admin/dashboard";
}

function usuarioAtual() {
  if (!sessao) return null;
  if (sessao.perfil === "admin" && contaEquipeDemo) return contaEquipeDemo;
  const dados = DB.dados();
  if (sessao.perfil === "cliente") return dados.usuarios.clientes.find((x) => x.id === sessao.id) || null;
  if (sessao.perfil === "profissional") return dados.usuarios.profissionais.find((x) => x.id === sessao.id) || null;
  return dados.admin.find((x) => x.id === sessao.id) || null;
}

/* sessão sobrevive ao F5 (só nesta aba) */
const CHAVE_SESSAO = "aguidhelp:sessao";
function salvarSessao() { try { sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(sessao)); } catch (e) {} }
function carregarSessao() { try { return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO)); } catch (e) { return null; } }
function limparSessao() { try { sessionStorage.removeItem(CHAVE_SESSAO); } catch (e) {} }

/* ---------- Cadastro ---------- */
function viewCadastro() {
  const app = $("#app");
  sessao = null;
  encerrarDemoAdministrativa();
  limparSessao();
  app.innerHTML = `
    ${barraPublica()}
    <div class="login-wrap">
      <button class="btn btn-ghost btn-back-login" onclick="navegar('/login')"><svg class="icone-seta-voltar" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7" /></svg><span>Login</span></button>
      <div class="card">
        <h3 class="public-titulo">Cadastro</h3>
        <p class="card-sub" style="margin:8px 0 14px">Campos com <span class="obrigatorio">*</span> são obrigatórios. Informações complementares podem ser preenchidas depois no perfil.</p>
        <div class="login-papel" style="margin:12px 0 14px">
          <button class="papel-btn ativo" data-cp="cliente"><span class="em">🧑‍💼</span>Cliente</button>
          <button class="papel-btn" data-cp="profissional"><span class="em">🧑‍🔧</span>Profissional</button>
        </div>
        <div class="field"><label for="cNome">Nome completo <span class="obrigatorio">*</span></label><input id="cNome" required placeholder="Seu nome completo" /></div>
        <div class="grid-2">
          <div class="field"><label for="cEmail">E-mail <span class="obrigatorio">*</span></label><input id="cEmail" type="email" required autocomplete="email" placeholder="voce@email.com" /></div>
          <div class="field"><label for="cSenha">Senha <span class="obrigatorio">*</span></label><input id="cSenha" type="password" required autocomplete="new-password" aria-describedby="cSenhaAjuda" placeholder="Crie uma senha forte" /><small id="cSenhaAjuda" class="card-sub">Mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo.</small></div>
        </div>
        <div class="grid-2">
          <div class="field"><label for="cTel">Telefone (WhatsApp) <span class="obrigatorio">*</span></label><input id="cTel" inputmode="tel" maxlength="15" autocomplete="tel" required placeholder="(11) 99999-9999" /></div>
          <div class="field"><label for="cCpf">CPF <span class="obrigatorio">*</span></label><input id="cCpf" inputmode="numeric" maxlength="14" autocomplete="off" required placeholder="000.000.000-00" aria-describedby="cCpfAviso" /><small id="cCpfAviso" hidden style="display:block;color:var(--vermelho);font-size:.72rem;margin-top:4px">CPF inválido. Confira os dígitos informados.</small></div>
        </div>
        <div class="field"><label for="cNasc">Data de nascimento <span class="obrigatorio">*</span></label><input id="cNasc" type="date" max="${dataLimiteMaioridade()}" required /><small class="card-sub">Para este marketplace, o cadastro exige idade mínima de 18 anos.</small></div>
        <h3 style="margin:18px 0 8px">Perguntas para recuperar a senha</h3>
        <p class="card-sub" style="margin-bottom:12px">Escolha uma palavra e uma frase que você consiga lembrar.</p>
        ${camposRecuperacao("cR")}
        <div id="areaProf" hidden>
          <div class="field"><label>Área de atuação <span class="obrigatorio">*</span> <small>(selecione uma ou mais)</small></label>
            <div class="cadastro-multiselect" role="group" aria-label="Áreas de atuação">
              ${["Residencial", "Comercial", "Pós-obra"].map((area) => `<label class="cadastro-opcao"><input type="checkbox" data-cadastro-area="${area}" /><span>${area}</span></label>`).join("")}
            </div>
          </div>
          <div class="field"><label>Serviços oferecidos <span class="obrigatorio">*</span> <small>(selecione um ou vários)</small></label>
            <div class="cadastro-multiselect" role="group" aria-label="Serviços oferecidos">
              ${["Faxina simples", "Faxina pesada", "Limpeza pós-obra", "Passadoria", "Limpeza de escritórios"].map((servico) => `<label class="cadastro-opcao"><input type="checkbox" data-cadastro-servico="${servico}" /><span>${servico}</span></label>`).join("")}
            </div>
          </div>
        </div>
        <button class="btn btn-pri btn-lg" id="btnCadastrar">Criar conta</button>
        <p class="card-sub" style="margin-top:10px;text-align:center">
          Profissionais passam por verificação de documentos e análise da plataforma.
        </p>
      </div>
    </div>`;

  let tp = "cliente";
  $$(".papel-btn").forEach((b) => b.onclick = () => {
    $$(".papel-btn").forEach((x) => x.classList.remove("ativo"));
    b.classList.add("ativo");
    tp = b.dataset.cp;
    $("#areaProf").hidden = tp !== "profissional";
  });

  const cpfInput = $("#cCpf");
  const atualizarEstadoCPF = () => {
    cpfInput.value = formatarCPF(cpfInput.value);
    const digitos = cpfInput.value.replace(/\D/g, "");
    const invalido = digitos.length === 11 && !validarCPF(cpfInput.value);
    cpfInput.setAttribute("aria-invalid", invalido ? "true" : "false");
    $("#cCpfAviso").hidden = !invalido;
  };
  cpfInput.addEventListener("input", atualizarEstadoCPF);
  cpfInput.addEventListener("blur", atualizarEstadoCPF);

  const telefoneInput = $("#cTel");
  telefoneInput.addEventListener("input", () => { telefoneInput.value = formatarTelefone(telefoneInput.value); });

  $("#btnCadastrar").onclick = () => {
    const nome = $("#cNome").value.trim();
    const email = $("#cEmail").value.trim().toLowerCase();
    const senha = $("#cSenha").value;
    const tel = formatarTelefone($("#cTel").value.trim());
    const cpf = formatarCPF($("#cCpf").value.trim());
    const nasc = $("#cNasc").value;
    const escolhaRecuperacao = $("#cREscolha").value;
    const fraseRecuperacao = $("#cRResposta").value;
    const areas = $$('[data-cadastro-area]:checked').map((campo) => campo.dataset.cadastroArea);
    const servicosOferecidos = $$('[data-cadastro-servico]:checked').map((campo) => campo.dataset.cadastroServico);
    if (!nome || !email || !senha || !tel || !cpf || !nasc) { toast("Preencha todos os campos.", "erro"); return; }
    if (!validarEmail(email)) { toast("Informe um e-mail válido.", "erro"); $("#cEmail").focus(); return; }
    if (!senhaAtendePolitica(senha)) { toast("A senha não atende ao padrão de segurança.", "erro"); $("#cSenha").focus(); return; }
    if (!validarTelefoneWhatsApp(tel)) { toast("Informe um número de WhatsApp celular válido com DDD.", "erro"); $("#cTel").focus(); return; }
    if (!validarCPF(cpf)) { toast("Informe um CPF válido.", "erro"); $("#cCpf").focus(); return; }
    if (!validarMaioridade(nasc, 18)) { toast("O cadastro exige idade mínima de 18 anos.", "erro"); $("#cNasc").focus(); return; }
    if (!OPCOES_RECUPERACAO.includes(escolhaRecuperacao) || normalizarResposta(fraseRecuperacao).length < 8) { toast("Cadastre as duas respostas de recuperação.", "erro"); return; }
    if (tp === "profissional" && !areas.length) { toast("Selecione pelo menos uma área de atuação.", "erro"); return; }
    if (tp === "profissional" && !servicosOferecidos.length) { toast("Selecione pelo menos um serviço.", "erro"); return; }

    const dados = DB.dados();
    const existe = [...dados.usuarios.clientes, ...dados.usuarios.profissionais].some((x) => x.email.toLowerCase() === email.toLowerCase());
    if (existe) { toast("Este e-mail já está cadastrado.", "erro"); return; }

    const telefoneExistente = [...dados.usuarios.clientes, ...dados.usuarios.profissionais].some((x) => String(x.telefone || "").replace(/\D/g, "") === tel.replace(/\D/g, ""));
    if (telefoneExistente) { toast("Este telefone já está cadastrado.", "erro"); return; }

    const cpfExistente = [...dados.usuarios.clientes, ...dados.usuarios.profissionais].some((x) => String(x.cpf || "").replace(/\D/g, "") === cpf.replace(/\D/g, ""));
    if (cpfExistente) { toast("Este CPF já está cadastrado.", "erro"); return; }

    confirmarContatosCadastro(email, tel, async () => {
      let novoUsuario;
      if (tp === "profissional") {
        novoUsuario = {
          id: uid("prof"), nome, email, senha, perfil: "profissional",
          telefone: tel, cpf, nascimento: nasc, emailVerificado: true, telefoneVerificado: true, status: "pendente",
          areas, servicosOferecidos,
          experiencia: "", foto: null, perfilCompleto: 40,
          competencias: {}, documentos: [], avaliacaoMedia: 0, avaliacoesN: 0, servicosConcluidos: 0,
          saldoDisponivel: 0, saldoPendente: 0, extrato: [], selos: [],
          localizacao: { lat: -23.5505, lng: -46.6333, cidade: "São Paulo - SP" },
          cursos: [], biografia: "",
        };
        dados.usuarios.profissionais.push(novoUsuario);
      } else {
        novoUsuario = {
          id: uid("cli"), nome, email, senha, perfil: "cliente",
          telefone: tel, cpf, nascimento: nasc, emailVerificado: true, telefoneVerificado: true, status: "pendente",
          enderecos: [], formasPagamento: [], assinaturas: [],
        };
        dados.usuarios.clientes.push(novoUsuario);
        // Cliente novo já ganha o endereço principal padrão do demo para facilitar agendamentos
      }
      await registrarPerguntas(novoUsuario, escolhaRecuperacao, fraseRecuperacao);
      DB.salvar();
      toast("Cadastro criado com sucesso! Faça login.", "ok");
      navegar("/login");
    });
  };
}

function confirmarContatosCadastro(email, telefone, aoConfirmar) {
  const codigoEmail = gerarCodigoVerificacao();
  const codigoWhatsApp = gerarCodigoVerificacao();
  abrirModal(`
    <h3>🔐 Confirmar contatos</h3>
    <p class="card-sub">Para concluir o cadastro, confirme o e-mail e o WhatsApp informados.</p>
    <div class="aviso aviso-info" style="margin:12px 0">MVP demonstrativo: os códigos abaixo simulam o envio. Na operação real, eles serão enviados por provedor de e-mail e WhatsApp.</div>
    <div class="card-sub" style="margin-bottom:10px"><b>E-mail:</b> ${email}<br /><b>Código de demonstração:</b> ${codigoEmail}</div>
    <div class="field"><label for="vEmail">Código recebido por e-mail</label><input id="vEmail" inputmode="numeric" maxlength="6" autocomplete="one-time-code" /></div>
    <div class="card-sub" style="margin:10px 0"><b>WhatsApp:</b> ${telefone}<br /><b>Código de demonstração:</b> ${codigoWhatsApp}</div>
    <div class="field"><label for="vWhatsApp">Código recebido por WhatsApp</label><input id="vWhatsApp" inputmode="numeric" maxlength="6" autocomplete="one-time-code" /></div>
    <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="vCancela">Cancelar</button><button class="btn btn-pri btn-sm" id="vConfirma">Confirmar contatos</button></div>`);
  $("#vCancela").onclick = fecharModal;
  $("#vConfirma").onclick = () => {
    if ($("#vEmail").value.trim() !== codigoEmail || $("#vWhatsApp").value.trim() !== codigoWhatsApp) {
      toast("Um ou mais códigos estão incorretos.", "erro");
      return;
    }
    fecharModal();
    aoConfirmar();
  };
}

/* ---------- Menu (drawer) e topbar substituem por perfil ---------- */
let MENU_ITENS_SESSAO = [];
let DRAWER_EXTRA = "";

function montarMenus() {
  if (!sessao) return;
  const u = usuarioAtual();
  const ini = inicialNome(u ? u.nome : "");
  const perfilNome = contaEquipeDemo ? AREAS_EQUIPE[contaEquipeDemo.area].nome :
    { cliente: "Cliente", profissional: "Profissional", admin: "Administrador" }[sessao.perfil] || "Usuário";
  DRAWER_EXTRA = `
    <div class="drawer-identidade">
      <span class="avatar">${ini}</span>
      <div><div class="drawer-perfil">${perfilNome}</div><b>${u ? u.nome : ""}</b></div>
    </div>`;

  if (sessao.perfil === "cliente") {
    MENU_ITENS_SESSAO = [
      { icone: ICONES.perfil, label: "Meu perfil", hash: "/cliente/conta" },
      { icone: ICONES.agenda, label: "Agendamentos", hash: "/cliente/agendar" },
      { icone: ICONES.servico, label: "Meus serviços", hash: "/cliente/pedidos" },
      { icone: ICONES.financeiro, label: "Financeiro", hash: "/cliente/pagamentos" },
      { icone: ICONES.enderecos, label: "Endereços", hash: "/cliente/enderecos" },
      { icone: ICONES.suporte, label: "Suporte", hash: "/cliente/suporte" },
      { icone: ICONES.config, label: "Configurações", hash: "/cliente/config" },
      { icone: ICONES.sair, label: "Sair", hash: "/sair" },
    ];
  } else if (sessao.perfil === "profissional") {
    MENU_ITENS_SESSAO = [
      { icone: ICONES.perfil, label: "Meu perfil", hash: "/profissional/perfil" },
      { icone: ICONES.mural, label: "Oportunidades", hash: "/profissional/mural" },
      { icone: ICONES.agenda, label: "Agendamentos", hash: "/profissional/servicos" },
      { icone: ICONES.financeiro, label: "Financeiro", hash: "/profissional/financeiro" },
      { icone: ICONES.educacao, label: "Educação", hash: "/profissional/educacao" },
      { icone: ICONES.suporte, label: "Suporte", hash: "/profissional/suporte" },
      { icone: ICONES.config, label: "Configurações", hash: "/profissional/config" },
      { icone: ICONES.sair, label: "Sair", hash: "/sair" },
    ];
  } else if (contaEquipeDemo) {
    MENU_ITENS_SESSAO = [...atalhosEquipeDemo(), sessao.id === "adm-1" ? ATALHO_VOLTAR_EQUIPE : { icone: ICONES.sair, label: "Sair", hash: "/sair" }];
  } else {
    MENU_ITENS_SESSAO = [
      { icone: ICONES.admin, label: "Dashboard", hash: "/admin/dashboard" },
      ATALHO_EQUIPE,
      ATALHO_CHAMADOS,
      ATALHO_SUPORTE,
      ATALHO_COMUNICACAO,
      { icone: ICONES.usuarios, label: "Usuários", hash: "/admin/usuarios" },
      { icone: ICONES.moderacao, label: "Aprovações", hash: "/admin/moderacao" },
      { icone: ICONES.monitor, label: "Monitoramento", hash: "/admin/monitoramento" },
      { icone: ICONES.repasses, label: "Financeiro e repasses", hash: "/admin/repasses" },
      { icone: ICONES.config, label: "Configurações", hash: "/admin/config" },
      { icone: ICONES.sair, label: "Sair", hash: "/sair" },
    ];
  }
}

/* ---------- Topbar comum por perfil ---------- */
function renderTopbar() {
  const top = $("#topbar");
  top.hidden = false;
  const u = usuarioAtual();
  const subtitulos = {
    cliente: "Agende sua limpeza",
    profissional: "Seus serviços e ganhos",
    admin: "Operação da plataforma",
  };
  const titulo = tituloTelaAtual();
  const sub = subtitulos[sessao.perfil] || "";
  $("#topbarSub").textContent = sub || "Limpeza profissional";
  const btnMenu = $("#btnMenu");
  btnMenu.hidden = false;
  btnMenu.innerHTML = "☰";
  btnMenu.setAttribute("aria-label", "Abrir menu");
  const right = $("#topbarRight");
  right.innerHTML = `
    <span class="tag topbar-titulo">${titulo}</span>`;
}

function tituloTelaAtual() {
  const atual = hashAtual();
  const titulos = {
    "/cliente/home": "Início", "/cliente/agendar": "Agendamentos", "/cliente/pedidos": "Meus serviços",
    "/cliente/enderecos": "Endereços", "/cliente/pagamentos": "Financeiro", "/cliente/mensagens": "Mensagens",
    "/cliente/conta": "Perfil", "/cliente/config": "Configurações", "/cliente/servico": "Serviço",
    "/profissional/home": "Início", "/profissional/perfil": "Perfil", "/profissional/documentos": "Perfil",
    "/profissional/mural": "Oportunidades", "/profissional/servicos": "Agendamentos", "/profissional/financeiro": "Financeiro",
    "/profissional/educacao": "Educação", "/profissional/mensagens": "Mensagens", "/profissional/conta": "Configurações", "/profissional/config": "Configurações",
    "/profissional/servico": "Serviço", "/admin/dashboard": "Início", "/admin/usuarios": "Usuários",
    "/admin/moderacao": "Aprovações", "/admin/monitoramento": "Monitoramento", "/admin/servico": "Serviço", "/admin/comunicacao": "Equipe", "/admin/repasses": "Repasses",
    "/admin/config": "Configurações", "/admin/equipe": "Equipe", "/admin/chamados": "Chamados",
    "/admin/encaminhamentos": "Chamados", "/admin/suporte": "Suporte",
  };
  const partes = atual.split("/").filter(Boolean);
  const base = partes.length >= 3 ? `/${partes[0]}/${partes[1]}` : atual;
  return titulos[atual] || titulos[base] || "Aguid@Help";
}

function renderTopbarPublico() {
  const top = $("#topbar");
  top.hidden = false;
  $("#topbarSub").textContent = "Limpeza profissional";
  const btnMenu = $("#btnMenu");
  btnMenu.hidden = true;
  $("#topbarRight").innerHTML = `<span class="tag">Aguid@Help</span>`;
}

/* ---------- LGPD / Conta (Cliente e Profissional usam esta tela) ---------- */
function viewContaLGPD(perfilBase) {
  const app = $("#app");
  const u = usuarioAtual();
  app.innerHTML = `
    <h2>👤 Meu perfil</h2>
    <p class="card-sub" style="margin-bottom:14px">Atualize seus dados e consulte sua privacidade.</p>

    ${perfilBase === "cliente" ? `<form class="card" id="formPerfilCliente">
      <h3 style="margin-bottom:12px">Dados da conta</h3>
      <div class="field"><label for="clienteNome">Nome completo</label><input id="clienteNome" required value="${escaparTextoDemo(u.nome)}" /></div>
      <div class="field"><label for="clienteEmail">E-mail</label><input id="clienteEmail" type="email" required value="${escaparTextoDemo(u.email)}" /></div>
      <div class="field"><label for="clienteTelefone">Telefone (WhatsApp)</label><input id="clienteTelefone" inputmode="tel" required value="${escaparTextoDemo(u.telefone || "")}" /></div>
      <div class="linha"><span>CPF</span><b>${escaparTextoDemo(u.cpf || "—")}</b></div>
      <div class="linha"><span>Perfil</span><b>Cliente</b></div>
      <div class="flex" style="flex-wrap:wrap;gap:8px;margin-top:14px"><button class="btn btn-pri btn-sm" type="submit">Salvar alterações</button><a class="btn btn-contorno btn-sm" href="#/cliente/enderecos">🗺️ Meus endereços</a></div>
    </form>` : `<div class="card">
      <h3 style="margin-bottom:12px">Dados da conta</h3>
      <div class="linha"><span>Nome</span><b>${u.nome}</b></div>
      <div class="linha"><span>E-mail</span><b>${u.email}</b></div>
      <div class="linha"><span>Telefone</span><b>${u.telefone || "—"}</b></div>
      <div class="linha"><span>CPF</span><b>${u.cpf || "—"}</b></div>
      <div class="linha"><span>Perfil</span><b>${perfilBase === "cliente" ? "Cliente" : "Profissional"}</b></div>
    </div>`}

    <div class="card">
      <h3 style="margin-bottom:12px">🛡️ Privacidade e LGPD</h3>
      <p class="card-sub" style="margin-bottom:12px">
        Você tem direito ao controle dos seus dados pessoais, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).
      </p>
      <button class="btn btn-contorno btn-sm" id="bExportar">⬇️ Exportar meus dados (JSON)</button>
      <p class="card-sub" style="margin-top:8px">Baixe uma cópia de tudo o que a plataforma possui sobre você.</p>
    </div>

    <div class="card" style="border-color:#fecaca">
      <h3 style="margin-bottom:12px;color:var(--vermelho)">⚠️ Zona de exclusão</h3>
      <p class="card-sub" style="margin-bottom:12px">A exclusão apaga os dados pessoais e preserva somente o histórico operacional anonimizado.</p>
      <button class="btn btn-vermelho btn-sm" id="bExcluir">Excluir minha conta</button>
    </div>`;

  if (perfilBase === "cliente") $("#formPerfilCliente").onsubmit = (evento) => {
    evento.preventDefault();
    const nome = $("#clienteNome").value.trim();
    const email = $("#clienteEmail").value.trim().toLowerCase();
    const telefone = formatarTelefone($("#clienteTelefone").value);
    if (nome.split(/\s+/).length < 2) { toast("Informe nome e sobrenome.", "erro"); return; }
    if (!validarEmail(email)) { toast("Confira o e-mail.", "erro"); return; }
    if (!validarTelefoneWhatsApp(telefone)) { toast("Confira o WhatsApp com DDD.", "erro"); return; }
    const dados = DB.dados();
    if ([...dados.usuarios.clientes, ...dados.usuarios.profissionais, ...dados.admin].some((outro) => outro.id !== u.id && !outro.excluido && outro.email?.toLowerCase() === email)) { toast("E-mail já cadastrado.", "erro"); return; }
    const salvar = () => {
      u.nome = nome; u.email = email; u.telefone = telefone;
      u.emailVerificado = true; u.telefoneVerificado = true;
      DB.salvar(); montarMenus();
      viewContaLGPD("cliente"); toast("Perfil atualizado.", "ok");
    };
    if (email !== u.email || telefone !== u.telefone) confirmarContatosCadastro(email, telefone, salvar);
    else salvar();
  };
  $("#bExportar").onclick = () => {
    const blob = new Blob([JSON.stringify({ usuario: u, dadosGerais: "Exportação LGPD — Aguid@Help" }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aguid-lgpd-${u.email}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast("Dados exportados.", "ok");
  };
  $("#bExcluir").onclick = () => confirmar(
    `<h3>Excluir conta?</h3><p class="card-sub">Seus dados pessoais serão apagados, o histórico ficará anonimizado e você poderá fazer um novo cadastro com o mesmo CPF.</p>`,
    () => {
      const dados = DB.dados();
      const alvo = perfilBase === "cliente" ? dados.usuarios.clientes : dados.usuarios.profissionais;
      const i = alvo.findIndex((x) => x.id === u.id);
      if (i >= 0) anonimizarDadosUsuario(dados, alvo[i], perfilBase === "cliente" ? "Cliente" : "Profissional");
      DB.salvar();
      toast("Dados pessoais apagados. Você poderá se cadastrar novamente.", "ok");
      sair();
    });
}

/* ---------- Preferências do aplicativo ---------- */
const CHAVE_PREFERENCIAS_APP = "aguidhelp:preferencias-app";
function carregarPreferenciasApp() {
  const padrao = { notificacoes: true, comunicados: true, sons: true, modoCompacto: false, idioma: "pt-BR" };
  try { return { ...padrao, ...(JSON.parse(localStorage.getItem(CHAVE_PREFERENCIAS_APP)) || {}) }; } catch (e) { return padrao; }
}
function salvarPreferenciasApp(preferencias) {
  try { localStorage.setItem(CHAVE_PREFERENCIAS_APP, JSON.stringify(preferencias)); } catch (e) {}
}
function viewConfiguracoesApp() {
  const app = $("#app");
  const p = carregarPreferenciasApp();
  app.innerHTML = `
    <h2>⚙️ Configurações</h2>
    <p class="card-sub" style="margin-bottom:14px">Personalize o funcionamento do aplicativo.</p>

    <div class="card config-card">
      <div class="config-titulo"><span class="config-titulo-icone">🔔</span><div><h3>Notificações</h3><p class="card-sub">Escolha como deseja receber avisos da plataforma.</p></div></div>
      <label class="config-opcao"><span><b>Notificações no aplicativo</b><small>Alertas sobre agendamentos, oportunidades e mensagens.</small></span><input type="checkbox" data-pref="notificacoes" ${p.notificacoes ? "checked" : ""} /><span class="config-switch"></span></label>
      <button type="button" class="btn btn-contorno btn-sm" id="pedirNotificacoes">Permitir notificações do dispositivo</button>
      <label class="config-opcao"><span><b>Comunicados importantes</b><small>Atualizações, manutenção e informações de segurança.</small></span><input type="checkbox" data-pref="comunicados" ${p.comunicados ? "checked" : ""} /><span class="config-switch"></span></label>
      <label class="config-opcao"><span><b>Sons e vibração</b><small>Feedback sonoro ao concluir ações no aplicativo.</small></span><input type="checkbox" data-pref="sons" ${p.sons ? "checked" : ""} /><span class="config-switch"></span></label>
    </div>

    <div class="card config-card">
      <div class="config-titulo"><span class="config-titulo-icone">🎨</span><div><h3>Aparência e idioma</h3><p class="card-sub">Ajustes de visualização desta plataforma.</p></div></div>
      <label class="config-opcao"><span><b>Modo compacto</b><small>Reduz espaços para exibir mais informações na tela.</small></span><input type="checkbox" data-pref="modoCompacto" ${p.modoCompacto ? "checked" : ""} /><span class="config-switch"></span></label>
      <div class="config-select"><label for="cfgIdioma"><b>Idioma</b><small>Idioma dos textos e mensagens do aplicativo.</small></label><select id="cfgIdioma"><option value="pt-BR" ${p.idioma === "pt-BR" ? "selected" : ""}>Português (Brasil)</option></select></div>
    </div>

    ${CLOUD.cardHtml()}
    ${cardTrocaSenha()}
    ${cardPerguntasRecuperacao()}

    <div class="card config-card">
      <div class="config-titulo"><span class="config-titulo-icone">🔒</span><div><h3>Privacidade e segurança</h3><p class="card-sub">Controles técnicos do uso do aplicativo.</p></div></div>
      <div class="config-informacao"><b>Dados pessoais</b><span>Para consultar ou alterar seus dados, acesse <b>Meu perfil</b>. Eles não ficam nesta tela de configurações.</span></div>
      <button class="btn btn-contorno btn-sm" id="cfgPadroes">Restaurar configurações padrão</button>
    </div>`;

  $("#pedirNotificacoes").onclick = async () => {
    if (!("Notification" in window) || !window.isSecureContext) { toast("Notificações do dispositivo indisponíveis neste navegador.", "erro"); return; }
    const permissao = await Notification.requestPermission();
    toast(permissao === "granted" ? "Notificações permitidas." : "Permissão de notificações não concedida.", permissao === "granted" ? "ok" : "erro");
  };

  CLOUD.bindCard(viewConfiguracoesApp);
  ligarCardTrocaSenha();
  ligarCardPerguntasRecuperacao();

  $$('[data-pref]').forEach((campo) => {
    campo.onchange = () => {
      p[campo.dataset.pref] = campo.checked;
      salvarPreferenciasApp(p);
      toast("Preferência atualizada.", "ok");
    };
  });
  $("#cfgIdioma").onchange = (e) => { p.idioma = e.target.value; salvarPreferenciasApp(p); toast("Idioma atualizado.", "ok"); };
  $("#cfgPadroes").onclick = () => {
    localStorage.removeItem(CHAVE_PREFERENCIAS_APP);
    toast("Configurações padrão restauradas.", "ok");
    viewConfiguracoesApp();
  };
}

/* ---------- Chat (modal) ---------- */
function chatServicoAberto(s) {
  return !!s && ["aceito", "em_andamento", "concluido", "avaliado"].includes(s.status) && !s.operacaoConfirmadaEm;
}

function documentosProfissionalAprovados(p) {
  const obrigatorios = ["RG", "CPF", "Comprovante de residência", "Antecedentes criminais"];
  return obrigatorios.every((tipo) => (p.documentos || []).some((doc) => doc.tipo === tipo && doc.status === "aprovado"));
}

function pendenciasFinalizacao(s) {
  const pendencias = [];
  if (s.diarias?.length) {
    if (s.pagamentoStatus !== "confirmado") pendencias.push("pagamento do cliente");
    if (s.diarias.some((d) => !["concluida", "sem_cobertura"].includes(d.status))) pendencias.push("diárias ainda abertas");
    if (s.diarias.some((d) => d.status === "concluida" && (!d.checkinAt || !d.checkoutAt))) pendencias.push("check-in e check-out por dia");
    if (s.diarias.some((d) => d.status === "concluida" && (!d.checklist?.length || d.checklist.some((x) => !x.feita)))) pendencias.push("checklist por dia");
    if (s.diarias.some((d) => d.status === "concluida" && !(d.evidencias || []).some((x) => typeof x === "object" && x.imagem))) pendencias.push("foto por dia");
    if (s.diarias.some((d) => d.status === "concluida" && !d.avaliacaoProfissional)) pendencias.push("avaliação do profissional por dia");
    if (!s.avaliacao) pendencias.push("avaliação do cliente");
    if (s.reembolsoPendente) pendencias.push("devolução ao cliente");
    return pendencias;
  }
  if (s.diasContrato?.length > 1 && (!s.checkoutAt || s.checkoutAt.slice(0, 10) < [...s.diasContrato].sort().at(-1))) pendencias.push("último dia do contrato");
  if (s.pagamentoStatus !== "confirmado") pendencias.push("pagamento do cliente");
  if (!s.checkinAt || !s.checkoutAt || !["concluido", "avaliado"].includes(s.status)) pendencias.push("check-in e check-out");
  if (!s.checklist?.length || s.checklist.some((item) => !item.feita)) pendencias.push("checklist completo");
  if (!(s.evidencias || []).some((item) => typeof item === "object" && item.imagem)) pendencias.push("foto de evidência");
  if (!s.avaliacao) pendencias.push("avaliação do cliente");
  if (!s.avaliacaoProfissional) pendencias.push("avaliação do profissional");
  return pendencias;
}

function prontoParaRepasse(s) {
  return !!s.operacaoConfirmadaEm && !s.repasseEm && pendenciasFinalizacao(s).length === 0;
}

function abrirChat(s) {
  const eu = usuarioAtual();
  const euEhCliente = sessao.perfil === "cliente";
  if (!chatServicoAberto(s)) {
    toast(s?.operacaoConfirmadaEm ? "O chat foi encerrado após a confirmação de Operações. Use o Suporte para continuar." : "O chat será liberado quando o profissional aceitar o agendamento.", "erro");
    return;
  }
  abrirModal(`
    <h3>💬 ${euEhCliente ? "Falar com o Profissional" : "Falar com o Cliente"} — ${s.tipo}</h3>
    <p class="card-sub">${formatarEndereco(s.endereco)}</p>
    <div class="chat-box" id="chatMsgs"></div>
    <div class="flex" style="margin-top:10px">
      <input id="chatInput" placeholder="Escreva sua mensagem..." style="flex:1;min-height:44px;border:1px solid var(--borda-forte);border-radius:12px;padding:10px 12px" />
      <button class="btn btn-pri" id="chatEnviar">➤</button>
    </div>`);
  const render = () => {
    const boxEl = $("#chatMsgs");
    boxEl.innerHTML = (s.chat || []).map((m) =>
      `<div class="msg ${(euEhCliente ? m.de === "cliente" : m.de === "profissional") ? "minha" : "deles"}">${m.texto}<span class="mt">${m.hora}</span></div>`).join("") ||
      `<div class="vazio">Nenhuma mensagem ainda. Inicie a conversa! 💬</div>`;
    boxEl.scrollTop = boxEl.scrollHeight;
  };
  render();
  $("#chatEnviar").onclick = () => {
    const inp = $("#chatInput");
    const txt = inp.value.trim();
    if (!txt) return;
    s.chat = s.chat || [];
    s.chat.push({ de: euEhCliente ? "cliente" : "profissional", texto: txt, hora: agoraHora() });
    inp.value = "";
    DB.salvar();
    render();
  };
}

/* ---------- Timeline de status do serviço ---------- */
function timelineServico(s) {
  const mapa = {
    "oportunidade": ["Aguardando profissional", "Serviço disponível para aceite no mural"],
    "aceito": ["Serviço aceito", "Profissional agendado (ou \"profissional a caminho\" no dia)"],
    "em_andamento": ["Check-in realizado", "Limpeza em execução no local"],
    "concluido": ["Check-out realizado", "Serviço concluído — aguardando avaliação"],
    "avaliado": ["Avaliação concluída", "Nota e comentário registrados"],
    "cancelado": ["Cancelado", "Serviço cancelado"],
  };
  const ordem = ["oportunidade", "aceito", "em_andamento", "concluido", "avaliado"];
  const idxAtual = ordem.indexOf(s.status);
  return ordem.map((st, i) => {
    const cls = i < idxAtual ? "feito" : i === idxAtual ? "atual" : "";
    const [tit, sub] = mapa[st];
    const de = st === "cancelado" ? "" : (s.timeline || []).find((t) => t.status === st);
    return `<div class="tl-item ${cls}">
      <span class="tl-ponto"></span>
      <div><div class="tl-titulo">${tit}</div>
      <div class="tl-sub">${sub}${de && de.hora ? " · " + de.hora : ""}</div></div>
    </div>`;
  }).join("");
}
