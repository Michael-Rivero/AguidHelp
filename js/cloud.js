"use strict";

/* Sincronizacao opcional da demonstracao. O projeto Supabase exige RLS.
   Somente a conta autenticada tem acesso aos seus servicos. */
const CLOUD = {
  url: "https://qrmzrkpcrrychgvqpkyb.supabase.co",
  key: "sb_publishable_-BEBE5eSRRtYwY6nYdafuQ_ZDZt6tLE",
  client: null,
  user: null,
  known: new Map(),
  pulling: false,
  pushTimer: null,
  pushPromise: null,
  lastError: "",

  get connected() { return !!this.user; },

  async init() {
    if (!window.supabase?.createClient) {
      this.lastError = "Biblioteca de sincronização indisponível. Verifique a internet.";
      return;
    }
    this.client = window.supabase.createClient(this.url, this.key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    });
    const { data, error } = await this.client.auth.getSession();
    if (error || !data?.session?.user) return;
    this.user = data.session.user;
    await this.pull();
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") this.pull().catch(() => {});
    });
  },

  async login(email, senha, criar = false) {
    if (!this.client) throw new Error(this.lastError || "Sincronização indisponível.");
    const resposta = criar
      ? await this.client.auth.signUp({ email, password: senha })
      : await this.client.auth.signInWithPassword({ email, password: senha });
    if (resposta.error) throw resposta.error;
    if (!resposta.data?.session) {
      return "Cadastro solicitado. Confirme o e-mail recebido e depois toque em Conectar.";
    }
    this.user = resposta.data.user;
    this.known.clear();
    await this.pull();
    return this.lastError ? `Conta conectada, mas os serviços ainda não foram sincronizados: ${this.lastError}` : "Sincronização conectada.";
  },

  async logout() {
    if (this.client) await this.client.auth.signOut();
    this.user = null;
    this.known.clear();
    clearTimeout(this.pushTimer);
  },

  async pull() {
    if (!this.connected || this.pulling) return false;
    if (this.known.size) await this.push();
    this.pulling = true;
    try {
      const { data: linhas, error } = await this.client.from("aguid_demo_services")
        .select("service_id,data").eq("owner_id", this.user.id);
      if (error) throw error;
      const dados = DB.dadosBase();
      const locais = new Map(dados.servicos.map((servico) => [servico.id, servico]));
      let mudou = false;
      for (const linha of linhas || []) {
        if (!linha.data || linha.data.id !== linha.service_id) continue;
        // Nas versões anteriores, criar o serviço já significava confirmar o pagamento simulado.
        if (!linha.data.pagamentoStatus) linha.data.pagamentoStatus = "confirmado";
        const anterior = locais.get(linha.service_id);
        if (!anterior || JSON.stringify(anterior) !== JSON.stringify(linha.data)) mudou = true;
        locais.set(linha.service_id, linha.data);
        this.known.set(linha.service_id, JSON.stringify(linha.data));
      }
      if (mudou) {
        dados.servicos = Array.from(locais.values());
        if (DB._modo === "api") await DB._salvarAgora();
        else salvarLocal(dados);
        if (window.DB_CARREGADO && typeof rotear === "function") rotear();
      }
      this.lastError = "";
      return mudou;
    } catch (erro) {
      this.lastError = erro.message || "Falha ao ler os serviços compartilhados.";
      return false;
    } finally {
      this.pulling = false;
      this.schedulePush();
    }
  },

  schedulePush() {
    if (!this.connected || this.pulling) return;
    clearTimeout(this.pushTimer);
    this.pushTimer = setTimeout(() => this.push().catch(() => {}), 450);
  },

  async push() {
    if (!this.connected || this.pulling) return;
    if (this.pushPromise) return this.pushPromise;
    const alterados = DB.dadosBase().servicos.map((servico) => ({
      id: servico.id, json: JSON.stringify(servico),
    })).filter((servico) => servico.json !== this.known.get(servico.id));
    if (!alterados.length) return;
    const linhas = alterados.map((servico) => ({ owner_id: this.user.id, service_id: servico.id, data: JSON.parse(servico.json) }));
    this.pushPromise = (async () => {
      const { error } = await this.client.from("aguid_demo_services")
        .upsert(linhas, { onConflict: "owner_id,service_id" });
      if (error) { this.lastError = error.message; throw error; }
      for (const servico of alterados) this.known.set(servico.id, servico.json);
      this.lastError = "";
    })();
    try { await this.pushPromise; }
    finally { this.pushPromise = null; }
  },

  cardHtml() {
    return `<div class="card config-card">
      <div class="config-titulo"><span class="config-titulo-icone">☁️</span><div><h3>Sincronização da demonstração</h3><p class="card-sub">Compartilha serviços e fotos entre seus aparelhos durante a apresentação acadêmica. Use apenas dados fictícios.</p></div></div>
      ${this.connected ? `
        <p class="card-sub">Conectado como <b>${escaparTextoDemo(this.user.email || "conta de sincronização")}</b>.</p>
        ${this.lastError ? `<p class="card-sub" style="color:var(--vermelho)">${escaparTextoDemo(this.lastError)}</p>` : ""}
        <div class="flex"><button type="button" class="btn btn-contorno btn-sm" id="syncAtualizar">Atualizar serviços</button><button type="button" class="btn btn-ghost btn-sm" id="syncDesconectar">Desconectar</button></div>
      ` : `
        <p class="card-sub">Use a mesma conta de sincronização em seus aparelhos. Ela é separada dos perfis de demonstração.</p>
        ${this.lastError ? `<p class="card-sub" style="color:var(--vermelho)">${escaparTextoDemo(this.lastError)}</p>` : ""}
        <div class="field"><label for="syncEmail">E-mail</label><input id="syncEmail" type="email" autocomplete="email" placeholder="seu@email.com" /></div>
        <div class="field"><label for="syncSenha">Senha da sincronização</label><input id="syncSenha" type="password" autocomplete="current-password" /></div>
        <div class="flex"><button type="button" class="btn btn-pri btn-sm" id="syncConectar">Conectar</button><button type="button" class="btn btn-contorno btn-sm" id="syncCriar">Criar acesso</button></div>
      `}
    </div>`;
  },

  bindCard(render) {
    if (document.getElementById("syncConectar")) {
      const acao = async (criar) => {
        const email = document.getElementById("syncEmail").value.trim();
        const senha = document.getElementById("syncSenha").value;
        if (!email || !senha) { toast("Informe e-mail e senha da sincronização.", "erro"); return; }
        try { const mensagem = await this.login(email, senha, criar); toast(mensagem, this.lastError ? "erro" : "ok"); render(); }
        catch (erro) { toast(erro.message || "Não foi possível conectar.", "erro"); }
      };
      document.getElementById("syncConectar").onclick = () => acao(false);
      document.getElementById("syncCriar").onclick = () => acao(true);
    }
    if (document.getElementById("syncAtualizar")) document.getElementById("syncAtualizar").onclick = async () => {
      try { await this.pull(); toast(this.lastError || "Serviços atualizados.", this.lastError ? "erro" : "ok"); }
      catch (erro) { toast(erro.message || "Falha ao atualizar.", "erro"); }
    };
    if (document.getElementById("syncDesconectar")) document.getElementById("syncDesconectar").onclick = async () => {
      await this.logout(); render(); toast("Sincronização desconectada deste aparelho.", "ok");
    };
  },
};
