"use strict";

/* ============================================================
   Aguid@Help — Camada de dados
   Persistência: 
   1) Se a API do servidor local estiver disponível (notebook),
      usa ela (arquivo JSON fora do OneDrive — sem nuvem).
   2) Senão, usa localStorage do navegador (funciona offline).
   ============================================================ */

const DB = {
  _dados: null,
  _dadosDemonstracao: null,
  _demonstracaoAtiva: false,
  _modo: "local",          // "local" | "api"
  _apiURL: null,           // ex.: http://localhost:8933/api/dados
  _syncTimer: null,

  get apiDisponivel() { return this._modo === "api"; },

  /* Detecta a API do servidor (mesmo host/porta que serviu a página) */
  async detectar() {
    if (!location.protocol.startsWith("http")) { this._modo = "local"; return; }
    const base = location.origin;
    this._apiURL = base + "/api/dados";
    try {
      const resp = await fetch(this._apiURL, { method: "GET" });
      if (resp.ok) {
        const dados = await resp.json();
        // Só usa a API se o arquivo realmente contiver o banco (não {})
        if (dados && dados.usuarios && dados.config && Array.isArray(dados.servicos)) {
          this._modo = "api";
          this._dados = dados;
          if (aplicarMigracoesDemo(this._dados)) await this._salvarAgora();
          console.info("[AguidHelp] Dados carregados da API do notebook.");
          return;
        }
        // API respondeu mas ainda não há banco: cria o seed e salva no notebook
        // (migra dados antigos do localStorage, se existirem)
        this._modo = "api";
        this._dados = carregarLocal() || GROW_SEED();
        aplicarMigracoesDemo(this._dados);
        await this._salvarAgora();
        console.info("[AguidHelp] Banco inicial criado no notebook via API.");
        return;
      }
    } catch (e) { /* servidor indisponível → localStorage */ }
    this._modo = "local";
    this._dados = carregarLocal();
    if (this._dados && aplicarMigracoesDemo(this._dados)) salvarLocal(this._dados);
    console.info("[AguidHelp] Dados carregados do localStorage (offline).");
  },

  /* Retorna os dados (inicia com seed se vazio) */
  dados() {
    return this.dadosBase();
  },

  dadosBase() {
    if (!this._dados) {
      this._dados = carregarLocal() || GROW_SEED();
      if (aplicarMigracoesDemo(this._dados)) salvarLocal(this._dados);
    }
    return this._dados;
  },

  /* Salva com debounce; se API, envia; senão grava no localStorage */
  salvar() {
    this.salvarBase();
  },

  salvarBase() {
    if (this._syncTimer) clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => this._salvarAgora(), 120);
    if (typeof CLOUD !== "undefined") CLOUD.schedulePush();
  },
  async _salvarAgora() {
    if (this._modo === "api") {
      try {
        await fetch(this._apiURL, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(this._dados),
        });
      } catch (e) {
        salvarLocal(this._dados);
        console.warn("[AguidHelp] API indisponível, salvo no localStorage.", e);
      }
    } else {
      salvarLocal(this._dados);
    }
  },

  resetar() {
    this._dados = GROW_SEED();
    aplicarMigracoesDemo(this._dados);
    this.salvar();
    return this._dados;
  },

  iniciarDemonstracao() {
    // As áreas da equipe trabalham no mesmo cenário dos clientes e profissionais.
    // A simulação troca permissões e identidade, sem criar um banco descartável.
    this._demonstracaoAtiva = true;
  },

  pausarDemonstracao() {
    this._demonstracaoAtiva = false;
  },

  encerrarDemonstracao() {
    this.pausarDemonstracao();
    this._dadosDemonstracao = null;
  },
};

