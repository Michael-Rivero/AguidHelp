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
    <p class="card-sub" style="margin-top:14px">Esqueceu as respostas? <a href="#/ajuda-acesso" style="color:var(--pri);font-weight:700">Fale com o Suporte sem entrar na conta</a>.</p>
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

function viewAjudaAcesso() {
  sessao = null;
  encerrarDemoAdministrativa();
  limparSessao();
  $("#app").innerHTML = `${barraPublica()}<div class="login-wrap">
    <button class="btn btn-ghost btn-back-login" id="ajudaVoltar"><svg class="icone-seta-voltar" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7" /></svg><span>Login</span></button>
    <div class="card"><h3 class="public-titulo">Ajuda para acessar</h3>
    <p class="card-sub" style="margin:8px 0 14px">Se você não lembra da senha nem das respostas, solicite ajuda ao Atendimento. Não informe sua senha ou CPF na mensagem.</p>
    <div class="field"><label for="ajudaAssunto">Assunto</label><select id="ajudaAssunto"><option value="acesso">Esqueci senha e respostas</option><option value="dados">Preciso corrigir dados da conta</option><option value="outro">Outro problema de acesso</option></select></div>
    <div class="field"><label for="ajudaCanal">Como prefere ser contatado?</label><select id="ajudaCanal"><option value="email">E-mail</option><option value="whatsapp">WhatsApp</option><option value="sms">SMS</option></select></div>
    <div class="field"><label for="ajudaContato">E-mail ou telefone cadastrado</label><input id="ajudaContato" autocomplete="off" placeholder="Informe o contato da sua conta" maxlength="120" /></div>
    <div class="field"><label for="ajudaMensagem">O que aconteceu?</label><textarea id="ajudaMensagem" maxlength="500" placeholder="Não consigo acessar minha conta."></textarea></div>
    <button class="btn btn-pri btn-lg" id="ajudaEnviar">Solicitar ajuda</button>
    <p class="card-sub" style="margin-top:12px">Demonstração: o pedido aparece ao Atendimento neste mesmo navegador. A equipe confirma sua identidade antes de gerar uma senha provisória e entra em contato por conta própria.</p></div></div>`;
  $("#ajudaVoltar").onclick = () => navegar("/login");
  $("#ajudaEnviar").onclick = () => {
    const canal = $("#ajudaCanal").value;
    const contato = $("#ajudaContato").value.trim().toLowerCase();
    const mensagem = $("#ajudaMensagem").value.trim();
    const telefoneValido = validarTelefoneWhatsApp(formatarTelefone(contato));
    if ((canal === "email" && !validarEmail(contato)) || (canal !== "email" && !telefoneValido)) { toast("Informe um contato válido para o canal escolhido.", "erro"); return; }
    if (mensagem.length < 10) { toast("Descreva brevemente o problema.", "erro"); return; }
    const solicitacao = { id: uid("ac"), assunto: $("#ajudaAssunto").value, canal, contato: canal === "email" ? contato : formatarTelefone(contato), mensagem, area: "atendimento", estado: "aberto", criadoEm: new Date().toISOString() };
    moduloAtendimento().solicitacoesAcesso.push(solicitacao);
    DB.salvarBase();
    $("#app").innerHTML = `${barraPublica()}<div class="login-wrap"><div class="card"><h3>Pedido registrado</h3><p class="card-sub">Protocolo <b>${escaparTextoDemo(solicitacao.id)}</b>. Guarde este número para acompanhar o atendimento pelo canal informado.</p><p class="card-sub" style="margin-top:12px">Esta demonstração registra o pedido somente neste navegador; não envia e-mail, WhatsApp ou SMS automaticamente.</p><button class="btn btn-pri btn-lg" id="ajudaFim" style="margin-top:14px">Voltar ao Login</button></div></div>`;
    $("#ajudaFim").onclick = () => navegar("/login");
  };
}

