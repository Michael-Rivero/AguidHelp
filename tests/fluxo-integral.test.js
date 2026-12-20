"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const servico = {
  id: "svc-banca", tipo: "Residencial", valor: 200, idProfissional: "prof-banca",
  status: "concluido", pagamentoStatus: "confirmado", checkinAt: "2026-12-17 09:00", checkoutAt: "2026-12-17 12:00",
  checklist: [{ tarefa: "Limpeza", feita: true }], evidencias: [],
  avaliacao: null, avaliacaoProfissional: null, operacaoConfirmadaEm: null,
};
const profissional = { id: "prof-banca", nome: "Profissional Banca", saldoDisponivel: 0, extrato: [] };
const dados = { servicos: [servico], usuarios: { profissionais: [profissional] }, logs: [], config: { precoResidencial: 40, precoComercial: 50, precoPosObraM2: 8 } };
let salvamentos = 0;
let app = { innerHTML: "" };
let botaoLote = {};
const contexto = {
  window: { addEventListener() {} },
  DB: { dados: () => dados, dadosBase: () => dados, salvar() { salvamentos++; } },
  $: (seletor) => seletor === "#app" ? app : seletor === "#bPagar" ? botaoLote : null,
  $$: () => [],
  fmtBrl: (valor) => `R$ ${Number(valor).toFixed(2)}`,
  liquidoDe: (s) => s.valor * 0.85,
  valorClienteParaProfissional: (valor) => valor,
  escaparTextoDemo: String,
  hojeISO: () => "2026-12-17",
  agoraHora: () => "13:00",
  uid: () => "log-teste",
  registrarAcaoEquipe: (base, mensagem) => base.logs.push({ msg: mensagem }),
  toast() {}, confirmar: (_texto, acao) => acao(),
};
vm.createContext(contexto);
for (const arquivo of ["views-comuns.js", "views-cliente.js", "views-profissional.js", "views-admin.js", "diarias-servico.js"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../js", arquivo), "utf8"), contexto);
}

const clienteNovo = { id: "cli-banca", nome: "Cliente Banca", status: "pendente" };
contexto.usuarioAtual = () => clienteNovo;
contexto.viewClienteAgendar();
assert.match(app.innerHTML, /Aguarde a aprovação/, "Cliente pendente não pode contratar");
clienteNovo.status = "aprovado";
contexto.usuarioAtual = () => ({ ...clienteNovo, enderecos: [], formasPagamento: [] });
contexto.viewClienteAgendar();
assert.doesNotMatch(app.innerHTML, /Aguarde a aprovação/);

assert.equal(contexto.documentosProfissionalAprovados({ documentos: [] }), false);
assert.equal(contexto.documentosProfissionalAprovados({ documentos: ["RG", "CPF", "Comprovante de residência", "Antecedentes criminais"].map((tipo) => ({ tipo, status: "aprovado" })) }), true);

const pendencias = contexto.pendenciasFinalizacao;
const pronto = contexto.prontoParaRepasse;
assert.deepEqual(Array.from(pendencias(servico)), ["foto de evidência", "avaliação do cliente", "avaliação do profissional"]);
assert.equal(pronto(servico), false);
contexto.viewAdminRepasses();
assert.match(app.innerHTML, /Aguardando validação/);
botaoLote.onclick();
assert.equal(profissional.saldoDisponivel, 0, "Check-out isolado não pode gerar repasse");

servico.evidencias.push({ imagem: "data:image/jpeg;base64,AA" });
servico.avaliacao = { nota: 5 };
servico.avaliacaoProfissional = { nota: 4 };
assert.equal(pronto(servico), false, "Duas avaliações sem Operações não bastam");
contexto.viewAdminRepasses();
botaoLote.onclick();
assert.equal(profissional.saldoDisponivel, 0);

servico.operacaoConfirmadaEm = "2026-12-17 13:00";
assert.equal(pronto(servico), true);
contexto.viewAdminRepasses();
botaoLote.onclick();
assert.equal(profissional.saldoDisponivel, 170);
assert.equal(profissional.extrato.length, 1);
assert.ok(servico.repasseEm);
assert.ok(salvamentos > 0);
contexto.viewAdminRepasses();
botaoLote.onclick();
assert.equal(profissional.saldoDisponivel, 170, "Repetir o lote não pode duplicar o repasse");
console.log("Fluxo de validação e repasse: OK");

const contextoDB = { localStorage: { getItem: () => null }, setTimeout: () => 1, clearTimeout() {} };
vm.createContext(contextoDB);
vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/database.js"), "utf8") + "\nthis.DB = DB;", contextoDB);
contextoDB.DB._dados = dados;
contextoDB.DB.iniciarDemonstracao();
assert.equal(contextoDB.DB.dados(), dados, "Equipe e usuários precisam trabalhar no mesmo cenário");
let gravouEquipe = false;
contextoDB.DB.salvarBase = () => { gravouEquipe = true; };
contextoDB.DB.salvar();
assert.equal(gravouEquipe, true, "Decisões da equipe precisam ser persistidas");

const antigo = { servicos: [{ id: "svc-avaliado", status: "avaliado" }, { id: "svc-op1", status: "oportunidade" }] };
assert.equal(contextoDB.migrarPagamentosDemo(antigo), true);
assert.equal(antigo.servicos[0].repasseEm, "histórico demonstrativo", "Histórico já liquidado não deve voltar ao Financeiro");
assert.equal(antigo.servicos[1].pagamentoStatus, "confirmado", "Oportunidades antigas já passaram pelo pagamento simulado");
