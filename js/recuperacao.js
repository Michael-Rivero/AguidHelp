"use strict";

const OPCOES_RECUPERACAO = ["Azul", "Estrela", "Jardim", "Livro", "Lua", "Mar", "Ponte", "Sol"];
const CHAVE_TENTATIVAS = "aguidhelp:tentativas-recuperacao";

function opcoesRecuperacao() {
  return `<option value="">Escolha uma palavra</option>${OPCOES_RECUPERACAO.map((v) => `<option value="${v}">${v}</option>`).join("")}`;
}

function camposRecuperacao(prefixo) {
  return `<div class="field"><label for="${prefixo}Escolha">Pergunta 1: qual palavra você escolhe?</label><select id="${prefixo}Escolha">${opcoesRecuperacao()}</select></div>
    <div class="field"><label for="${prefixo}Resposta">Pergunta 2: qual frase de recuperação você escolhe?</label><input id="${prefixo}Resposta" type="text" autocomplete="off" maxlength="100" placeholder="Uma frase que você consiga lembrar" /><small class="card-sub">Use pelo menos 8 caracteres. Guarde as duas respostas.</small></div>`;
}

function normalizarResposta(valor) {
  return String(valor || "").trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, " ");
}

async function hashResposta(valor, sal) {
  const bytes = new TextEncoder().encode(`${sal}:${normalizarResposta(valor)}`);
  const resumo = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(resumo), (n) => n.toString(16).padStart(2, "0")).join("");
}

async function registrarPerguntas(usuario, escolha, resposta) {
  if (!OPCOES_RECUPERACAO.includes(escolha) || normalizarResposta(resposta).length < 8) return false;
  const sal = Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join("");
  usuario.recuperacao = {
    sal,
    escolha: await hashResposta(escolha, sal),
    resposta: await hashResposta(resposta, sal),
  };
  usuario.recuperacaoPendente = false;
  return true;
}

function localizarContaRecuperacao(email) {
  const dados = DB.dados();
  const contas = [...dados.usuarios.clientes, ...dados.usuarios.profissionais, ...dados.admin];
  return contas.find((u) => !u.excluido && u.email?.toLowerCase() === email.toLowerCase());
}

function tentativasRecuperacao(email) {
  try {
    const todos = JSON.parse(localStorage.getItem(CHAVE_TENTATIVAS) || "{}");
    const atual = todos[email] || { quantidade: 0, desde: Date.now() };
    if (Date.now() - atual.desde > 15 * 60 * 1000) return { quantidade: 0, desde: Date.now() };
    return atual;
  } catch (_) { return { quantidade: 0, desde: Date.now() }; }
}

function registrarTentativaRecuperacao(email, limpar = false) {
  try {
    const todos = JSON.parse(localStorage.getItem(CHAVE_TENTATIVAS) || "{}");
    if (limpar) delete todos[email];
    else { const atual = tentativasRecuperacao(email); todos[email] = { quantidade: atual.quantidade + 1, desde: atual.desde }; }
    localStorage.setItem(CHAVE_TENTATIVAS, JSON.stringify(todos));
  } catch (_) {}
}