function viewAjudaCadastro() {
  sessao = null;
  encerrarDemoAdministrativa();
  limparSessao();
  $("#app").innerHTML = `${barraPublica()}<div class="login-wrap">
    <button class="btn btn-ghost btn-back-login" id="cadAjudaVoltar"><svg class="icone-seta-voltar" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m7 7-7-7 7-7" /></svg><span>Cadastro</span></button>
    <div class="card"><h3 class="public-titulo">Ajuda com o cadastro</h3><p class="card-sub" style="margin:8px 0 14px">Veja as respostas mais comuns ou escreva sua dúvida para o Atendimento.</p>
      <details class="meus-chamados"><summary>Quais dados preciso informar?</summary><p class="card-sub">Nome e sobrenome, e-mail, telefone com WhatsApp, CPF válido e data de nascimento. O cadastro exige pelo menos 18 anos.</p></details>
      <details class="meus-chamados"><summary>Como deve ser a senha?</summary><p class="card-sub">Use pelo menos 8 caracteres, incluindo letra maiúscula, minúscula, número e símbolo. Cadastre também duas respostas para recuperar a senha.</p></details>
      <details class="meus-chamados"><summary>O que muda para profissionais?</summary><p class="card-sub">Selecione sua área e os serviços oferecidos. Depois do cadastro, envie os documentos solicitados no Perfil para a análise da plataforma.</p></details>
      <details class="meus-chamados"><summary>Quando posso começar a usar?</summary><p class="card-sub">Cliente e profissional aguardam a aprovação do cadastro. O profissional também precisa ter seus documentos aprovados para receber oportunidades.</p></details>
    </div>
    <div class="card"><h3>Não encontrou sua resposta?</h3><p class="card-sub" style="margin:8px 0 14px">Conte sua dúvida sem criar uma conta. Não informe senha ou CPF nesta mensagem.</p>
      <div class="field"><label for="cadAjudaNome">Seu nome</label><input id="cadAjudaNome" maxlength="100" placeholder="Como podemos chamar você?" /></div>
      <div class="field"><label for="cadAjudaCanal">Canal para resposta</label><select id="cadAjudaCanal"><option value="email">E-mail</option><option value="whatsapp">WhatsApp</option><option value="sms">SMS</option></select></div>
      <div class="field"><label for="cadAjudaContato">E-mail ou telefone</label><input id="cadAjudaContato" maxlength="120" autocomplete="off" placeholder="Onde podemos responder?" /></div>
      <div class="field"><label for="cadAjudaPergunta">Sua dúvida sobre o cadastro</label><textarea id="cadAjudaPergunta" maxlength="1000" placeholder="Conte em qual campo precisa de ajuda."></textarea></div>
      <button class="btn btn-pri btn-lg" id="cadAjudaEnviar">Enviar dúvida</button>
      <p class="card-sub" style="margin-top:12px">Demonstração: o pedido aparece ao Atendimento neste mesmo navegador. A equipe responde pelo canal informado por conta própria.</p>
    </div></div>`;
  $("#cadAjudaVoltar").onclick = () => navegar("/cadastro");
  $("#cadAjudaEnviar").onclick = () => {
    const nome = $("#cadAjudaNome").value.trim();
    const canal = $("#cadAjudaCanal").value;
    const contato = $("#cadAjudaContato").value.trim().toLowerCase();
    const pergunta = $("#cadAjudaPergunta").value.trim();
    if (nome.length < 2) { toast("Informe seu nome.", "erro"); return; }
    if ((canal === "email" && !validarEmail(contato)) || (canal !== "email" && !validarTelefoneWhatsApp(formatarTelefone(contato)))) { toast("Informe um contato válido para o canal escolhido.", "erro"); return; }
    if (pergunta.length < 10) { toast("Descreva sua dúvida sobre o cadastro.", "erro"); return; }
    const duvida = { id: uid("dc"), nome, canal, contato: canal === "email" ? contato : formatarTelefone(contato), pergunta, area: "atendimento", estado: "aberto", criadoEm: new Date().toISOString() };
    moduloAtendimento().duvidasCadastro.push(duvida);
    DB.salvarBase();
    $("#app").innerHTML = `${barraPublica()}<div class="login-wrap"><div class="card"><h3>Dúvida enviada</h3><p class="card-sub">Protocolo <b>${escaparTextoDemo(duvida.id)}</b>. A equipe responderá pelo canal informado por conta própria.</p><p class="card-sub" style="margin-top:12px">Nesta demonstração, o pedido fica disponível ao Atendimento somente neste navegador.</p><button class="btn btn-pri btn-lg" id="cadAjudaFim" style="margin-top:14px">Voltar ao Cadastro</button></div></div>`;
    $("#cadAjudaFim").onclick = () => navegar("/cadastro");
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

function podeCorrigirDadosCadastrais() {
  return sessao?.perfil === "admin" && (!contaEquipeDemo || contaEquipeDemo.area === "atendimento");
}

function viewTrocaSenhaObrigatoria() {
  const conta = usuarioAtual();
  if (!conta?.senhaTemporaria) { navegar(homeDoPerfil(sessao.perfil)); return; }
  $("#app").innerHTML = `<h2>🔒 Crie sua nova senha</h2>
    <div class="card"><p class="card-sub" style="margin-bottom:14px">A senha provisória serviu apenas para acessar esta etapa. Defina uma senha pessoal para continuar.</p>
    <div class="field"><label for="obNovaSenha">Nova senha</label><input id="obNovaSenha" type="password" autocomplete="new-password" /><small class="card-sub">Mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo.</small></div>
    <div class="field"><label for="obConfirmarSenha">Confirmar nova senha</label><input id="obConfirmarSenha" type="password" autocomplete="new-password" /></div>
    ${conta.recuperacaoPendente ? `<h3 style="margin:16px 0 8px">Novas perguntas de recuperação</h3>${camposRecuperacao("obR")}` : ""}
    <button class="btn btn-pri btn-lg" id="obSalvarSenha">Salvar e continuar</button></div>`;
  $("#obSalvarSenha").onclick = async () => {
    const nova = $("#obNovaSenha").value;
    if (!senhaAtendePolitica(nova)) { toast("A senha não atende ao padrão de segurança.", "erro"); return; }
    if (nova === conta.senha) { toast("Escolha uma senha diferente da provisória.", "erro"); return; }
    if (nova !== $("#obConfirmarSenha").value) { toast("As senhas não coincidem.", "erro"); return; }
    if (conta.recuperacaoPendente) {
      const ok = await registrarPerguntas(conta, $("#obREscolha").value, $("#obRResposta").value);
      if (!ok) { toast("Cadastre as duas novas respostas de recuperação.", "erro"); return; }
    }
    conta.senha = nova;
    conta.senhaTemporaria = false;
    conta.senhaTemporariaUsada = false;
    DB.salvar();
    toast("Senha pessoal criada. Acesso liberado.", "ok");
    navegar(homeDoPerfil(sessao.perfil));
  };
}

function abrirRedefinicaoAdministrativa(usuario, aoRedefinir = null) {
  if (!podeRedefinirAcessoAdministrativo() || !usuario || usuario.excluido) return;
  abrirModal(`<h3>Redefinir acesso de ${escaparTextoDemo(usuario.nome)}</h3>
    <p class="card-sub">Confirme a identidade pelo Atendimento antes de entregar uma senha provisória por um canal verificado. O usuário terá que criar uma senha pessoal no primeiro acesso.</p>
    <label class="cadastro-opcao"><input id="aGerarSenha" type="checkbox" checked /><span>Gerar senha provisória de uso único</span></label>
    <label class="cadastro-opcao"><input id="aLimparPerguntas" type="checkbox" checked /><span>Redefinir também as perguntas de recuperação</span></label>
    <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="aCancelar">Cancelar</button><button class="btn btn-pri btn-sm" id="aConfirmar">Salvar redefinição</button></div>`);
  $("#aCancelar").onclick = fecharModal;
  $("#aConfirmar").onclick = () => {
    const gerar = $("#aGerarSenha").checked;
    const limpar = $("#aLimparPerguntas").checked;
    if (!gerar && !limpar) { toast("Selecione senha ou perguntas para redefinir.", "erro"); return; }
    let provisoria = "";
    if (gerar) {
      provisoria = `Ag@${Array.from(crypto.getRandomValues(new Uint8Array(9)), (n) => n.toString(16).padStart(2, "0")).join("")}`;
      usuario.senha = provisoria;
      usuario.senhaTemporaria = true;
      usuario.senhaTemporariaUsada = false;
    }
    if (limpar) { delete usuario.recuperacao; usuario.recuperacaoPendente = true; }
    const dados = DB.dados();
    dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `Acesso de ${usuario.nome} redefinido por ${contaEquipeDemo ? "Administração" : "Administrador"}.` });
    DB.salvar();
    if (aoRedefinir) aoRedefinir({ senha: gerar, perguntas: limpar });
    if (gerar) {
      abrirModal(`<h3>Senha provisória gerada</h3><p class="card-sub">Entregue apenas após confirmar a identidade e o canal do usuário. Esta senha será exigida uma vez para criar uma senha pessoal.</p>
        <div class="field"><label>Senha provisória de ${escaparTextoDemo(usuario.nome)}</label><output class="config-informacao" id="senhaProvisoriaGerada">${provisoria}</output></div>
        <button class="btn btn-pri btn-sm" id="fecharSenhaProvisoria">Entendi</button>`);
      $("#fecharSenhaProvisoria").onclick = fecharModal;
    } else {
      fecharModal();
      toast("Perguntas redefinidas. Oriente o usuário a cadastrá-las em Configurações.", "ok");
    }
  };
}