/* ---------- localStorage ---------- */
const CHAVE_DB = "aguidhelp:db:v1";
function aplicarMigracoesDemo(dados) {
  return [migrarCPFsDemo, migrarPrecosDemo, migrarNomeAdminDemo, migrarEnderecosDemo, migrarPagamentosDemo, migrarContasEquipeDemo]
    .map((migrar) => migrar(dados)).some(Boolean);
}
function migrarContasEquipeDemo(dados) {
  const contas = [
    ["administracao", "Helena Duarte"], ["cadastros", "Beatriz Nunes"],
    ["operacoes", "Rafael Costa"], ["financeiro", "Camila Ribeiro"],
    ["atendimento", "Diego Santos"],
  ];
  let alterado = false;
  for (const [area, nome] of contas) {
    if (dados.admin.some((usuario) => usuario.id === `adm-${area}`)) continue;
    dados.admin.push({ id: `adm-${area}`, nome, email: `${area}@aguidhelp.com`, senha: "Equipe@2026", perfil: "admin", area });
    alterado = true;
  }
  return alterado;
}
function migrarPagamentosDemo(dados) {
  let alterado = false;
  for (const servico of dados.servicos || []) {
    // Serviços de versões anteriores só eram criados após "Confirmar e pagar".
    if (!servico.pagamentoStatus) { servico.pagamentoStatus = "confirmado"; alterado = true; }
    // Este item do seed representa um serviço histórico já liquidado, sem fotos antigas.
    if (servico.id === "svc-avaliado" && !servico.repasseEm) { servico.repasseEm = "histórico demonstrativo"; alterado = true; }
  }
  return alterado;
}
function carregarLocal() {
  try {
    const raw = localStorage.getItem(CHAVE_DB);
    if (!raw) return null;
    const d = JSON.parse(raw);
    return d && typeof d === "object" ? d : null;
  } catch (e) { return null; }
}
function salvarLocal(dados) {
  try { localStorage.setItem(CHAVE_DB, JSON.stringify(dados)); }
  catch (e) { console.warn("Não foi possível salvar no localStorage", e); }
}

/* Corrige apenas os CPFs fictícios antigos do seed, sem sobrescrever dados reais editados. */
function migrarCPFsDemo(dados) {
  const antigos = {
    "prof-carlos": ["412.359.870-05", "529.982.247-25"],
    "prof-maria": ["257.640.118-30", "168.995.350-09"],
    "prof-juliana": ["388.910.442-71", "935.411.347-80"],
    "cli-ana": ["122.583.660-08", "286.649.720-10"],
    "cli-pedro": ["740.221.594-60", "079.477.180-75"],
  };
  let alterado = false;
  for (const lista of [dados?.usuarios?.clientes || [], dados?.usuarios?.profissionais || []]) {
    for (const usuario of lista) {
      const regra = antigos[usuario.id];
      if (regra && usuario.cpf === regra[0]) {
        usuario.cpf = regra[1];
        alterado = true;
      }
    }
  }
  return alterado;
}

/* Atualiza somente os valores originais do seed; preços alterados pelo administrador são preservados. */
function migrarPrecosDemo(dados) {
  const cfg = dados?.config;
  if (!cfg) return false;
  let alterado = false;
  const eraSeedAntigo = Number(cfg.precoResidencial) === 45 && Number(cfg.precoComercial) === 60 && Number(cfg.precoPosObraM2) === 18;
  if (eraSeedAntigo && !cfg.precosVersao) {
    cfg.precoResidencial = 40;
    cfg.precoComercial = 55;
    cfg.precoPosObraM2 = 15;
    cfg.precosVersao = 2;
    alterado = true;
  } else if (!cfg.precosVersao) {
    cfg.precosVersao = 2;
    alterado = true;
  }
  const servicosAntigos = {
    "svc-op1": [265, 289],
    "svc-op2": [1241.6, 1159],
    "svc-aceito": [245, 259],
    "svc-andamento": [180, 189],
    "svc-concluido": [270, 295],
    "svc-avaliado": [450, 336],
  };
  if (!dados.precosDemoVersao && Array.isArray(dados.servicos)) {
    for (const s of dados.servicos) {
      const regra = servicosAntigos[s.id];
      if (regra && Number(s.valor) === regra[0]) {
        s.valor = regra[1];
        alterado = true;
      }
    }
    dados.precosDemoVersao = 2;
    alterado = true;
  }
  return alterado;
}