function viewRecuperarSenha() {
  sessao = null;
  encerrarDemoAdministrativa();
  limparSessao();
  $("#app").innerHTML = `${barraPublica()}<div class="login-wrap">
    <button class="btn btn-ghost btn-back-login" id="voltarRecuperacao"><svg class="icone-seta-voltar" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7" /></svg><span>Login</span></button>
    <div class="card"><h3 class="public-titulo">Recuperar senha</h3>
    <p class="card-sub" style="margin:8px 0 14px">Responda às duas perguntas que cadastrou e escolha uma nova senha.</p>
    <div class="field"><label for="rEmail">E-mail da conta</label><input id="rEmail" type="email" autocomplete="username" placeholder="voce@email.com" /></div>
    ${camposRecuperacao("r")}
    <div class="field"><label for="rSenha">Nova senha</label><input id="rSenha" type="password" autocomplete="new-password" placeholder="Nova senha" /><small class="card-sub">Mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo.</small></div>
    <div class="field"><label for="rConfirmar">Confirmar nova senha</label><input id="rConfirmar" type="password" autocomplete="new-password" placeholder="Repita a nova senha" /></div>
    <button class="btn btn-pri btn-lg" id="rSalvar">Redefinir senha</button>
    <p class="card-sub" style="margin-top:14px">Esqueceu as respostas? Fale com o Suporte. A Administração poderá redefinir suas perguntas após conferir sua identidade.</p>
    <p class="card-sub" style="margin-top:8px">Demonstração: esta recuperação usa os dados salvos neste navegador.</p></div></div>`;
  $("#voltarRecuperacao").onclick = () => navegar("/login");
  $("#rSalvar").onclick = async () => {
    const email = $("#rEmail").value.trim().toLowerCase();
    const escolha = $("#rEscolha").value;
    const resposta = $("#rResposta").value;
    const senha = $("#rSenha").value;
    if (!email || !escolha || !resposta || !senha) { toast("Preencha todos os campos.", "erro"); return; }
    if (senha !== $("#rConfirmar").value) { toast("As senhas não coincidem.", "erro"); return; }
    if (!senhaAtendePolitica(senha)) { toast("A nova senha não atende ao padrão de segurança.", "erro"); return; }
    if (tentativasRecuperacao(email).quantidade >= 5) { toast("Muitas tentativas. Aguarde 15 minutos ou contate o Suporte.", "erro"); return; }
    const conta = localizarContaRecuperacao(email);
    const perguntas = conta?.recuperacao;
    let correto = false;
    if (perguntas && !conta.recuperacaoPendente) {
      const [hashEscolha, hashFrase] = await Promise.all([hashResposta(escolha, perguntas.sal), hashResposta(resposta, perguntas.sal)]);
      correto = hashEscolha === perguntas.escolha && hashFrase === perguntas.resposta;
    }
    if (!correto) {
      registrarTentativaRecuperacao(email);
      toast("Não foi possível confirmar as respostas. Confira os dados ou contate o Suporte.", "erro");
      return;
    }
    conta.senha = senha;
    DB.salvar();
    registrarTentativaRecuperacao(email, true);
    toast("Senha redefinida. Faça login com a nova senha.", "ok");
    navegar("/login");
  };
}

function cardPerguntasRecuperacao() {
  const conta = usuarioAtual();
  return `<div class="card config-card"><div class="config-titulo"><span class="config-titulo-icone">🔑</span><div><h3>Recuperação de senha</h3><p class="card-sub">${conta?.recuperacao && !conta.recuperacaoPendente ? "Perguntas cadastradas. Você pode atualizá-las aqui." : "Cadastre duas respostas para poder recuperar sua senha."}</p></div></div>
    <div class="field"><label for="cfgSenhaAtualPerguntas">Senha atual</label><input id="cfgSenhaAtualPerguntas" type="password" autocomplete="current-password" placeholder="Confirme sua senha para salvar as perguntas" /></div>
    ${camposRecuperacao("cfgR")}
    <button class="btn btn-contorno btn-sm" id="cfgSalvarPerguntas">Salvar perguntas</button>
    <p class="card-sub" style="margin-top:10px">Demonstração: as respostas são verificadas neste navegador.</p></div>`;
}

function ligarCardPerguntasRecuperacao() {
  const botao = $("#cfgSalvarPerguntas");
  if (!botao) return;
  botao.onclick = async () => {
    const conta = usuarioAtual();
    if (!conta) return;
    if ($( "#cfgSenhaAtualPerguntas").value !== conta.senha) { toast("Senha atual incorreta.", "erro"); return; }
    const ok = await registrarPerguntas(conta, $("#cfgREscolha").value, $("#cfgRResposta").value);
    if (!ok) { toast("Escolha uma palavra e digite uma frase com pelo menos 8 caracteres.", "erro"); return; }
    DB.salvar();
    toast("Perguntas de recuperação salvas.", "ok");
    if (sessao.perfil === "admin") viewAdminConfig(); else viewConfiguracoesApp();
  };
}

