"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

async function main() {
  const local = { servicos: [
    { id: "servico-1", status: "local", evidencias: [] },
    { id: "servico-2", status: "novo", evidencias: [] },
  ] };
  const remote = [{ service_id: "servico-1", data: { id: "servico-1", status: "remoto", evidencias: [{ nome: "foto", imagem: "data:image/jpeg;base64,AA" }] } }];
  const enviados = [];
  const context = {
    window: { DB_CARREGADO: false },
    DB: { _modo: "local", dadosBase: () => local },
    salvarLocal: () => {},
    setTimeout: () => 1,
    clearTimeout: () => {},
    document: {},
  };
  vm.createContext(context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../js/cloud.js"), "utf8") + "\nthis.CLOUD = CLOUD;", context);
  const cloud = context.CLOUD;
  cloud.user = { id: "conta-teste" };
  cloud.client = { from: () => ({
    select: () => ({ eq: async () => ({ data: remote, error: null }) }),
    upsert: async (linhas) => { enviados.push(...linhas); return { error: null }; },
  }) };

  await cloud.pull();
  assert.equal(local.servicos[0].status, "remoto", "O segundo aparelho deve receber o serviço da nuvem");
  assert.equal(enviados.length, 0, "O estado local não deve sobrescrever a nuvem antes da leitura inicial");

  await cloud.push();
  assert.deepEqual(enviados.map((linha) => linha.service_id), ["servico-2"], "Só o serviço novo deve ser enviado");

  local.servicos[0].evidencias.push({ nome: "nova", imagem: "data:image/jpeg;base64,BB" });
  await cloud.push();
  assert.equal(enviados.at(-1).service_id, "servico-1");
  assert.equal(enviados.at(-1).data.evidencias.length, 2);
  console.log("Sincronização de serviços: OK");
}

main().catch((erro) => { console.error(erro); process.exitCode = 1; });
