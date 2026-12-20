"use strict";

function identidadeComunicacaoEquipe() {
  return contaEquipeDemo || DB.dados().admin.find((u) => u.id === sessao?.id);
}

function conversasComunicacaoEquipe() {
  const dados = DB.dados();
  if (!dados.comunicacaoEquipe) dados.comunicacaoEquipe = [];
  let grupo = dados.comunicacaoEquipe.find((c) => c.tipo === "grupo");
  if (!grupo) {
    grupo = { id: "grupo-equipe", tipo: "grupo", nome: "Equipe Aguid@Help", mensagens: [] };
    dados.comunicacaoEquipe.unshift(grupo);
  }
  for (const antiga of dados.atendimento?.suporteEquipe || []) {
    if (dados.comunicacaoEquipe.some((c) => c.origemAntiga === antiga.id)) continue;
    dados.comunicacaoEquipe.push({
      id: uid("chat"), tipo: "privado", origemAntiga: antiga.id,
      participantes: ["adm-1", antiga.usuarioId].sort(),
      mensagens: (antiga.mensagens || []).map((m) => ({
        autorId: m.origem === "administrador" ? "adm-1" : m.origem === "equipe" ? antiga.usuarioId : "",
        autor: m.origem === "administrador" ? "Marcos Oliveira" : m.origem === "equipe" ? DB.dados().admin.find((u) => u.id === antiga.usuarioId)?.nome || "Equipe" : "Sistema",
        texto: m.texto, data: m.data,
      })),
    });
  }
  return dados.comunicacaoEquipe;
}

function viewComunicacaoEquipe(conversaId = "grupo-equipe") {
  if (sessao?.perfil !== "admin") return;
  const eu = identidadeComunicacaoEquipe();
  if (!eu || eu.excluido) return;
  const dados = DB.dados();
  const t = escaparTextoDemo;
  const membros = dados.admin.filter((u) => !u.excluido && u.id !== eu.id);
  const conversas = conversasComunicacaoEquipe();
  const minhas = conversas.filter((c) => c.tipo === "grupo" || c.participantes?.includes(eu.id));
  let conversa = minhas.find((c) => c.id === conversaId);
  if (!conversa && conversaId.startsWith("pessoa:")) {
    const outro = membros.find((u) => u.id === conversaId.slice(7));
    if (outro) {
      const participantes = [eu.id, outro.id].sort();
      conversa = minhas.find((c) => c.tipo === "privado" && c.participantes?.join("|") === participantes.join("|"));
      if (!conversa) conversa = { id: uid("chat"), tipo: "privado", participantes, mensagens: [] };
    }
  }
  if (!conversa) conversa = minhas.find((c) => c.tipo === "grupo");
  const outro = conversa.tipo === "privado" ? dados.admin.find((u) => u.id === conversa.participantes.find((id) => id !== eu.id)) : null;
  const titulo = conversa.tipo === "grupo" ? "Equipe Aguid@Help" : outro?.nome || "Conversa privada";
  const subtitulo = conversa.tipo === "grupo" ? "Todos os membros da equipe administrativa" : "Apenas vocês dois podem abrir esta conversa";
  const app = $("#app");
  app.innerHTML = `<div class="comunicacao-cabecalho"><span class="perfil-kicker">Comunicação interna</span><h2>Mensagens da equipe</h2><p class="card-sub">Converse com todas as áreas ou escolha uma pessoa para falar em privado.</p></div>
    <div class="comunicacao-layout">
      <aside class="card comunicacao-contatos" aria-label="Conversas internas"><h3>Conversas</h3>
        <button type="button" class="comunicacao-contato ${conversa.tipo === "grupo" ? "ativo" : ""}" data-chat-equipe="grupo-equipe"><span class="comunicacao-avatar">👥</span><span><b>Grupo da equipe</b><small>Todos os setores</small></span></button>
        <h4>Conversas privadas</h4>
        ${membros.map((u) => {
          const existente = minhas.find((c) => c.tipo === "privado" && c.participantes?.includes(u.id));
          const selecionado = conversa.tipo === "privado" && conversa.participantes?.includes(u.id);
          return `<button type="button" class="comunicacao-contato ${selecionado ? "ativo" : ""}" data-chat-equipe="${t(existente?.id || "pessoa:" + u.id)}"><span class="comunicacao-avatar">${t(inicialNome(u.nome))}</span><span><b>${t(u.nome)}</b><small>${t(AREAS_EQUIPE[u.area]?.nome || "Administrador")}${existente?.mensagens.length ? " · " + t(existente.mensagens.at(-1).texto.slice(0, 28)) : ""}</small></span></button>`;
        }).join("")}
      </aside>
      <section class="card comunicacao-painel" aria-label="Conversa selecionada">
        <div class="comunicacao-topo"><span class="comunicacao-avatar">${conversa.tipo === "grupo" ? "👥" : t(inicialNome(titulo))}</span><div><h3>${t(titulo)}</h3><p class="card-sub">${t(subtitulo)}</p></div></div>
        <div class="comunicacao-mensagens" id="mensagensEquipe" role="log" aria-label="Mensagens da equipe">${conversa.mensagens.map((m) => `<div class="msg ${m.autorId === eu.id ? "minha" : "deles"}"><b>${t(m.autor)}</b><div>${t(m.texto)}</div><time class="mt" datetime="${t(m.data)}">${DATA_SUPORTE.format(new Date(m.data))}</time></div>`).join("") || '<p class="card-sub">Comece a conversa por aqui.</p>'}</div>
        <form id="formMensagemEquipe" class="comunicacao-form"><label class="sr-only" for="textoMensagemEquipe">Mensagem</label><textarea id="textoMensagemEquipe" maxlength="1500" rows="2" placeholder="Escreva uma mensagem…" required></textarea><button type="submit" class="btn btn-pri">Enviar</button></form>
      </section>
    </div>`;
  const caixa = $("#mensagensEquipe"); caixa.scrollTop = caixa.scrollHeight;
  $$("[data-chat-equipe]").forEach((b) => b.onclick = () => viewComunicacaoEquipe(b.dataset.chatEquipe));
  $("#formMensagemEquipe").onsubmit = (evento) => {
    evento.preventDefault();
    const mensagem = $("#textoMensagemEquipe").value.trim();
    if (!mensagem || !minhas.some((c) => c.id === conversa.id) && conversa.tipo !== "privado") return;
    if (conversa.tipo === "privado" && !conversa.participantes?.includes(eu.id)) return;
    if (!conversas.includes(conversa)) conversas.push(conversa);
    conversa.mensagens.push({ autorId: eu.id, autor: eu.nome, texto: mensagem, data: new Date().toISOString() });
    DB.salvar();
    viewComunicacaoEquipe(conversa.id);
    $("#textoMensagemEquipe").focus();
  };
}