function cardTrocaSenha() {
  return `<div class="card config-card"><div class="config-titulo"><span class="config-titulo-icone">🔒</span><div><h3>Trocar senha</h3><p class="card-sub">Confirme sua senha atual antes de escolher outra.</p></div></div>
    <div class="field"><label for="cfgSenhaAtual">Senha atual</label><input id="cfgSenhaAtual" type="password" autocomplete="current-password" /></div>
    <div class="field"><label for="cfgSenhaNova">Nova senha</label><input id="cfgSenhaNova" type="password" autocomplete="new-password" /><small class="card-sub">Mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo.</small></div>
    <div class="field"><label for="cfgSenhaConfirmar">Confirmar nova senha</label><input id="cfgSenhaConfirmar" type="password" autocomplete="new-password" /></div>
    <button class="btn btn-pri btn-sm" id="cfgTrocarSenha">Salvar nova senha</button></div>`;
}

function ligarCardTrocaSenha() {
  const botao = $("#cfgTrocarSenha");
  if (!botao) return;
  botao.onclick = () => {
    const conta = usuarioAtual();
    if (!conta) return;
    const atual = $("#cfgSenhaAtual").value;
    const nova = $("#cfgSenhaNova").value;
    const confirmar = $("#cfgSenhaConfirmar").value;
    if (!atual || !nova || !confirmar) { toast("Preencha os três campos de senha.", "erro"); return; }
    if (atual !== conta.senha) { toast("Senha atual incorreta.", "erro"); return; }
    if (nova === atual) { toast("Escolha uma senha diferente da atual.", "erro"); return; }
    if (!senhaAtendePolitica(nova)) { toast("A nova senha não atende ao padrão de segurança.", "erro"); return; }
    if (nova !== confirmar) { toast("As novas senhas não coincidem.", "erro"); return; }
    conta.senha = nova;
    DB.salvar();
    $("#cfgSenhaAtual").value = "";
    $("#cfgSenhaNova").value = "";
    $("#cfgSenhaConfirmar").value = "";
    toast("Senha atualizada. Use a nova senha no próximo login.", "ok");
  };
}

function podeRedefinirAcessoAdministrativo() {
  return sessao?.perfil === "admin" && (!contaEquipeDemo || contaEquipeDemo.area === "administracao");
}

function abrirRedefinicaoAdministrativa(usuario) {
  if (!podeRedefinirAcessoAdministrativo() || !usuario || usuario.excluido || (contaEquipeDemo && usuario.id === "adm-1")) return;
  abrirModal(`<h3>Redefinir acesso de ${escaparTextoDemo(usuario.nome)}</h3>
    <p class="card-sub">Use esta opção após confirmar a identidade pelo atendimento. Informe uma senha provisória ao usuário por um canal verificado.</p>
    <div class="field"><label for="aNovaSenha">Nova senha provisória</label><input id="aNovaSenha" type="password" autocomplete="new-password" placeholder="Crie uma senha provisória forte" /></div>
    <label class="cadastro-opcao"><input id="aLimparPerguntas" type="checkbox" checked /><span>Redefinir também as perguntas de recuperação</span></label>
    <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="aCancelar">Cancelar</button><button class="btn btn-pri btn-sm" id="aConfirmar">Salvar redefinição</button></div>`);
  $("#aCancelar").onclick = fecharModal;
  $("#aConfirmar").onclick = () => {
    const nova = $("#aNovaSenha").value;
    const limpar = $("#aLimparPerguntas").checked;
    if (!nova && !limpar) { toast("Informe uma nova senha ou marque a redefinição das perguntas.", "erro"); return; }
    if (nova && !senhaAtendePolitica(nova)) { toast("A senha não atende ao padrão de segurança.", "erro"); return; }
    if (nova) usuario.senha = nova;
    if (limpar) { delete usuario.recuperacao; usuario.recuperacaoPendente = true; }
    const dados = DB.dados();
    dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `Acesso de ${usuario.nome} redefinido por ${contaEquipeDemo ? "Administração" : "Administrador"}.` });
    DB.salvar();
    fecharModal();
    toast("Acesso redefinido. Oriente o usuário a cadastrar novas perguntas em Configurações.", "ok");
  };
}