/* Dá um nome completo ao administrador de demonstração, sem alterar nomes reais. */
function migrarNomeAdminDemo(dados) {
  const admin = (dados?.admin || []).find((u) => u.id === "adm-1");
  if (admin && admin.nome === "Administrador") {
    admin.nome = "Marcos Oliveira";
    return true;
  }
  return false;
}

/* Completa os endereços do seed antigo sem substituir dados editados pelo usuário. */
function migrarEnderecosDemo(dados) {
  const mapa = {
    "Rua das Flores, 123 — Apto 42": { bairro: "Bela Vista", cep: "01310-100" },
    "Rua Augusta, 850": { bairro: "Consolação", cep: "01305-100" },
    "Av. Paulista, 1000 — 8º andar": { bairro: "Bela Vista", cep: "01310-100" },
    "Rua do Mar, 45": { bairro: "Boqueirão", cep: "11700-000" },
  };
  let alterado = false;
  const enderecos = [
    ...(dados?.usuarios?.clientes || []).flatMap((u) => u.enderecos || []),
    ...(dados?.servicos || []).map((s) => s.endereco).filter(Boolean),
  ];
  for (const endereco of enderecos) {
    const regra = mapa[endereco.rua];
    if (!regra) continue;
    if (!endereco.bairro) { endereco.bairro = regra.bairro; alterado = true; }
    if (!endereco.cep) { endereco.cep = regra.cep; alterado = true; }
  }
  return alterado;
}

/* ---------- Utilidades de dados ---------- */
let _seq = 0;
function uid(prefixo) {
  return (prefixo || "id") + Date.now().toString(36) + (_seq++).toString(36);
}

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brlSem = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

function fmtBrl(v) { return brl.format(Number(v) || 0); }
function fmtPct(v) { return (Number(v) || 0).toFixed(1).replace(".", ",") + "%"; }
function hojeISO(offsetDias) {
  const d = new Date();
  d.setDate(d.getDate() + (offsetDias || 0));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function fmtDataCurta(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}
function fmtDataLonga(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" });
}
function agoraHora() {
  return new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}
function inicialNome(nome) {
  return (nome || "?").trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
}
function diasAte(iso) {
  const hoje = new Date(hojeISO() + "T12:00:00");
  const alvo = new Date(iso + "T12:00:00");
  return Math.round((alvo - hoje) / 86400000);
}
function distanciaKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function horaHoras(durMin) {
  const total = Math.max(0, Number(durMin) || 0);
  const horas = Math.floor(total / 60);
  const minutos = total % 60;
  return `${String(horas).padStart(2, "0")}h${String(minutos).padStart(2, "0")}m`;
}
function formatarHorario(hora) {
  const valor = String(hora || "");
  const partes = valor.match(/^(\d{1,2}):(\d{2})$/);
  return partes ? `${String(partes[1]).padStart(2, "0")}h${partes[2]}` : valor;
}
function formatarEndereco(endereco) {
  if (!endereco) return "Endereço não informado";
  const apelido = String(endereco.apelido || "").trim();
  const residencial = /^(minha casa|casa|residencial)$/i.test(apelido);
  const identificador = apelido && !residencial ? `${apelido} — ` : "";
  const partes = [endereco.rua, endereco.bairro, endereco.cidade]
    .map((parte) => String(parte || "").trim())
    .filter(Boolean);
  if (endereco.cep) partes.push(`CEP ${String(endereco.cep).trim()}`);
  return `${identificador}${partes.join(" · ")}`;
}
