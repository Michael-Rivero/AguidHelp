# Aguid@Help — contexto completo para IAs

Análise da pasta em 05/10/2026. Este arquivo é um pacote autocontido: primeiro apresenta o contexto verificado e depois reproduz os arquivos textuais do projeto. Pode ser anexado sozinho a uma conversa com outra IA. Para editar ou executar o aplicativo, envie também a pasta/repositório e os recursos binários. Um commit registra o material no Git; seu identificador sozinho não fornece os arquivos a outra IA.

## 1. Objetivo e estágio

Projeto Integrador de Análise e Desenvolvimento de Sistemas, 5º semestre. Marketplace de limpeza residencial, comercial e pós-obra, com Cliente, Profissional e Administrador. Nome de apresentação: Aguid@Help; pasta: AguidHelp. MVP acadêmico demonstrável; integrações e segurança de produção ainda não implementadas. A documentação acadêmica contém campos de integrantes, instituição e orientador a preencher.

Fontes de verdade: código para comportamento atual; documentação acadêmica para proposta e requisitos. As afirmações históricas de testes no documento acadêmico não são resultados de testes executados nesta análise. README organiza cinco agrupamentos de processos, enquanto o modelo acadêmico enumera sete processos; a referência a quatorze telas não equivale à quantidade de rotas do código.

## 2. Arquitetura e mapa de arquivos

Sem framework, gerenciador de pacotes, build ou dependências JS externas declaradas. SPA com scripts clássicos globais, renderização por innerHTML e navegação location.hash. Ordem obrigatória no index.html: database.js, seed.js, ui.js, views-comuns.js, views-cliente.js, views-profissional.js, views-admin.js, app.js.

| Arquivo | Responsabilidade |
| --- | --- |
| index.html | Estrutura, cabeçalho, conteúdo #app, barra inferior, drawer, modais e carregamento dos scripts |
| css/app.css | Tema, componentes, layout responsivo; desktop a partir de 900px e movimento reduzido |
| js/database.js | DB, detecção API, persistência, IDs, datas, moeda, distância |
| js/seed.js | GROW_SEED(), banco inicial com datas relativas ao dia atual |
| js/ui.js | $ (um elemento), $$ (array), modais, confirmação, navegação, cartões e cálculos financeiros |
| js/views-comuns.js | Sessão, login, cadastro, instalação, menus, conta/privacidade, chat e timeline |
| js/views-cliente.js | Agendamento em quatro passos, orçamento, pedidos, avaliação, endereços e pagamentos |
| js/views-profissional.js | Perfil, documentos, mural, execução/checklist, carteira, cursos e mensagens |
| js/views-admin.js | Indicadores, moderação, monitoramento, repasses e configuração |
| js/app.js | ROTAS, TABS, guarda de perfil, restauração de sessão e inicialização |
| manifest.webmanifest | Nome, cores, escopo e instalação standalone/portrait |
| sw.js | Cache aguidhelp-v6, pré-cache, atualização pela rede; ignora /api/ |
| icons/*.png | Ícones 192 e 512 para PWA |
| Documentacao/MODELO_ENTREGA_PI_PREENCHIDO.md | Texto acadêmico, RF01–RF25, planejamento e roteiro de testes |
| Documentacao/MODELO_ENTREGA_PI_PREENCHIDO.docx | Versão Word, não extraída nem comparada nesta análise |
| qr-code-instalar-app.png | Imagem presente e inicialmente não rastreada; destino do QR não verificado |

## 3. Execução e arquivos operacionais

Abrir index.html permite demonstrar a versão local, sujeita ao suporte do navegador a armazenamento em file://; PWA/service worker exige contexto seguro. Servir estaticamente por HTTP local funciona com fallback localStorage quando /api/dados não existe. HTTPS ou localhost são necessários para recursos como instalação/service worker e geolocalização; HTTP pelo IP da rede não garante esses recursos.

Há um servidor PowerShell real na pasta, mas os arquivos abaixo são ignorados pelo Git e não acompanham um clone comum. Seu conteúdo está no apêndice deste pacote:

- server.ps1: servidor TCP sequencial em 0.0.0.0:8933; arquivos estáticos e GET/PUT/OPTIONS /api/dados; banco %LOCALAPPDATA%\AguidHelp\aguidhelp-data.json, escrita por arquivo temporário; erro em server-error.log.
- iniciar-servidor.ps1: roda a cópia %LOCALAPPDATA%\AguidHelp\app\server.ps1; escreve acesso.txt e servidor.log; reinicia após falha com intervalo de cinco segundos.
- abrir-app.bat: espelha pasta para cópia local, tenta regra de firewall, inicia servidor e abre localhost. Caminho de origem fixo do notebook do autor.
- instalar-auto-inicio.bat: copia app, altera registro HKCU para iniciar no login, tenta firewall e inicia servidor.
- desinstalar-auto-inicio.bat: remove entrada de início automático, mantém arquivos.
- tunel-celular.cmd: usa cloudflared.exe em AppData para publicar túnel HTTPS temporário. O executável não integra este pacote; apesar da mensagem do script, o instalador atual não contém download do cloudflared.
- publicar-github.bat: configura Git se necessário, adiciona arquivos, faz commit e push com --force para main. Não executar automaticamente; analisar o impacto antes de qualquer publicação.

Não foi iniciado servidor, alterado firewall/registro ou publicado conteúdo durante a preparação deste contexto.

## 4. Persistência, sessão e contrato API

DB.detectar() faz GET de location.origin + /api/dados quando protocolo começa por http. Se resposta válida contém usuarios, config e servicos array, utiliza modo api; resposta HTTP OK com banco vazio inicializa por carregarLocal() ou GROW_SEED() e salva por PUT. Ausência/erro HTTP leva a modo local.

DB.dados() devolve objeto mutável compartilhado. As telas alteram esse objeto e chamam DB.salvar(), com debounce de 120ms. PUT transmite o banco inteiro como JSON. Falha de rede no PUT salva no localStorage, mas não muda _modo; resposta HTTP de erro não é verificada. Não há sincronização periódica entre clientes, controle de versões ou resolução de concorrência.

localStorage: aguidhelp:db:v1 (banco), aguidhelp:visitado (aviso inicial). sessionStorage: aguidhelp:sessao, objeto {id, perfil}. iniciar() aguarda DB.detectar(), habilita DB_CARREGADO, restaura usuário se ainda existe, registra hashchange e renderiza. DB.resetar() substitui pelo seed; é destrutivo para o banco atual.

API local não tem autenticação e responde CORS *. PUT não valida esquema. A checagem de caminho estático usa GetFullPath e busca '..' no caminho já normalizado, sem garantir confinamento na raiz; requer revisão antes de exposição. Túnel HTTPS expõe também a API. Dados reais do navegador/AppData não foram lidos ou incorporados.

## 5. Modelo de dados

Raiz: versao, criadoEm, config, usuarios:{clientes, profissionais}, admin, servicos, logs.

- config: precoResidencial, precoComercial, precoPosObraM2, comissaoPct (fração), descricaoPlataforma, adicionais [{id,nome,extra}], checklist por categoria e cursos [{id,titulo,desc,nivel,aulas,min}].
- Cliente: id, nome, email, senha, perfil, telefone, cpf, nascimento, emailVerificado, telefoneVerificado, enderecos, formasPagamento, assinaturas. E-mail, telefone e CPF são únicos no cadastro; endereço contém id, apelido, rua, cidade, cep, lat, lng, principal; pagamento guarda tipo/descrição e padrao, sem gateway.
- Profissional: dados cadastrais, status, areas, servicosOferecidos, experiencia, foto, perfilCompleto, competencias, documentos [{tipo,nome,status}], avaliacaoMedia, avaliacoesN, servicosConcluidos, saldoDisponivel, saldoPendente, extrato, selos, localizacao, cursos, biografia, emailVerificado e telefoneVerificado; motivoRecusa quando reprovado.
- Serviço: id, idCliente, nomeCliente, idProfissional, tipo, endereco copiado, data, hora, duracaoMin, comodos, areaM2, adicionais (nomes), valor, status, recorrencia, timeline, checkinAt, checkoutAt, checklist [{tarefa,feita}], evidencias, observacoes, avaliacao e chat.
- Avaliação: nota, comentario e criterios de qualidade, pontualidade e comunicação. Chat: mensagens {de,texto,hora}. Logs: {id,data,msg}.

Seed: dois clientes (Ana/Pedro), três profissionais (Carlos aprovado, Maria em análise, Juliana reprovada), um administrador e seis serviços distribuídos entre oportunidades, aceito, em andamento, concluído e avaliado. Datas são geradas na primeira criação do banco e não avançam automaticamente em banco já salvo. Existem inconsistências cronológicas nas timelines do seed, incluindo data com sufixo T.

## 6. Regras de negócio e jornadas

Preço inicial: residencial R$45/cômodo, comercial R$60/cômodo, pós-obra R$18/m². Adicionais: janelas R$25, armários R$20, geladeira R$15, estofados R$30. calcularOrcamento() soma base e adicionais e arredonda para inteiro; duração e frequência não mudam o preço. Comissão inicial 15%; brutoDe(), comissaoDe() e liquidoDe() usam configuração atual, sem congelar comissão na contratação.

Cliente: tipo → detalhes/endereço/data/frequência → profissional aprovado com área compatível → confirmação/pagamento simulado. confirmarServico() cria status oportunidade e idProfissional escolhido; frequência recorrente acrescenta assinatura, sem gerar pedidos futuros automaticamente.

Cadastro: e-mail válido, telefone celular brasileiro com WhatsApp, CPF válido e único, idade mínima operacional de 18 anos e senha com pelo menos 8 caracteres (maiúscula, minúscula, número e símbolo). Antes de criar a conta, o usuário confirma códigos de seis dígitos do e-mail e do WhatsApp. No MVP local, os códigos são exibidos como demonstração; o envio real exige backend e provedores externos.

Profissional: cadastro pendente → envio de nomes de documentos em_analise → aprovação ou reprovação administrativa. Apenas aprovado vê mural. Mural lista todas as oportunidades, sem filtrar pelo profissional escolhido, região ou categoria. Aceitar muda para aceito e substitui idProfissional; recusar cancela globalmente. Lista de oportunidades é calculada antes da função render, podendo permanecer desatualizada após ações.

Serviço: oportunidade → aceito → em_andamento → concluido → avaliado; cancelado por recusa. Check-in usa GPS para informar distância, mas não bloqueia presença fora do local; fallback manual é simulado. Check-out exige checklist completo, registra horário e aumenta saldoPendente pelo líquido. Evidências registram nomes fictícios de arquivos, sem fotografia real.

Financeiro: admin move saldoPendente para saldoDisponivel e extrato, individualmente ou em lote. Saque PIX é simulado. Cliente avalia concluído e atualiza reputação. Educação oferece conteúdo, vídeo demonstrativo local e quiz; o curso c1 usa `assets/educacao-tecnicas-limpeza.mp4` com poster `assets/educacao-video-poster.png`, e a conclusão exige assistir ao vídeo e acertar o questionário. Não representa integração com plataforma externa de aulas.

## 7. Rotas e requisitos

Rotas públicas: /login e /cadastro; saída: /sair. Prefixo no navegador: #.
Cliente: /cliente/home, /agendar, /pedidos, /enderecos, /pagamentos, /mensagens, /conta e /servico/:id (todos sob /cliente).
Profissional: /profissional/home, /perfil, /documentos, /mural, /servicos, /financeiro, /educacao, /mensagens, /conta e /servico/:id (todos sob /profissional).
Admin: /admin/dashboard, /usuarios, /moderacao, /monitoramento, /repasses e /config (todos sob /admin).
Guardas conferem sessão/perfil no frontend. Rotas de detalhe buscam serviço pelo id e não verificam propriedade do serviço.

RF01–07: perfil, documentos, adesão, mural, execução, financeiro, educação.
RF08–15: conta/endereços, agendamento, seleção, acompanhamento, pagamento, avaliação, orçamento, assinatura.
RF16–21: BI, curadoria, monitoramento, configurações, repasses, checklist.
RF22–25: autenticação, chat, geolocalização, privacidade. Representação no MVP não significa implementação completa do requisito em produção.

Contas demo: ana@demo.com / 1234; carlos@demo.com / 1234; maria@demo.com / 1234; admin@aguidhelp.com / admin123. São credenciais de demonstração já presentes no código. Login rápido chama entrar() por id, sem senha.

## 8. Limitações verificadas e cuidados para continuar

- Senhas em texto simples e autorização apenas no navegador; não adequado a usuários reais.
- Entrada do usuário interpolada em innerHTML sem escape em diversos pontos, inclusive chat; revisar risco de injeção.
- Exportação de conta inclui o objeto do usuário, sem reunir serviços/chat. A exclusão de dados pessoais remove CPF, telefone, senha, endereços, documentos e demais identificadores; serviços relacionados ficam desassociados e preservam apenas o histórico operacional. A conta marcada como excluída não pode fazer login, e o mesmo CPF pode ser cadastrado novamente.
- Monitoramento é listagem com coordenadas e recarga manual; não há mapa integrado, push, WebSocket ou sincronização em tempo real.
- Documentos guardam nomes digitados; pagamento, PIX, suporte e evidências são simulados.
- viewAdminDashboard usa $(...).forEach, mas $ devolve um elemento; ponto provável de erro de execução ao abrir dashboard. Não foi corrigido nesta tarefa.
- Comissão zero é substituída por 15% por uso de ||; preços zero também recebem valores padrão. Alteração de comissão afeta cálculos de serviços antigos.
- Distância no agendamento pode usar localização do próprio profissional quando endereço não muda; não há agenda/disponibilidade ou bloqueio de conflitos.
- Cache v6 e URLs ?v=6 precisam de revisão conjunta ao atualizar recursos; activate remove todos os outros caches da origem, sem filtrar apenas caches do app.
- Scripts operacionais usam caminhos fixos, cópia /MIR, alteração de firewall/registro e push --force; são ferramentas locais que precisam de revisão antes de reutilização.
- Sem suíte automatizada/configuração de testes encontrada. Esta análise foi estática; não confirma os resultados históricos declarados no documento acadêmico.

## 9. Roteiro de validação e evolução

Validar login nos três perfis, guarda de rotas, cadastro, documentos/moderação, orçamento e agendamento, aceite, check-in/fallback, checklist/check-out, avaliação, repasse/saque, chat, educação, exportação e anonimização. Testar persistência após F5 e troca de aba, com e sem API, e falhas HTTP no PUT. Inspecionar celular e desktop, instalação/offline sob contexto seguro e atualização de cache. Testar isoladamente para não apagar banco pessoal.

Evolução proposta na documentação: API real, banco relacional, autenticação JWT, gateway Stripe/Asaas, mapas e push. São propostas, sem implementação presente. Prioridades inferidas da análise: corrigir erros de execução, autorização/propriedade, armazenamento seguro, validação da API, concorrência, regras de contratação e consistência financeira antes de lançamento real.

## 10. Orientação para a IA que recebe este arquivo

Leia o contexto e o apêndice antes de propor mudanças. Responda em português brasileiro. Distinga comportamento implementado, simulação, requisito planejado e hipótese. Preserve a estrutura simples do MVP quando a tarefa não pedir migração. Verifique no repositório atual se o snapshot ainda corresponde aos arquivos; este pacote precisa ser regenerado após alterações. Não execute scripts operacionais só por estarem reproduzidos aqui.

Pedido inicial sugerido: "Leia este contexto do Aguid@Help e seu código completo. Explique a arquitetura, as regras de negócio e as limitações atuais. Depois realize a tarefa que eu solicitar com base no comportamento real, distinguindo recursos simulados dos implementados."

## 11. Apêndice — snapshot integral dos arquivos textuais

As seções seguintes reproduzem UTF-8 dos arquivos da pasta na data da análise. Binários (PNG/DOCX) não estão embutidos. Os arquivos operacionais ignorados estão incluídos como referência textual, mantendo as regras de exclusão do Git.

### Arquivo: .gitignore

````text
# Arquivos operacionais do notebook (nao fazem parte do site)
server.ps1
iniciar-servidor.ps1
*.bat
*.cmd
cloudflared.exe

````

### Arquivo: README.md

````text
# 🧽 Aguid@Help — Marketplace de Limpeza Profissional

Projeto Integrador (Análise e Desenvolvimento de Sistemas — 5º semestre).

Aplicativo **mobile-first responsivo (PWA)** que conecta **clientes** a **profissionais de limpeza**
verificados e qualificados (residencial, comercial e pós-obra), com gestão completa pela **administração**.

> ✅ Instala como app no **Android** ("Adicionar à tela inicial") e funciona em **celular, tablet,
> notebook e desktop**, com a mesma base de código.

---

## 🧭 Os 3 perfis e o fluxo completo (MVP dos 7 processos)

| Perfil | O que faz |
|---|---|
| 🧑‍💼 **Cliente** | Agenda com orçamento instantâneo, escolhe profissional, paga (simulado), acompanha status em tempo real, avalia e assina planos recorrentes |
| 🧑‍🔧 **Profissional** | Monta perfil/competências, envia documentos, acompanha aprovação, aceita oportunidades, faz check-in/out com checklist de qualidade, recebe e saca (PIX) e treina na Aguid@Educação |
| 🛡️ **Administrador** | Dashboard gerencial (BI), curadoria/aprovação de perfis, monitoramento em tempo real, repasses financeiros e configuração de preços/comissões/checklists |

### Requisitos funcionais contemplados (RF01–RF25)

| Área | Requisitos |
|---|---|
| Profissional | RF01 Perfil e competências · RF02 Verificação de segurança · RF03 Status de adesão · RF04 Central de oportunidades · RF05 Check-in/out · RF06 Financeiro e saques · RF07 Aguid@Educação |
| Cliente | RF08 Conta e endereços · RF09 Agendamento · RF10 Seleção de profissionais · RF11 Acompanhamento · RF12 Pagamento · RF13 Avaliação 360° · RF14 Orçamento instantâneo · RF15 Assinatura |
| Admin | RF16 Dashboard BI · RF17 Curadoria · RF18 Monitoramento · RF19 Configuração de negócio · RF20 Repasses · RF21 Checklist de qualidade |
| Transversais | RF22 Autenticação · RF23 Chat interno · RF24 Geolocalização · RF25 LGPD |

### Processos de negócio (conforme organização do professor)

1. **Cadastro e Validação de Identidade** — RF22, RF01, RF02, RF17, RF03, RF08, RF24
2. **Solicitação, Orçamento e Contratação** — RF09, RF14, RF15, RF10, RF12, RF04
3. **Execução e Acompanhamento Operacional** — RF05, RF21, RF11, RF18, RF23
4. **Pós-Serviço, Avaliação e Financeiro** — RF13, RF06, RF20, RF07
5. **Governança, Configuração e Privacidade** — RF19, RF16, RF25

---

## ▶️ Como executar

### Opção 1 — Servidor local (recomendado para testar no telefone)
1. Dê **dois cliques em `abrir-app.bat`** (libera a porta no firewall e abre o navegador em `http://localhost:8933`).
2. Para usar o **celular**: mantenha o celular na **mesma rede Wi-Fi** do PC, abra a janela "AguidHelp - Servidor" e use o endereço `http://IP:8933` exibido.
3. Os dados ficam salvos **neste computador** (pasta `%LOCALAPPDATA%\AguidHelp`) — **sem nuvem e sem custo**.

### Opção 2 — Direto pelo arquivo
1. Abra `index.html` com dois cliques (funciona offline; os dados ficam no navegador via localStorage).

### Opção 3 — No Android como app
1. Abra o app no Chrome do celular, toque no menu ⋮ → **"Adicionar à tela inicial"**.
2. Ele abre em tela cheia como um aplicativo nativo.

---

## 🔑 Contas de demonstração (para a banca)

| Perfil | Usuário | Senha |
|---|---|---|
| 🧑‍💼 Cliente | `ana@demo.com` | `1234` |
| 🧑‍🔧 Profissional aprovado | `carlos@demo.com` | `1234` |
| 🧑‍🔧 Profissional em análise | `maria@demo.com` | `1234` |
| 🛡️ Administrador | `admin@aguidhelp.com` | `admin123` |

> Na tela de login existem botões de **acesso rápido** para entrar em cada perfil com um toque.

### Roteiro de demonstração sugerido
1. **Cliente (Ana)** → Agendar limpeza → escolher tipo/detalhes → ver **orçamento instantâneo** mudar → escolher profissional → pagar.
2. **Profissional (Carlos)** → Mural de oportunidades → aceitar → no serviço agendado fazer **check-in** (geolocalização) → marcar **checklist** → **check-out**.
3. **Cliente (Ana)** → Meus pedidos → avaliar o serviço (⭐).
4. **Profissional (Carlos)** → Financeiro: saldo pendente → solicitar saque PIX.
5. **Admin** → Dashboard (BI) → Moderação: aprovar **Maria Jesus** → Repasses: liberar em lote → Configuração: mudar preço/comissão e ver o efeito no orçamento.
6. **Maria** (após aprovada) → Mural liberado.

---

## 📁 Estrutura do projeto

```
AguidHelp/
├── index.html           # App shell (SPA)
├── manifest.webmanifest # PWA (instalação no Android)
├── sw.js                # Service worker (modo offline)
├── css/app.css          # Estilos mobile-first responsivos
├── js/
│   ├── database.js      # Camada de dados (API local ou localStorage)
│   ├── seed.js          # Dados de demonstração
│   ├── ui.js            # Utilitários de interface
│   ├── views-comuns.js  # Login, cadastro, menu, chat, LGPD
│   ├── views-cliente.js # Telas do cliente
│   ├── views-profissional.js # Telas do profissional
│   ├── views-admin.js   # Telas do administrador
│   └── app.js           # Roteador e inicialização
├── icons/               # Ícones do PWA
├── server.ps1           # Servidor + API de dados local
├── abrir-app.bat        # Lançador do servidor
└── README.md
```

---

## ⚙️ Arquitetura (MVP)

- **Frontend:** HTML + CSS + JavaScript puro (SPA com rotas por hash), **mobile-first** e PWA.
- **Persistência:** o app detecta o servidor local (`/api/dados`) e, se estiver offline, usa `localStorage`.
- **"Backend" simulado:** os dados de demonstração (clientes, profissionais, serviços, avaliações e repasses)
  permitem demonstrar todo o fluxo sem infraestrutura externa.
- **Próximos passos (v2):** API real (Node/Python), banco de dados, gateway de pagamento (Stripe/Asaas),
  Google Maps API e autenticação com JWT — conforme o capítulo 7 do modelo de entrega.

## 🔒 Observações acadêmicas

- Autenticação e pagamentos são **simulados** para fins de demonstração.
- A tela "Minha conta · LGPD" oferece **exportação de dados** e **exclusão de dados pessoais com histórico anonimizado** (RF25), permitindo novo cadastro com o mesmo CPF.
- A geolocalização usa a API nativa do navegador, com **fallback manual** caso o usuário negue a permissão.
````

### Arquivo: index.html

````text
<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
<meta name="theme-color" content="#2563eb" />
<meta name="color-scheme" content="light" />
<meta name="description" content="Aguid@Help — Marketplace de serviços de limpeza profissional: residencial, comercial e pós-obra." />
<title>Aguid@Help · Limpeza profissional</title>
<link rel="manifest" href="manifest.webmanifest" />
<link rel="icon" href="icons/icon-192.png" />
<link rel="stylesheet" href="css/app.css?v=6" />
</head>
<body>
  <div id="toasts" class="toasts" aria-live="polite"></div>

  <!-- Cabeçalho fixo -->
  <header class="topbar" id="topbar" hidden>
    <button class="icon-btn" id="btnMenu" aria-label="Abrir menu" hidden></button>
    <div class="brand">
      <img src="icons/icon-192.png" alt="" class="brand-logo" />
      <div>
        <h1>Aguid<span>@Help</span></h1>
        <p id="topbarSub">Limpeza profissional</p>
      </div>
    </div>
    <div class="topbar-right" id="topbarRight"></div>
  </header>

  <!-- Área de conteúdo (as telas são renderizadas aqui) -->
  <main id="app" class="app" tabindex="-1"></main>

  <!-- Navegação inferior (mobile) -->
  <nav class="tabbar" id="tabbar" hidden aria-label="Navegação principal"></nav>

  <!-- Overlay de menu lateral (mobile) / agendamento / chat -->
  <div class="overlay" id="overlay" hidden></div>
  <aside class="drawer" id="drawer" aria-label="Menu lateral" hidden></aside>

  <!-- Modal genérico -->
  <div class="modal-backdrop" id="modalBackdrop" hidden>
    <div class="modal" id="modalBox" role="dialog" aria-modal="true"></div>
  </div>

  <!-- Confirmação genérica -->
  <div class="modal-backdrop" id="confirmBackdrop" hidden>
    <div class="modal modal-sm" id="confirmBox" role="alertdialog"></div>
  </div>

  <script src="js/database.js?v=6"></script>
  <script src="js/seed.js?v=6"></script>
  <script src="js/ui.js?v=6"></script>
  <script src="js/views-comuns.js?v=6"></script>
  <script src="js/views-cliente.js?v=6"></script>
  <script src="js/views-profissional.js?v=6"></script>
  <script src="js/views-admin.js?v=6"></script>
  <script src="js/app.js?v=6"></script>
</body>
</html>
````

### Arquivo: manifest.webmanifest

````text
{
  "name": "Aguid@Help — Limpeza profissional",
  "short_name": "Aguid@Help",
  "description": "Marketplace de serviços de limpeza profissional: residencial, comercial e pós-obra.",
  "start_url": "./index.html",
  "scope": "./",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#f1f5f9",
  "theme_color": "#2563eb",
  "lang": "pt-BR",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable" }
  ]
}
````

### Arquivo: sw.js

````text
/* Aguid@Help — Service Worker (PWA): instalação offline */
const CACHE = "aguidhelp-v6";
const CACHE_STATIC = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/app.css?v=6",
  "./js/database.js?v=6",
  "./js/seed.js?v=6",
  "./js/ui.js?v=6",
  "./js/views-comuns.js?v=6",
  "./js/views-cliente.js?v=6",
  "./js/views-profissional.js?v=6",
  "./js/views-admin.js?v=6",
  "./js/app.js?v=6",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(CACHE_STATIC)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Nunca intercepta a API de dados (deve alcançar o servidor)
  if (url.pathname.includes("/api/")) return;

  if (e.request.method !== "GET") return;

  e.respondWith(
    caches.match(e.request).then((cached) => {
      const rede = fetch(e.request)
        .then((resp) => {
          if (resp && resp.ok && url.origin === location.origin) {
            const clone = resp.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
          }
          return resp;
        })
        .catch(() => cached);
      return cached || rede;
    })
  );
});
````

### Arquivo: css/app.css

````text
/* ============================================================
   Aguid@Help — Estilos (mobile-first, responsivo)
   ============================================================ */

:root {
  --pri: #2563eb;
  --pri-forte: #1d4ed8;
  --pri-claro: #eff6ff;
  --accent: #0ea5e9;
  --verde: #16a34a;
  --verde-claro: #f0fdf4;
  --vermelho: #ef4444;
  --vermelho-claro: #fef2f2;
  --ambar: #f59e0b;
  --ambar-claro: #fffbeb;
  --roxo: #7c3aed;
  --bg: #f1f5f9;
  --superficie: #ffffff;
  --borda: #e2e8f0;
  --borda-forte: #cbd5e1;
  --texto: #0f172a;
  --texto-suave: #64748b;
  --texto-fraco: #94a3b8;
  --raio: 16px;
  --sombra: 0 10px 30px -18px rgba(15, 23, 42, 0.28);
  --sombra-forte: 0 22px 45px -20px rgba(15, 23, 42, 0.35);
  --tabbar-h: 64px;
  --topbar-h: 60px;
  --conforto-tap: 44px;
}

* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
[hidden] { display: none !important; }
body {
  margin: 0;
  font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, Ubuntu, sans-serif;
  font-size: 15px;
  line-height: 1.5;
  color: var(--texto);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
}
button { font: inherit; cursor: pointer; }
input, select, textarea { font: inherit; }
h1, h2, h3, p { margin: 0; }

/* ---------- Topbar ---------- */
.topbar {
  position: fixed;
  top: 0; left: 0; right: 0;
  height: var(--topbar-h);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--borda);
  z-index: 40;
}
.topbar .icon-btn { flex: 0 0 auto; }
.brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
.brand-logo { width: 38px; height: 38px; border-radius: 11px; }
.brand h1 { font-size: 1.12rem; letter-spacing: -0.02em; white-space: nowrap; }
.brand h1 span { color: var(--pri); }
.brand p { font-size: 0.72rem; color: var(--texto-suave); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.topbar-right { margin-left: auto; display: flex; align-items: center; gap: 8px; }

.icon-btn {
  width: var(--conforto-tap); height: var(--conforto-tap);
  display: inline-grid; place-items: center;
  border: 0; border-radius: 12px;
  background: transparent; color: var(--texto-suave);
  font-size: 1.25rem; line-height: 1;
}
.icon-btn:hover { background: var(--pri-claro); color: var(--pri); }
.avatar {
  width: 38px; height: 38px; border-radius: 50%;
  display: grid; place-items: center;
  background: linear-gradient(140deg, var(--pri), var(--accent));
  color: #fff; font-weight: 700; font-size: 0.95rem;
  border: 2px solid #fff; box-shadow: 0 2px 8px rgba(37,99,235,0.35);
  text-transform: uppercase;
}

/* ---------- App / conteúdo ---------- */
.app {
  padding: calc(var(--topbar-h) + 14px) 14px calc(var(--tabbar-h) + 22px);
  max-width: 1080px;
  margin: 0 auto;
  min-height: 100vh;
}
.app:focus { outline: none; }

/* ---------- Navegação inferior (mobile) ---------- */
.tabbar {
  position: fixed; left: 0; right: 0; bottom: 0;
  height: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  display: flex;
  background: rgba(255,255,255,0.96);
  backdrop-filter: blur(10px);
  border-top: 1px solid var(--borda);
  z-index: 40;
}
.tabbar button {
  flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 2px; border: 0; background: transparent; color: var(--texto-fraco);
  font-size: 0.62rem; font-weight: 600;
}
.tabbar button .tab-icone { font-size: 1.25rem; line-height: 1; }
.tabbar button.ativo { color: var(--pri); }

/* ---------- Cards / layouts ---------- */
.card {
  background: var(--superficie);
  border: 1px solid var(--borda);
  border-radius: var(--raio);
  box-shadow: var(--sombra);
  padding: 16px;
  margin-bottom: 14px;
}
.card-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
.card-head h2 { font-size: 1rem; letter-spacing: -0.01em; }
.card-sub { font-size: 0.76rem; color: var(--texto-suave); margin-top: 2px; }

.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }

/* ---------- KPIs ---------- */
.kpi-card { padding: 14px 16px; }
.kpi-valor { font-size: 1.35rem; font-weight: 800; letter-spacing: -0.03em; }
.kpi-rotulo { font-size: 0.74rem; color: var(--texto-suave); margin-top: 2px; }
.kpi-icone { width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; font-size: 1.15rem; }

/* ---------- Botões ---------- */
.btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: var(--conforto-tap);
  padding: 0 18px;
  border-radius: 13px;
  border: 1px solid transparent;
  font-weight: 700; font-size: 0.92rem;
  transition: transform 0.08s, filter 0.15s, background 0.15s;
  user-select: none;
}
.btn:active { transform: translateY(1px); }
.btn-pri { background: var(--pri); color: #fff; box-shadow: 0 8px 18px -8px rgba(37,99,235,0.6); }
.btn-pri:hover { filter: brightness(1.06); }
.btn-verde { background: var(--verde); color: #fff; box-shadow: 0 8px 18px -8px rgba(22,163,74,0.55); }
.btn-vermelho { background: var(--vermelho); color: #fff; }
.btn-contorno { background: var(--superficie); border-color: var(--borda-forte); color: var(--texto); }
.btn-contorno:hover { border-color: var(--pri); color: var(--pri); }
.btn-ghost { background: transparent; color: var(--pri); }
.btn-sequencia { background: var(--pri-claro); color: var(--pri); }
.btn-sm { min-height: 36px; padding: 0 13px; font-size: 0.84rem; border-radius: 10px; }
.btn-lg { width: 100%; }
[disabled].btn { opacity: 0.55; cursor: not-allowed; }

/* ---------- Formulários ---------- */
.field { display: flex; flex-direction: column; gap: 5px; margin-bottom: 12px; }
.field label { font-size: 0.76rem; font-weight: 600; color: var(--texto-suave); }
.field input, .field select, .field textarea {
  width: 100%;
  min-height: 46px;
  padding: 10px 12px;
  border: 1px solid var(--borda-forte);
  border-radius: 12px;
  background: var(--superficie);
  color: var(--texto);
  font-size: 0.95rem;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.field textarea { min-height: 88px; resize: vertical; }
.field input:focus, .field select:focus, .field textarea:focus {
  outline: none;
  border-color: var(--pri);
  box-shadow: 0 0 0 3px rgba(37,99,235,0.16);
}
.field.dica { font-size: 0.74rem; color: var(--texto-fraco); margin-top: -6px; }

/* ---------- Chips / badges / tags ---------- */
.chip { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 99px; font-size: 0.72rem; font-weight: 700; }
.chip-pri { background: var(--pri-claro); color: var(--pri); }
.chip-verde { background: var(--verde-claro); color: var(--verde); }
.chip-vermelho { background: var(--vermelho-claro); color: var(--vermelho); }
.chip-ambar { background: var(--ambar-claro); color: #b45309; }
.chip-cinza { background: #f1f5f9; color: var(--texto-suave); }
.tag { display: inline-block; padding: 3px 9px; border-radius: 8px; background: #f1f5f9; color: var(--texto-suave); font-size: 0.72rem; font-weight: 600; }

/* ---------- Listas / itens ---------- */
.lista { display: grid; gap: 10px; }
.item {
  display: flex; align-items: center; gap: 12px;
  background: var(--superficie);
  border: 1px solid var(--borda);
  border-radius: 14px;
  padding: 12px;
  cursor: pointer;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.item:hover { border-color: var(--pri); box-shadow: var(--sombra); }
.item.ativo { border-color: var(--pri); box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }
.item-icone { width: 42px; height: 42px; flex: 0 0 42px; border-radius: 12px; display: grid; place-items: center; font-size: 1.2rem; background: var(--pri-claro); }
.item-corpo { flex: 1; min-width: 0; }
.item-titulo { font-weight: 650; font-size: 0.93rem; }
.item-sub { font-size: 0.78rem; color: var(--texto-suave); margin-top: 1px; }
.item-valor { font-weight: 800; font-size: 0.95rem; white-space: nowrap; }
.item-acoes { display: flex; gap: 6px; }

/* ---------- Status / linha do tempo ---------- */
.timeline { display: grid; gap: 0; position: relative; padding-left: 6px; }
.tl-item { display: flex; gap: 12px; padding-bottom: 14px; position: relative; }
.tl-item::before {
  content: ""; position: absolute; left: 8px; top: 22px; bottom: -2px; width: 2px;
  background: var(--borda);
}
.tl-item:last-child::before { display: none; }
.tl-ponto {
  width: 18px; height: 18px; flex: 0 0 18px; border-radius: 50%;
  background: var(--borda); border: 3px solid #fff; box-shadow: 0 0 0 2px var(--borda);
  margin-top: 2px;
}
.tl-item.feito .tl-ponto { background: var(--verde); box-shadow: 0 0 0 2px var(--verde); }
.tl-item.atual .tl-ponto { background: var(--pri); box-shadow: 0 0 0 2px var(--pri); animation: pulsar 1.8s infinite; }
@keyframes pulsar { 0%,100% { box-shadow: 0 0 0 2px var(--pri); } 50% { box-shadow: 0 0 0 6px rgba(37,99,235,0.25); } }
.tl-titulo { font-weight: 650; font-size: 0.88rem; }
.tl-sub { font-size: 0.76rem; color: var(--texto-suave); }

/* ---------- Barra de progresso ---------- */
.barra { height: 8px; border-radius: 99px; background: #e2e8f0; overflow: hidden; }
.barra span { display: block; height: 100%; border-radius: 99px; background: linear-gradient(90deg, var(--pri), var(--accent)); transition: width 0.6s cubic-bezier(0.22,1,0.36,1); }
.barra.verde span { background: linear-gradient(90deg, #22c55e, #16a34a); }

/* ---------- Estrelas / avaliação ---------- */
.estrelas { display: inline-flex; gap: 2px; font-size: 1.15rem; }
.estrelas button { border: 0; background: none; font-size: 1.4rem; padding: 0 2px; color: #cbd5e1; }
.estrelas button.marcada { color: var(--ambar); }

/* ---------- Stepper de agendamento ---------- */
.stepper { display: flex; gap: 6px; margin-bottom: 16px; }
.stepper .passo { flex: 1; height: 6px; border-radius: 99px; background: #e2e8f0; }
.stepper .passo.on { background: var(--pri); }
.stepper .passo.ok { background: var(--verde); }

/* ---------- Tabelas (admin) ---------- */
.tabela { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.tabela th { text-align: left; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; color: var(--texto-fraco); padding: 8px 10px; border-bottom: 1px solid var(--borda); }
.tabela td { padding: 10px; border-bottom: 1px solid var(--borda); vertical-align: middle; }
.tabela tr:last-child td { border-bottom: 0; }
.tabela .acoes { display: flex; gap: 6px; justify-content: flex-end; }

/* ---------- Chat ---------- */
.chat-box { display: grid; gap: 8px; max-height: 320px; overflow-y: auto; padding: 6px 2px; }
.msg { max-width: 78%; padding: 9px 12px; border-radius: 14px; font-size: 0.86rem; }
.msg.minha { background: var(--pri); color: #fff; border-bottom-right-radius: 4px; justify-self: end; }
.msg.deles { background: #f1f5f9; border-bottom-left-radius: 4px; justify-self: start; }
.msg .mt { display: block; font-size: 0.68rem; opacity: 0.65; margin-top: 3px; }

/* ---------- Modal ---------- */
.modal-backdrop {
  position: fixed; inset: 0; background: rgba(15,23,42,0.5);
  display: grid; place-items: center; z-index: 60; padding: 18px;
  backdrop-filter: blur(2px);
}
.modal {
  width: min(520px, 100%);
  max-height: 86vh; overflow-y: auto;
  background: var(--superficie);
  border-radius: 20px;
  box-shadow: var(--sombra-forte);
  padding: 20px;
}
.modal-sm { width: min(400px, 100%); }
.modal h3 { font-size: 1.05rem; margin-bottom: 12px; }
.modal-acoes { display: flex; gap: 10px; justify-content: flex-end; margin-top: 16px; flex-wrap: wrap; }

/* ---------- Drawer (menu lateral mobile) ---------- */
.overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.45); z-index: 50; }
.drawer {
  position: fixed; top: 0; left: 0; bottom: 0; width: min(300px, 82vw);
  background: var(--superficie); z-index: 51;
  padding: 18px 12px;
  overflow-y: auto;
  box-shadow: var(--sombra-forte);
}
.drawer .menu-item {
  display: flex; align-items: center; gap: 12px;
  width: 100%; padding: 12px 12px; border: 0; border-radius: 12px;
  background: transparent; color: var(--texto); font-weight: 600; font-size: 0.92rem;
  text-align: left;
}
.drawer .menu-item:hover { background: var(--pri-claro); color: var(--pri); }
.drawer .menu-item.painel { color: var(--texto-suave); font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; padding: 14px 12px 6px; }

/* ---------- Toasts ---------- */
.toasts { position: fixed; top: calc(var(--topbar-h) + 8px); left: 50%; transform: translateX(-50%); z-index: 80; display: grid; gap: 8px; width: min(420px, 92vw); }
.toast {
  background: #0f172a; color: #fff; padding: 12px 16px; border-radius: 14px;
  font-size: 0.86rem; font-weight: 600; box-shadow: var(--sombra-forte);
  display: flex; gap: 10px; align-items: center;
  animation: entrar 0.25s ease;
}
.toast.ok { background: var(--verde); }
.toast.erro { background: var(--vermelho); }
@keyframes entrar { from { opacity: 0; transform: translateY(-8px); } }

/* ---------- Diversos ---------- */
.vazio { text-align: center; color: var(--texto-fraco); padding: 26px 12px; font-size: 0.88rem; }
.hero { background: linear-gradient(140deg, var(--pri), var(--accent)); color: #fff; border-radius: 20px; padding: 20px; margin-bottom: 16px; box-shadow: 0 18px 34px -18px rgba(37,99,235,0.6); }
.hero h2 { font-size: 1.25rem; letter-spacing: -0.02em; }
.hero p { opacity: 0.9; font-size: 0.86rem; margin-top: 4px; }
.montante { font-variant-numeric: tabular-nums; }
.pos { color: var(--verde); }
.neg { color: var(--vermelho); }
.linha { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; }
.linha + .linha { border-top: 1px dashed var(--borda); }
.secao-titulo { font-size: 0.78rem; font-weight: 800; text-transform: uppercase; letter-spacing: 0.06em; color: var(--texto-suave); margin: 18px 0 10px; }
.avatar-grande { width: 64px; height: 64px; border-radius: 50%; display: grid; place-items: center; background: linear-gradient(140deg, var(--pri), var(--accent)); color: #fff; font-size: 1.5rem; font-weight: 800; border: 3px solid #fff; box-shadow: 0 8px 20px -8px rgba(37,99,235,0.6); }
.centro { text-align: center; }
.flex { display: flex; align-items: center; gap: 10px; }
.flex-between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.flex-col { display: flex; flex-direction: column; gap: 10px; }
.scroll-x { overflow-x: auto; }
.mini-grafico { display: flex; align-items: flex-end; gap: 6px; height: 90px; padding-top: 8px; }
.mini-grafico .col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
.mini-grafico .b { width: 100%; border-radius: 6px 6px 0 0; background: linear-gradient(180deg, var(--pri), var(--accent)); min-height: 2px; }
.mini-grafico .r { font-size: 0.62rem; color: var(--texto-fraco); }

/* ---------- Telas destacadas (checklist/upload) ---------- */
.checklist-item { display: flex; align-items: center; gap: 10px; padding: 10px; border-radius: 12px; border: 1px solid var(--borda); margin-bottom: 8px; background: var(--superficie); }
.checklist-item .chk { width: 22px; height: 22px; }
.doc-item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1px dashed var(--borda-forte); border-radius: 12px; margin-bottom: 8px; background: var(--superficie); }
.doc-item .nome { flex: 1; font-size: 0.88rem; font-weight: 600; }
.doc-item .status { font-size: 0.72rem; font-weight: 700; }

/* ---------- Login ---------- */
.login-wrap { max-width: 420px; margin: 30px auto 0; width: 100%; }
.papel-btn { min-width: 0; overflow-wrap: anywhere; }
.demo-btn { overflow-wrap: anywhere; }
.login-logo { width: 72px; height: 72px; border-radius: 20px; margin-bottom: 6px; }
.login-papel { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 14px 0; }
.papel-btn { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 12px 6px; border-radius: 14px; border: 2px solid var(--borda); background: var(--superficie); font-weight: 700; font-size: 0.78rem; color: var(--texto-suave); }
.papel-btn.ativo { border-color: var(--pri); background: var(--pri-claro); color: var(--pri); }
.papel-btn .em { font-size: 1.4rem; }
.demo-btn { width: 100%; text-align: left; padding: 10px 12px; border: 1px solid var(--borda); border-radius: 12px; background: var(--superficie); margin-bottom: 8px; }
.demo-btn b { display: block; font-size: 0.88rem; }
.demo-btn span { font-size: 0.74rem; color: var(--texto-suave); }

/* ---------- Aviso ---------- */
.aviso { display: flex; gap: 10px; padding: 12px 14px; border-radius: 13px; font-size: 0.84rem; margin-bottom: 12px; }
.aviso-info { background: var(--pri-claro); color: #1e40af; }
.aviso-alerta { background: var(--ambar-claro); color: #92400e; }
.aviso-erro { background: var(--vermelho-claro); color: var(--vermelho); }
.aviso-ok { background: var(--verde-claro); color: #166534; }

/* ---------- Desktop (>= 900px) ---------- */
@media (min-width: 900px) {
  :root { --tabbar-h: 0px; }
  .tabbar { display: none; }
  .app { padding-left: 20px; padding-right: 20px; }
  .grid-2 { grid-template-columns: repeat(2, 1fr); }
  .grid-3 { grid-template-columns: repeat(3, 1fr); }
  .menu-cards { grid-template-columns: repeat(4, minmax(0,1fr)); }
}

/* ---------- Redução de movimento ---------- */
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
}
````

### Arquivo: js/database.js

````text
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
          console.info("[AguidHelp] Dados carregados da API do notebook.");
          return;
        }
        // API respondeu mas ainda não há banco: cria o seed e salva no notebook
        // (migra dados antigos do localStorage, se existirem)
        this._modo = "api";
        this._dados = carregarLocal() || GROW_SEED();
        await this._salvarAgora();
        console.info("[AguidHelp] Banco inicial criado no notebook via API.");
        return;
      }
    } catch (e) { /* servidor indisponível → localStorage */ }
    this._modo = "local";
    this._dados = carregarLocal();
    console.info("[AguidHelp] Dados carregados do localStorage (offline).");
  },

  /* Retorna os dados (inicia com seed se vazio) */
  dados() {
    if (!this._dados) this._dados = carregarLocal() || GROW_SEED();
    return this._dados;
  },

  /* Salva com debounce; se API, envia; senão grava no localStorage */
  salvar() {
    if (this._syncTimer) clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => this._salvarAgora(), 120);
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
    this.salvar();
    return this._dados;
  },
};

/* ---------- localStorage ---------- */
const CHAVE_DB = "aguidhelp:db:v1";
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
  return durMin >= 60 ? (durMin / 60).toFixed(1).replace(".", ",") + "h" : durMin + " min";
}
````

### Arquivo: js/seed.js

````text
"use strict";

/* ============================================================
   Aguid@Help — Dados de demonstração (seed)
   Datas relativas ao dia atual para o MVP parecer "vivo".
   ============================================================ */

function GROW_SEED() {
  const hoje = hojeISO(0);
  const ontem = hojeISO(-1);
  const amanha = hojeISO(1);
  const d2 = hojeISO(2);
  const d6 = hojeISO(6);
  const d10 = hojeISO(-10);
  const hAgora = agoraHora();

  /* ---------- Configuração do negócio (RF19) ---------- */
  const config = {
    precoResidencial: 45,      // por cômodo
    precoComercial: 60,        // por cômodo
    precoPosObraM2: 18,        // por m²
    comissaoPct: 0.15,
    descricaoPlataforma: "Marketplace de limpeza profissional: residencial, comercial e pós-obra.",
    adicionais: [
      { id: "win", nome: "Limpeza de janelas", extra: 25 },
      { id: "arm", nome: "Interior de armários", extra: 20 },
      { id: "gel", nome: "Limpeza de geladeira", extra: 15 },
      { id: "est", nome: "Aspiração de estofados", extra: 30 },
    ],
    checklist: {
      "Residencial": [
        "Varrer e passar pano nos pisos",
        "Limpar banheiros (pia, vaso e box)",
        "Limpar cozinha e pia",
        "Passar pano nos móveis e organizar",
        "Recolher o lixo",
      ],
      "Comercial": [
        "Limpar recepção e mesa de atendimento",
        "Varrer e passar pano no escritório",
        "Limpar banheiros",
        "Esvaziar lixeiras",
        "Repor insumos (toalha, papel)",
      ],
      "Pós-obra": [
        "Remover poeira de pisos e paredes",
        "Limpar vidros e esquadrias",
        "Aspirar carpetes e pisos",
        "Limpar rejuntes, cubas e bancadas",
        "Polimento final e inspeção",
      ],
    },
    cursos: [
      { id: "c1", titulo: "Fundamentos de limpeza profissional", desc: "Produtos, panos, diluições e boas práticas para cada superfície.", nivel: "Básico", aulas: 3, min: 12 },
      { id: "c2", titulo: "Faxina residencial e comercial na prática", desc: "Rotina de trabalho, checklist e organização do atendimento.", nivel: "Intermediário", aulas: 4, min: 18 },
      { id: "c3", titulo: "Pós-obra: como entregar um padrão impecável", desc: "Técnicas específicas para limpeza pesada e finalização.", nivel: "Avançado", aulas: 5, min: 22 },
      { id: "c4", titulo: "Atendimento, postura e segurança no local", desc: "Como se apresentar, se comunicar e agir com segurança.", nivel: "Básico", aulas: 2, min: 9 },
    ],
  };

  /* ---------- Profissionais (Prestadores) ---------- */
  const profissionais = [
    {
      id: "prof-carlos", nome: "Carlos Lima", email: "carlos@demo.com", senha: "1234", perfil: "profissional",
      telefone: "(11) 98811-2233", cpf: "412.359.870-05", nascimento: "1992-04-18",
      status: "aprovado",
      areas: ["Residencial", "Comercial"],
      servicosOferecidos: ["Faxina simples", "Faxina pesada", "Limpeza pós-obra"],
      experiencia: "10 anos de experiência com limpeza residencial e comercial. Especialista em pós-obra e atendimento a escritórios.",
      foto: null, perfilCompleto: 92,
      competencias: { "Residencial": 95, "Comercial": 85, "Pós-obra": 80 },
      documentos: [
        { tipo: "RG", nome: "rg-carlos.pdf", status: "aprovado" },
        { tipo: "CPF", nome: "cpf-carlos.pdf", status: "aprovado" },
        { tipo: "Comprovante de residência", nome: "comprovante-carlos.pdf", status: "aprovado" },
        { tipo: "Antecedentes criminais", nome: "antecedentes-carlos.pdf", status: "aprovado" },
      ],
      avaliacaoMedia: 4.8, avaliacoesN: 41, servicosConcluidos: 37,
      saldoDisponivel: 486.5, saldoPendente: 231.2,
      extrato: [
        { data: d10, desc: "Faxina residencial — Sra. Ana", valor: 382.5 },
        { data: ontem, desc: "Limpeza comercial — Escritório Vetor", valor: 544 },
        { data: ontem, desc: "Saque via PIX solicitado", valor: -500 },
      ],
      selos: ["Perfil verificado", "Qualificado Aguid"],
      localizacao: { lat: -23.5613, lng: -46.6559, cidade: "São Paulo - SP" },
      cursos: [
        { idCurso: "c1", progresso: 100, concluido: true },
        { idCurso: "c2", progresso: 66, concluido: false },
        { idCurso: "c4", progresso: 100, concluido: true },
      ],
      biografia: "Profissional dedicado, pontual e com foco na satisfação do cliente.",
    },
    {
      id: "prof-maria", nome: "Maria Jesus", email: "maria@demo.com", senha: "1234", perfil: "profissional",
      telefone: "(11) 97722-3344", cpf: "257.640.118-30", nascimento: "1988-11-02",
      status: "em_analise",
      areas: ["Residencial"],
      servicosOferecidos: ["Faxina simples", "Passadoria"],
      experiencia: "6 anos como diarista em residências. Cursando o módulo de qualificação Aguid.",
      foto: null, perfilCompleto: 78,
      competencias: { "Residencial": 88, "Comercial": 50, "Pós-obra": 30 },
      documentos: [
        { tipo: "RG", nome: "rg-maria.pdf", status: "aprovado" },
        { tipo: "CPF", nome: "cpf-maria.pdf", status: "aprovado" },
        { tipo: "Comprovante de residência", nome: "comprovante-maria.pdf", status: "em_analise" },
        { tipo: "Antecedentes criminais", nome: "antecedentes-maria.pdf", status: "pendente" },
      ],
      avaliacaoMedia: 0, avaliacoesN: 0, servicosConcluidos: 0,
      saldoDisponivel: 0, saldoPendente: 0,
      extrato: [],
      selos: [],
      localizacao: { lat: -23.5505, lng: -46.6333, cidade: "São Paulo - SP" },
      cursos: [],
      biografia: "",
    },
    {
      id: "prof-juliana", nome: "Juliana Rocha", email: "juliana@demo.com", senha: "1234", perfil: "profissional",
      telefone: "(11) 96611-2211", cpf: "388.910.442-71", nascimento: "1995-06-27",
      status: "reprovado",
      areas: ["Residencial"],
      servicosOferecidos: ["Faxina simples"],
      experiencia: "2 anos de experiência.",
      foto: null, perfilCompleto: 60,
      competencias: { "Residencial": 70, "Comercial": 40, "Pós-obra": 20 },
      documentos: [
        { tipo: "RG", nome: "rg-juliana.pdf", status: "aprovado" },
        { tipo: "CPF", nome: "cpf-juliana.pdf", status: "aprovado" },
        { tipo: "Antecedentes criminais", nome: "antecedentes-juliana.pdf", status: "recusado" },
      ],
      avaliacaoMedia: 0, avaliacoesN: 0, servicosConcluidos: 0,
      saldoDisponivel: 0, saldoPendente: 0,
      extrato: [],
      selos: [],
      localizacao: { lat: -23.5700, lng: -46.6400, cidade: "São Paulo - SP" },
      cursos: [],
      biografia: "",
      motivoRecusa: "Certidão de antecedentes criminais não enviada em até 7 dias.",
    },
  ];

  /* ---------- Cliente (Contratante) ---------- */
  const clientes = [
    {
      id: "cli-ana", nome: "Ana Souza", email: "ana@demo.com", senha: "1234", perfil: "cliente",
      telefone: "(11) 99912-8877", cpf: "122.583.660-08", nascimento: "1990-02-14",
      enderecos: [
        { id: "end1", apelido: "Minha casa", rua: "Rua das Flores, 123 — Apto 42", cidade: "São Paulo - SP", cep: "01310-100", lat: -23.5613, lng: -46.6559, principal: true },
        { id: "end2", apelido: "Escritório Vetor", rua: "Av. Paulista, 1000 — 8º andar", cidade: "São Paulo - SP", cep: "01310-100", lat: -23.5629, lng: -46.6544, principal: false },
        { id: "end3", apelido: "Casa da praia", rua: "Rua do Mar, 45", cidade: "Praia Grande - SP", cep: "11700-000", lat: -24.0060, lng: -46.4021, principal: false },
      ],
      formasPagamento: [
        { id: "pg1", tipo: "PIX", desc: "chave: * 999 * 12258366008", padrao: true },
        { id: "pg2", tipo: "Cartão de crédito", desc: "Visa •••• 4431", padrao: false },
      ],
      assinaturas: [
        { id: "ass1", tipo: "Residencial", frequencia: "Semanal", valor: 405, ativa: true },
      ],
    },
    {
      id: "cli-pedro", nome: "Pedro Martins", email: "pedro@demo.com", senha: "1234", perfil: "cliente",
      telefone: "(11) 98877-5522", cpf: "740.221.594-60", nascimento: "1985-09-30",
      enderecos: [
        { id: "endp1", apelido: "Consultório", rua: "Rua Augusta, 850", cidade: "São Paulo - SP", cep: "01305-100", lat: -23.5560, lng: -46.6550, principal: true },
      ],
      formasPagamento: [
        { id: "pgp1", tipo: "PIX", desc: "chave: pedro.martins@email.com", padrao: true },
      ],
      assinaturas: [],
    },
  ];

  /* ---------- Serviços ---------- */
  const servicos = [
    // Oportunidade aberta (para o mural do profissional)
    {
      id: "svc-op1", idCliente: "cli-pedro", nomeCliente: "Pedro Martins", idProfissional: null,
      tipo: "Comercial", endereco: { apelido: "Consultório", rua: "Rua Augusta, 850", cidade: "São Paulo - SP", lat: -23.5560, lng: -46.6550 },
      data: amanha, hora: "14:00", duracaoMin: 180, comodos: 4, areaM2: null,
      adicionais: ["Limpeza de janelas"],
      valor: 265, status: "oportunidade", recorrencia: "unica",
      timeline: [{ status: "oportunidade", data: hoje, hora: "09:12" }],
      checkinAt: null, checkoutAt: null, checklist: [], evidencias: [], observacoes: "",
      avaliacao: null, chat: [],
    },
    {
      id: "svc-op2", idCliente: "cli-ana", nomeCliente: "Ana Souza", idProfissional: null,
      tipo: "Pós-obra", endereco: { apelido: "Minha casa", rua: "Rua das Flores, 123 — Apto 42", cidade: "São Paulo - SP", lat: -23.5613, lng: -46.6559 },
      data: d6, hora: "08:30", duracaoMin: 360, comodos: null, areaM2: 62,
      adicionais: ["Limpeza de janelas", "Aspiração de estofados"],
      valor: 1241.6, status: "oportunidade", recorrencia: "unica",
      timeline: [{ status: "oportunidade", data: hoje, hora: "10:05" }],
      checkinAt: null, checkoutAt: null, checklist: [], evidencias: [], observacoes: "Imóvel recém-pintado, muita poeira fina.",
      avaliacao: null, chat: [],
    },
    // Aceito (agendado)
    {
      id: "svc-aceito", idCliente: "cli-ana", nomeCliente: "Ana Souza", idProfissional: "prof-carlos",
      tipo: "Residencial", endereco: { apelido: "Minha casa", rua: "Rua das Flores, 123 — Apto 42", cidade: "São Paulo - SP", lat: -23.5613, lng: -46.6559 },
      data: amanha, hora: "09:00", duracaoMin: 240, comodos: 5, areaM2: null,
      adicionais: ["Interior de armários"],
      valor: 245, status: "aceito", recorrencia: "unica",
      timeline: [{ status: "aceito", data: hoje, hora: "08:40" }],
      checkinAt: null, checkoutAt: null, checklist: [], evidencias: [], observacoes: "Chave com a portaria.",
      avaliacao: null, chat: [{ de: "cliente", texto: "Bom dia, Carlos! A chave está com a portaria. 🙏", hora: "08:45" }],
    },
    // Em andamento hoje
    {
      id: "svc-andamento", idCliente: "cli-ana", nomeCliente: "Ana Souza", idProfissional: "prof-carlos",
      tipo: "Residencial", endereco: { apelido: "Escritório Vetor", rua: "Av. Paulista, 1000 — 8º andar", cidade: "São Paulo - SP", lat: -23.5629, lng: -46.6544 },
      data: hoje, hora: "13:00", duracaoMin: 240, comodos: 4, areaM2: null,
      adicionais: [],
      valor: 180, status: "em_andamento", recorrencia: "quinzenal",
      timeline: [{ status: "aceito", data: ontem, hora: "16:20" }, { status: "em_andamento", data: hoje, hora: "13:02" }],
      checkinAt: `${hoje} 13:02`, checkoutAt: null,
      checklist: [ { tarefa: "Varrer e passar pano nos pisos", feita: true }, { tarefa: "Limpar banheiros (pia, vaso e box)", feita: true }, { tarefa: "Limpar cozinha e pia", feita: false }, { tarefa: "Passar pano nos móveis e organizar", feita: false }, { tarefa: "Recolher o lixo", feita: false } ],
      evidencias: [], observacoes: "",
      avaliacao: null,
      chat: [{ de: "profissional", texto: "Cheguei e já iniciei a limpeza. 👍", hora: "13:05" }, { de: "cliente", texto: "Perfeito, obrigada!", hora: "13:10" }],
    },
    // Concluído (aguardando avaliação)
    {
      id: "svc-concluido", idCliente: "cli-pedro", nomeCliente: "Pedro Martins", idProfissional: "prof-carlos",
      tipo: "Comercial", endereco: { apelido: "Consultório", rua: "Rua Augusta, 850", cidade: "São Paulo - SP", lat: -23.5560, lng: -46.6550 },
      data: ontem, hora: "18:00", duracaoMin: 180, comodos: 4, areaM2: null,
      adicionais: ["Aspiração de estofados"],
      valor: 270, status: "concluido", recorrencia: "unica",
      timeline: [{ status: "aceito", data: d2, hora: "11:00" }, { status: "em_andamento", data: ontem, hora: "18:05" }, { status: "concluido", data: ontem, hora: "21:10" }],
      checkinAt: `${ontem} 18:05`, checkoutAt: `${ontem} 21:10`,
      checklist: [
        { tarefa: "Limpar recepção e mesa de atendimento", feita: true },
        { tarefa: "Varrer e passar pano no escritório", feita: true },
        { tarefa: "Limpar banheiros", feita: true },
        { tarefa: "Esvaziar lixeiras", feita: true },
        { tarefa: "Repor insumos (toalha, papel)", feita: true },
      ],
      evidencias: [], observacoes: "",
      avaliacao: null,
      chat: [],
    },
    // Avaliado (histórico)
    {
      id: "svc-avaliado", idCliente: "cli-ana", nomeCliente: "Ana Souza", idProfissional: "prof-carlos",
      tipo: "Residencial", endereco: { apelido: "Minha casa", rua: "Rua das Flores, 123 — Apto 42", cidade: "São Paulo - SP", lat: -23.5613, lng: -46.6559 },
      data: d10, hora: "09:00", duracaoMin: 300, comodos: 6, areaM2: null,
      adicionais: ["Limpeza de janelas", "Interior de armários"],
      valor: 450, status: "avaliado", recorrencia: "unica",
      timeline: [{ status: "aceito", data: d6 + "T", hora: "" }, { status: "concluido", data: d10, hora: "14:00" }],
      checkinAt: `${d10} 09:05`, checkoutAt: `${d10} 14:10`,
      checklist: [],
      evidencias: [], observacoes: "",
      avaliacao: { nota: 5, comentario: "Carlos é excelente! Pontual, caprichoso e muito educado.", criterios: { qualidade: 5, pontualidade: 5, comunicacao: 5 } },
      chat: [],
    },
  ];

  return {
    versao: "1.0.0",
    criadoEm: new Date().toISOString(),
    config,
    usuarios: { clientes, profissionais },
    admin: [{ id: "adm-1", nome: "Administrador", email: "admin@aguidhelp.com", senha: "admin123", perfil: "admin" }],
    servicos,
    logs: [
      { id: uid("log"), data: `${hoje} ${agoraHora()}`, msg: "Novo serviço de pós-obra disponibilizado como oportunidade." },
      { id: uid("log"), data: `${hoje} ${agoraHora()}`, msg: "Cadastro de Maria Jesus enviado para análise." },
      { id: uid("log"), data: `${ontem} 18:20`, msg: "Serviço concluído (Consultório) — aguardando avaliação do cliente." },
    ],
  };
}
````

### Arquivo: js/ui.js

````text
"use strict";

/* ============================================================
   Aguid@Help — Utilitários de interface
   ============================================================ */

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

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
  d.innerHTML = (extraHtml || "") + itens.map((it) =>
    `<button class="menu-item" data-goto="${it.hash}">${it.icone} ${it.label}</button>`).join("");
  d.querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => { fecharDrawer(); navegar(b.dataset.goto); });
  $("#overlay").hidden = false;
  $("#overlay").style.display = "block";
  d.hidden = false;
  d.style.display = "block";
}
function fecharDrawer() {
  $("#overlay").hidden = true;
  $("#overlay").style.display = "none";
  $("#drawer").hidden = true;
  $("#drawer").style.display = "none";
}
$("#overlay").addEventListener("click", fecharDrawer);
$("#btnMenu").addEventListener("click", () => renderDrawer(MENU_ITENS_SESSAO, DRAWER_EXTRA));

/* ---------- Cartão de serviço (reuso) ---------- */
function cardServico(s) {
  const temProf = s.idProfissional;
  const sub = `${s.tipo} · ${s.endereco.apelido || s.endereco.rua}`;
  return `
  <div class="item" data-servico="${s.id}">
    <span class="item-icone">🧼</span>
    <div class="item-corpo">
      <div class="item-titulo">${s.tipo} — ${fmtDataCurta(s.data)} às ${s.hora}</div>
      <div class="item-sub">${sub}${temProf ? " · " + nomeProfissional(temProf) : ""}</div>
      <div style="margin-top:5px">${chipStatus(s.status)}</div>
    </div>
    <div class="item-valor montante">${fmtBrl(s.valor)}</div>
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
function brutoDe(s) { return Number(s.valor) || 0; }
function comissaoDe(s) { return brutoDe(s) * (DB.dados().config.comissaoPct || 0.15); }
function liquidoDe(s) { return brutoDe(s) - comissaoDe(s); }
````

### Arquivo: js/views-comuns.js

````text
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

const ICONES = {
  home: "🏠", agenda: "📅", agendar: "➕", mural: "🗂️", servico: "🧽",
  financeiro: "💰", educacao: "🎓", perfil: "👤", enderecos: "📍",
  pagamentos: "💳", mensagens: "💬", admin: "🛡️", moderacao: "🔎",
  monitor: "🛰️", config: "⚙️", repasses: "🔄", sair: "🚪",
};

/* ---------- Login ---------- */
function viewLogin() {
  const app = $("#app");
  sessao = null;
  limparSessao();
  app.innerHTML = `
    <div class="login-wrap centro">
      <img src="icons/icon-192.png" alt="" class="login-logo" />
      <h1 style="font-size:1.7rem;letter-spacing:-0.03em">Aguid<span style="color:var(--pri)">@Help</span></h1>
      <p style="color:var(--texto-suave);font-size:0.9rem">Marketplace de limpeza profissional</p>

      <div class="login-papel">
        <button class="papel-btn ativo" data-papel="cliente"><span class="em">🧑‍💼</span>Cliente</button>
        <button class="papel-btn" data-papel="profissional"><span class="em">🧑‍🔧</span>Profissional</button>
        <button class="papel-btn" data-papel="admin"><span class="em">🛡️</span>Admin</button>
      </div>

      <div class="card" style="text-align:left">
        <h3 id="loginTitulo">Entrar como Cliente</h3>
        <div class="field">
          <label for="lEmail">E-mail</label>
          <input id="lEmail" type="email" placeholder="voce@email.com" autocomplete="username" />
        </div>
        <div class="field">
          <label for="lSenha">Senha</label>
          <input id="lSenha" type="password" placeholder="••••" autocomplete="current-password" />
        </div>
        <button class="btn btn-pri btn-lg" id="btnLogin">Entrar</button>
        <p style="text-align:center;font-size:0.8rem;margin-top:10px">
          Não tem conta? <a href="#/cadastro" style="color:var(--pri);font-weight:700">Criar cadastro</a>
        </p>
      </div>

      <div class="card" style="text-align:left">
        <p class="card-sub" style="margin-bottom:10px"><b>Acesso rápido de demonstração</b> (banca)</p>
        <button class="demo-btn" data-demo="ana"><b>🧑‍💼 Ana Souza — Cliente</b><span>ana@demo.com · senha 1234</span></button>
        <button class="demo-btn" data-demo="carlos"><b>🧑‍🔧 Carlos Lima — Profissional aprovado</b><span>carlos@demo.com · senha 1234</span></button>
        <button class="demo-btn" data-demo="maria"><b>🧑‍🔧 Maria Jesus — Profissional em análise</b><span>maria@demo.com · senha 1234</span></button>
        <button class="demo-btn" data-demo="admin"><b>🛡️ Administrador</b><span>admin@aguidhelp.com · senha admin123</span></button>
      </div>

      <p style="font-size:0.72rem;color:var(--texto-fraco);margin-top:14px">
        Projeto Integrador · Análise e Desenvolvimento de Sistemas · MVP de demonstração
      </p>

      <button class="btn btn-contorno btn-lg" id="btnInstalar" style="margin-top:10px">📲 Instalar o aplicativo</button>
    </div>`;

  let papel = "cliente";
  $$(".papel-btn").forEach((b) => b.onclick = () => {
    $$(".papel-btn").forEach((x) => x.classList.remove("ativo"));
    b.classList.add("ativo");
    papel = b.dataset.papel;
    $("#loginTitulo").textContent = papel === "cliente" ? "Entrar como Cliente" : papel === "profissional" ? "Entrar como Profissional" : "Entrar como Administrador";
  });

  $("#btnLogin").onclick = () => autenticar($("#lEmail").value.trim(), $("#lSenha").value, papel);
  $("#btnInstalar").onclick = () => promptInstalar();
  $$(".demo-btn").forEach((b) => b.onclick = () => {
    const mapa = {
      ana: ["cli-ana", "cliente"], carlos: ["prof-carlos", "profissional"],
      maria: ["prof-maria", "profissional"], admin: ["adm-1", "admin"],
    };
    const [id, perfil] = mapa[b.dataset.demo];
    entrar(id, perfil);
  });
}

function autenticar(email, senha, papel) {
  if (!email || !senha) { toast("Informe e-mail e senha.", "erro"); return; }
  const dados = DB.dados();
  let base, perfilEsperado;
  if (papel === "cliente") { base = dados.usuarios.clientes; perfilEsperado = "cliente"; }
  else if (papel === "profissional") { base = dados.usuarios.profissionais; perfilEsperado = "profissional"; }
  else { base = dados.admin; perfilEsperado = "admin"; }

  const u = base.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.senha === senha);
  if (!u) { toast("Credenciais inválidas para o perfil selecionado.", "erro"); return; }
  entrar(u.id, perfilEsperado);
}

function entrar(id, perfil) {
  const dados = DB.dados();
  let u = null;
  if (perfil === "cliente") u = dados.usuarios.clientes.find((x) => x.id === id);
  else if (perfil === "profissional") u = dados.usuarios.profissionais.find((x) => x.id === id);
  else u = dados.admin.find((x) => x.id === id);
  if (!u) { toast("Usuário não encontrado.", "erro"); return; }
  sessao = { id: u.id, perfil };
  salvarSessao();
  toast(`Bem-vindo(a), ${u.nome.split(" ")[0]}!`, "ok");
  navegar(homeDoPerfil(perfil));
}

function sair() {
  sessao = null;
  limparSessao();
  navegar("/login");
}

function homeDoPerfil(p) {
  return p === "cliente" ? "/cliente/home" : p === "profissional" ? "/profissional/home" : "/admin/dashboard";
}

function usuarioAtual() {
  if (!sessao) return null;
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
  limparSessao();
  app.innerHTML = `
    <div class="login-wrap">
      <button class="btn btn-ghost btn-sm" onclick="navegar('/login')">← Voltar ao login</button>
      <div class="card">
        <h3>🆕 Criar conta no Aguid@Help</h3>
        <div class="login-papel" style="margin:12px 0 14px">
          <button class="papel-btn ativo" data-cp="cliente"><span class="em">🧑‍💼</span>Cliente</button>
          <button class="papel-btn" data-cp="profissional"><span class="em">🧑‍🔧</span>Profissional</button>
        </div>
        <div class="field"><label>Nome completo</label><input id="cNome" placeholder="Seu nome completo" /></div>
        <div class="grid-2">
          <div class="field"><label>E-mail</label><input id="cEmail" type="email" placeholder="voce@email.com" /></div>
          <div class="field"><label>Senha</label><input id="cSenha" type="password" placeholder="Mín. 4 dígitos" /></div>
        </div>
        <div class="grid-2">
          <div class="field"><label>Telefone (WhatsApp)</label><input id="cTel" placeholder="(11) 99999-9999" /></div>
          <div class="field"><label>CPF</label><input id="cCpf" placeholder="000.000.000-00" /></div>
        </div>
        <div class="field"><label>Data de nascimento</label><input id="cNasc" type="date" /></div>
        <div id="areaProf" hidden>
          <div class="field"><label>Áreas de atuação</label>
            <select id="cAreas">
              <option value="Residencial">Residencial</option>
              <option value="Comercial">Comercial</option>
              <option value="Pós-obra">Pós-obra</option>
            </select>
          </div>
          <div class="field"><label>Serviços que oferece</label>
            <select id="cServicos">
              <option>Faxina simples</option><option>Faxina pesada</option>
              <option>Limpeza pós-obra</option><option>Passadoria</option><option>Limpeza de escritórios</option>
            </select>
          </div>
        </div>
        <button class="btn btn-pri btn-lg" id="btnCadastrar">Criar conta</button>
        <p class="card-sub" style="margin-top:10px;text-align:center">
          Profissionais passam por verificação de documentos e análise da plataforma (RF02/RF03).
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

  $("#btnCadastrar").onclick = () => {
    const nome = $("#cNome").value.trim();
    const email = $("#cEmail").value.trim();
    const senha = $("#cSenha").value;
    const tel = $("#cTel").value.trim();
    const cpf = $("#cCpf").value.trim();
    const nasc = $("#cNasc").value;
    if (!nome || !email || !senha || !tel || !cpf || !nasc) { toast("Preencha todos os campos.", "erro"); return; }
    if (senha.length < 4) { toast("Senha deve ter ao menos 4 caracteres.", "erro"); return; }

    const dados = DB.dados();
    const existe = [...dados.usuarios.clientes, ...dados.usuarios.profissionais].some((x) => x.email.toLowerCase() === email.toLowerCase());
    if (existe) { toast("Este e-mail já está cadastrado.", "erro"); return; }

    if (tp === "profissional") {
      dados.usuarios.profissionais.push({
        id: uid("prof"), nome, email, senha, perfil: "profissional",
        telefone: tel, cpf, nascimento: nasc, status: "pendente",
        areas: [$("#cAreas").value], servicosOferecidos: [$("#cServicos").value],
        experiencia: "", foto: null, perfilCompleto: 40,
        competencias: {}, documentos: [], avaliacaoMedia: 0, avaliacoesN: 0, servicosConcluidos: 0,
        saldoDisponivel: 0, saldoPendente: 0, extrato: [], selos: [],
        localizacao: { lat: -23.5505, lng: -46.6333, cidade: "São Paulo - SP" },
        cursos: [], biografia: "",
      });
    } else {
      dados.usuarios.clientes.push({
        id: uid("cli"), nome, email, senha, perfil: "cliente",
        telefone: tel, cpf, nascimento: nasc,
        enderecos: [], formasPagamento: [], assinaturas: [],
      });
      // Cliente novo já ganha o endereço principal padrão do demo para facilitar agendamentos
    }
    DB.salvar();
    toast("Cadastro criado com sucesso! Faça login.", "ok");
    navegar("/login");
  };
}

/* ---------- Menu (drawer) e topbar substituem por perfil ---------- */
let MENU_ITENS_SESSAO = [];
let DRAWER_EXTRA = "";

function montarMenus() {
  if (!sessao) return;
  const u = usuarioAtual();
  const ini = inicialNome(u ? u.nome : "");
  DRAWER_EXTRA = `
    <div class="flex" style="padding:8px 12px 16px;border-bottom:1px solid var(--borda);margin-bottom:10px">
      <span class="avatar">${ini}</span>
      <div><b>${u ? u.nome : ""}</b><div style="font-size:0.72rem;color:var(--texto-suave)">${u ? u.email : ""}</div></div>
    </div>`;

  if (sessao.perfil === "cliente") {
    MENU_ITENS_SESSAO = [
      { icone: ICONES.home, label: "Início", hash: "/cliente/home" },
      { icone: ICONES.agendar, label: "Agendar limpeza", hash: "/cliente/agendar" },
      { icone: ICONES.agenda, label: "Meus pedidos", hash: "/cliente/pedidos" },
      { icone: ICONES.enderecos, label: "Endereços", hash: "/cliente/enderecos" },
      { icone: ICONES.pagamentos, label: "Pagamentos", hash: "/cliente/pagamentos" },
      { icone: ICONES.mensagens, label: "Mensagens", hash: "/cliente/mensagens" },
      { icone: ICONES.perfil, label: "Minha conta · LGPD", hash: "/cliente/conta" },
      { icone: ICONES.sair, label: "Sair", hash: "/sair" },
    ];
  } else if (sessao.perfil === "profissional") {
    MENU_ITENS_SESSAO = [
      { icone: ICONES.home, label: "Início", hash: "/profissional/home" },
      { icone: ICONES.mural, label: "Mural de oportunidades", hash: "/profissional/mural" },
      { icone: ICONES.agenda, label: "Meus serviços", hash: "/profissional/servicos" },
      { icone: ICONES.financeiro, label: "Financeiro e saques", hash: "/profissional/financeiro" },
      { icone: ICONES.educacao, label: "Aguid@Educação", hash: "/profissional/educacao" },
      { icone: ICONES.mensagens, label: "Mensagens", hash: "/profissional/mensagens" },
      { icone: ICONES.perfil, label: "Meu perfil e competências", hash: "/profissional/perfil" },
      { icone: ICONES.perfil, label: "🛡️ Documentos e verificação", hash: "/profissional/documentos" },
      { icone: ICONES.sair, label: "Sair", hash: "/sair" },
    ];
  } else {
    MENU_ITENS_SESSAO = [
      { icone: ICONES.admin, label: "Dashboard", hash: "/admin/dashboard" },
      { icone: ICONES.moderacao, label: "Moderação de perfis", hash: "/admin/moderacao" },
      { icone: ICONES.monitor, label: "Monitoramento", hash: "/admin/monitoramento" },
      { icone: ICONES.repasses, label: "Repasses financeiros", hash: "/admin/repasses" },
      { icone: ICONES.config, label: "Configuração do negócio", hash: "/admin/config" },
      { icone: ICONES.sair, label: "Sair", hash: "/sair" },
    ];
  }
}

/* ---------- Topbar comum por perfil ---------- */
function renderTopbar() {
  const top = $("#topbar");
  top.hidden = false;
  const u = usuarioAtual();
  const rotulos = {
    cliente: ["Cliente", "Agende sua limpeza"],
    profissional: ["Profissional", "Seus serviços e ganhos"],
    admin: ["Administração", "Operação da plataforma"],
  };
  const [nomePerfil, sub] = rotulos[sessao.perfil] || ["", ""];
  $("#topbarSub").textContent = sub || "Limpeza profissional";
  const right = $("#topbarRight");
  right.innerHTML = `
    <span class="tag">${nomePerfil}</span>
    <button class="icon-btn" id="btnTopMenu" aria-label="Menu">☰</button>`;
  $("#btnTopMenu").onclick = () => renderDrawer(MENU_ITENS_SESSAO, DRAWER_EXTRA);
}

/* ---------- LGPD / Conta (Cliente e Profissional usam esta tela) ---------- */
function viewContaLGPD(perfilBase) {
  const app = $("#app");
  const u = usuarioAtual();
  app.innerHTML = `
    <h2>👤 Minha conta</h2>
    <p class="card-sub" style="margin-bottom:14px">Dados pessoais, privacidade e conformidade com a LGPD (RF25).</p>

    <div class="card">
      <h3 style="margin-bottom:12px">Dados da conta</h3>
      <div class="linha"><span>Nome</span><b>${u.nome}</b></div>
      <div class="linha"><span>E-mail</span><b>${u.email}</b></div>
      <div class="linha"><span>Telefone</span><b>${u.telefone || "—"}</b></div>
      <div class="linha"><span>CPF</span><b>${u.cpf || "—"}</b></div>
      <div class="linha"><span>Perfil</span><b>${perfilBase === "cliente" ? "Cliente" : "Profissional"}</b></div>
    </div>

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
      <p class="card-sub" style="margin-bottom:12px">Solicitar a exclusão da conta anonimiza seus dados na plataforma.</p>
      <button class="btn btn-vermelho btn-sm" id="bExcluir">Excluir minha conta</button>
    </div>`;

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
    `<h3>Excluir conta?</h3><p class="card-sub">Seus dados serão anonimizados e você sairá do aplicativo. Esta ação simula o direito ao esquecimento (LGPD).</p>`,
    () => {
      const dados = DB.dados();
      const alvo = perfilBase === "cliente" ? dados.usuarios.clientes : dados.usuarios.profissionais;
      const i = alvo.findIndex((x) => x.id === u.id);
      if (i >= 0) alvo[i].nome = "(dados anonimizados)";
      if (i >= 0) alvo[i].excluido = true;
      if (i >= 0) alvo[i].email = "anonimizado@aguidhelp.local";
      DB.salvar();
      toast("Conta anonimizada. Obrigado por usar o Aguid@Help.", "ok");
      sair();
    });
}

/* ---------- Chat (modal) ---------- */
function abrirChat(s) {
  const eu = usuarioAtual();
  const euEhCliente = sessao.perfil === "cliente";
  abrirModal(`
    <h3>💬 Chat do serviço — ${s.tipo}</h3>
    <p class="card-sub">${s.endereco.rua}</p>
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
````

### Arquivo: js/views-cliente.js

````text
"use strict";

/* ============================================================
   Aguid@Help — Telas do Cliente (Contratante)
   RF08, RF09, RF10, RF11, RF12, RF13, RF14, RF15
   ============================================================ */

function viewClienteHome() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idCliente === u.id);
  const proximos = meus.filter((s) => ["oportunidade", "aceito", "em_andamento"].includes(s.status));
  const pagosMes = meus.filter((s) => ["concluido", "avaliado"].includes(s.status) && s.data.slice(0, 7) === hojeISO(0).slice(0, 7));
  const totalMes = pagosMes.reduce((t, s) => t + (Number(s.valor) || 0), 0);

  app.innerHTML = `
    <div class="hero">
      <h2>Olá, ${u.nome.split(" ")[0]}! 👋</h2>
      <p>Precisa de uma limpeza? Agende em poucos cliques e acompanhe tudo em tempo real.</p>
      <div style="margin-top:14px">
        <button class="btn btn-lg" style="background:#fff;color:var(--pri);box-shadow:none" id="hAgendar">🧽 Agendar limpeza</button>
      </div>
    </div>

    <div class="grid-3">
      <div class="card kpi-card"><div class="kpi-valor">${proximos.length}</div><div class="kpi-rotulo">Serviços ativos</div></div>
      <div class="card kpi-card"><div class="kpi-valor">${meus.length}</div><div class="kpi-rotulo">Pedidos no total</div></div>
      <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(totalMes)}</div><div class="kpi-rotulo">Gasto no mês</div></div>
    </div>

    <div class="secao-titulo">Próximos serviços</div>
    <div class="lista">
      ${proximos.length ? proximos.map(cardServico).join("") : `<div class="card vazio">Nenhum serviço ativo. Agende agora! 🧹</div>`}
    </div>

    <div class="secao-titulo">Minha assinatura</div>
    <div class="card">
      ${u.assinaturas.length ? u.assinaturas.map((a) => `
        <div class="flex-between">
          <div><b>${a.tipo}</b> · ${a.frequencia.toLowerCase()}<br><span class="card-sub">${a.valor ? fmtBrl(a.valor) : ""} por ciclo · ativa</span></div>
          <span class="chip chip-verde">Ativa</span>
        </div>`).join("") : `<div class="vazio">Você ainda não tem assinatura. Na hora de agendar, escolha a frequência <b>semanal</b>, <b>quinzenal</b> ou <b>mensal</b> (RF15).</div>`}
    </div>`;

  $("#hAgendar").onclick = () => navegar("/cliente/agendar");
  $$(".item[data-servico]").forEach((el) => el.onclick = () => navegar(`/cliente/servico/${el.dataset.servico}`));
}

/* ---------- Agendamento (stepper + orçamento instantâneo) ---------- */
const AG = { passo: 1, tipo: null, comodos: 3, areaM2: 40, data: hojeISO(1), hora: "09:00", duracao: 240, adicionais: [], enderecoId: null, frequencia: "unica", profissionalId: null, pagamentoId: null };

function calcularOrcamento() {
  const cfg = DB.dados().config;
  let v = 0;
  if (AG.tipo === "Pós-obra") v = (AG.areaM2 || 0) * cfg.precoPosObraM2;
  else {
    const preco = AG.tipo === "Comercial" ? cfg.precoComercial : cfg.precoResidencial;
    v = (AG.comodos || 0) * preco;
  }
  for (const id of AG.adicionais) {
    const a = cfg.adicionais.find((x) => x.id === id);
    if (a) v += a.extra;
  }
  return Math.round(v);
}

function viewClienteAgendar() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  AG.passo = 1;
  AG.tipo = null; AG.adicionais = []; AG.frequencia = "unica"; AG.profissionalId = null;
  AG.enderecoId = (u.enderecos[0] || {}).id || null;
  AG.pagamentoId = (u.formasPagamento[0] || {}).id || null;

  const render = () => {
    const cfg = dados.config;
    const totalPassos = 4;
    const stepper = `<div class="stepper">${[1, 2, 3, 4].map((p) =>
      `<span class="passo ${p === AG.passo ? "on" : p < AG.passo ? "ok" : ""}"></span>`).join("")}</div>`;

    let corpo = "";
    if (AG.passo === 1) {
      corpo = `
        <h3>1 · Qual o tipo de serviço?</h3>
        <div class="lista" >
          ${[["Residencial", "🧹", "Apartamentos e casas", cfg.precoResidencial + "/cômodo"], ["Comercial", "🏢", "Escritórios e lojas", cfg.precoComercial + "/cômodo"], ["Pós-obra", "🏗️", "Limpeza pesada", cfg.precoPosObraM2 + "/m²"]].map(([t, ic, d, p]) => `
          <div class="item ${AG.tipo === t ? "ativo" : ""}" data-tipo="${t}">
            <span class="item-icone">${ic}</span>
            <div class="item-corpo"><div class="item-titulo">${t}</div><div class="item-sub">${d}</div></div>
            <span class="tag">${p}</span>
          </div>`).join("")}
        </div>`;
    } else if (AG.passo === 2) {
      const endOpts = (u.enderecos || []).map((e) => `<option value="${e.id}" ${e.id === AG.enderecoId ? "selected" : ""}>${e.apelido} — ${e.rua}</option>`).join("");
      corpo = `
        <h3>2 · Detalhes da limpeza</h3>
        <div class="field"><label>Local do serviço</label><select id="aEnd">${endOpts || '<option value="">Cadastre um endereço primeiro</option>'}</select></div>
        ${AG.tipo === "Pós-obra" ? `
        <div class="field"><label>Área aproximada (m²)</label><input id="aArea" type="number" min="10" value="${AG.areaM2}" /></div>` : `
        <div class="field"><label>Quantidade de cômodos</label><input id="aComodos" type="number" min="1" max="20" value="${AG.comodos}" /></div>`}
        <div class="grid-2">
          <div class="field"><label>Data</label><input id="aData" type="date" value="${AG.data}" min="${hojeISO(0)}" /></div>
          <div class="field"><label>Horário</label><select id="aHora">${["08:00","09:00","10:00","11:00","13:00","14:00","15:00","16:00"].map((h) => `<option ${h === AG.hora ? "selected" : ""}>${h}</option>`).join("")}</select></div>
        </div>
        <div class="field"><label>Duração estimada</label>
          <select id="aDura">
            ${[[120,"2 horas"],[180,"3 horas"],[240,"4 horas"],[300,"5 horas"],[360,"6 horas"]].map(([v, t]) => `<option value="${v}" ${v === AG.duracao ? "selected" : ""}>${t}</option>`).join("")}
          </select>
        </div>
        <div class="field"><label>Adicionais</label><div id="aAdds"></div></div>
        <div class="field"><label>Frequência (assinatura — RF15)</label>
          <select id="aFreq">
            <option value="unica">Serviço avulso</option>
            <option value="semanal">Semanal (recorrente)</option>
            <option value="quinzenal">Quinzenal (recorrente)</option>
            <option value="mensal">Mensal (recorrente)</option>
          </select>
        </div>`;
    } else if (AG.passo === 3) {
      const profs = dados.usuarios.profissionais.filter((p) => p.status === "aprovado" && p.areas.includes(AG.tipo));
      corpo = `
        <h3>3 · Escolha o profissional</h3>
        <p class="card-sub" style="margin-bottom:10px">Profissionais próximos, avaliados e verificados pela plataforma (RF10/RF24).</p>
        <div class="lista">
          ${profs.length ? profs.map((p) => `
            <div class="item ${AG.profissionalId === p.id ? "ativo" : ""}" data-prof="${p.id}">
              <span class="avatar">${inicialNome(p.nome)}</span>
              <div class="item-corpo">
                <div class="item-titulo">${p.nome} ${p.avaliacaoMedia ? estrelasHtml(p.avaliacaoMedia) : ""}</div>
                <div class="item-sub">${p.servicosConcluidos} serviços · ${p.selos[0] || "verificado"} · ~${distanciaKm(p.localizacao.lat, p.localizacao.lng, AG.enderecoLat || p.localizacao.lat, AG.enderecoLng || p.localizacao.lng).toFixed(1)} km</div>
              </div>
            </div>`).join("") : `<div class="card vazio">Nenhum profissional aprovado para ${AG.tipo} no momento.</div>`}
        </div>`;
    } else {
      const p = dados.usuarios.profissionais.find((x) => x.id === AG.profissionalId);
      const pag = (u.formasPagamento || []).find((x) => x.id === AG.pagamentoId);
      const end = (u.enderecos || []).find((x) => x.id === AG.enderecoId);
      const valor = calcularOrcamento();
      corpo = `
        <h3>4 · Confirme e pague</h3>
        <div class="card">
          <div class="linha"><span>Tipo</span><b>${AG.tipo}</b></div>
          <div class="linha"><span>Local</span><b>${end ? end.apelido : "—"}</b></div>
          <div class="linha"><span>Data/hora</span><b>${fmtDataCurta(AG.data)} às ${AG.hora}</b></div>
          <div class="linha"><span>Duração</span><b>${horaHoras(AG.duracao)}</b></div>
          <div class="linha"><span>Profissional</span><b>${p ? p.nome : "—"}</b></div>
          <div class="linha"><span>Frequência</span><b>${AG.frequencia === "unica" ? "Avulso" : AG.frequencia}</b></div>
          ${AG.adicionais.length ? `<div class="linha"><span>Adicionais</span><b>${AG.adicionais.length}</b></div>` : ""}
          <div class="linha" style="border-top:2px solid var(--borda);margin-top:6px;font-size:1.1rem"><span><b>Total</b></span><b class="montante">${fmtBrl(valor)}</b></div>
        </div>
        <div class="field"><label>Forma de pagamento</label>
          <select id="aPag">
            ${(u.formasPagamento || []).map((x) => `<option value="${x.id}" ${x.id === AG.pagamentoId ? "selected" : ""}>${x.tipo} — ${x.desc}</option>`).join("") || '<option value="">Cadastre um pagamento</option>'}
          </select>
        </div>
        <div class="aviso aviso-info">💳 O pagamento é processado por um gateway seguro (RF12 — simulado no MVP). O valor fica reservado e o serviço é publicado no mural do profissional.</div>
        <button class="btn btn-pri btn-lg" id="aConfirmar">Confirmar e pagar ✅</button>`;
    }

    app.innerHTML = `
      <h2 style="margin-bottom:4px">Agendar limpeza</h2>
      <p class="card-sub" style="margin-bottom:14px">Orçamento instantâneo em tempo real (RF14)</p>
      ${stepper}
      <div class="card">${corpo}</div>
      <div class="flex-between" style="margin-top:4px">
        ${AG.passo > 1 ? `<button class="btn btn-contorno" id="aVoltar">← Voltar</button>` : `<span></span>`}
        ${AG.passo < 4 ? `<button class="btn btn-pri" id="aAvancar">Continuar →</button>` : ""}
      </div>
      <div class="card" style="margin-top:10px;background:var(--pri-claro);border-color:#bfdbfe">
        <div class="flex-between">
          <span style="color:#1e40af;font-weight:700">Orçamento instantâneo</span>
          <b class="montante" style="font-size:1.4rem;color:#1e40af" id="aOrc">${fmtBrl(calcularOrcamento())}</b>
        </div>
      </div>`;

    // eventos — dependem do passo
    $$(".item[data-tipo]").forEach((el) => el.onclick = () => { AG.tipo = el.dataset.tipo; render(); });
    if (AG.passo === 2) {
      const refrescarOrcamento = () => { $("#aOrc").textContent = fmtBrl(calcularOrcamento()); };
      $("#aEnd").onchange = (e) => { AG.enderecoId = e.target.value; const en = u.enderecos.find((x) => x.id === AG.enderecoId); if (en) { AG.enderecoLat = en.lat; AG.enderecoLng = en.lng; } };
      if ($("#aComodos")) $("#aComodos").oninput = (e) => { AG.comodos = Math.max(1, Number(e.target.value) || 1); refrescarOrcamento(); };
      if ($("#aArea")) $("#aArea").oninput = (e) => { AG.areaM2 = Math.max(10, Number(e.target.value) || 10); refrescarOrcamento(); };
      $("#aData").onchange = (e) => { AG.data = e.target.value; refrescarOrcamento(); };
      $("#aHora").onchange = (e) => { AG.hora = e.target.value; };
      $("#aDura").onchange = (e) => { AG.duracao = Number(e.target.value); refrescarOrcamento(); };
      $("#aFreq").onchange = (e) => { AG.frequencia = e.target.value; };
      $("#aAdds").innerHTML = cfg.adicionais.map((a) => `
        <label class="checklist-item" style="cursor:pointer">
          <input type="checkbox" class="chk" data-add="${a.id}" ${AG.adicionais.includes(a.id) ? "checked" : ""} />
          <span style="flex:1">${a.nome}</span><b class="montante">+${fmtBrl(a.extra)}</b>
        </label>`).join("");
      $$("#aAdds input").forEach((cb) => cb.onchange = (e) => {
        if (e.target.checked) AG.adicionais.push(e.target.dataset.add);
        else AG.adicionais = AG.adicionais.filter((x) => x !== e.target.dataset.add);
        refrescarOrcamento();
      });
    }
    if (AG.passo === 3) {
      $$(".item[data-prof]").forEach((el) => el.onclick = () => { AG.profissionalId = el.dataset.prof; render(); });
    }
    if (AG.passo === 4) {
      $("#aPag").onchange = (e) => { AG.pagamentoId = e.target.value; };
      $("#aConfirmar").onclick = () => confirmarServico();
    }
    const av = $("#aAvancar"); if (av) av.onclick = () => {
      if (AG.passo === 1 && !AG.tipo) { toast("Escolha um tipo de serviço.", "erro"); return; }
      if (AG.passo === 2 && !AG.enderecoId) { toast("Cadastre um endereço para o serviço.", "erro"); return; }
      if (AG.passo === 3 && !AG.profissionalId) { toast("Escolha um profissional.", "erro"); return; }
      AG.passo++; render();
    };
    const vb = $("#aVoltar"); if (vb) vb.onclick = () => { AG.passo--; render(); };
  };
  render();
}

function confirmarServico() {
  const u = usuarioAtual();
  const dados = DB.dados();
  const end = u.enderecos.find((x) => x.id === AG.enderecoId);
  const pag = u.formasPagamento.find((x) => x.id === AG.pagamentoId);
  if (!end || !pag) { toast("Cadastre endereço e forma de pagamento.", "erro"); return; }

  const valor = calcularOrcamento();
  const s = {
    id: uid("svc"), idCliente: u.id, nomeCliente: u.nome, idProfissional: AG.profissionalId,
    tipo: AG.tipo, endereco: { apelido: end.apelido, rua: end.rua, cidade: end.cidade, lat: end.lat, lng: end.lng },
    data: AG.data, hora: AG.hora, duracaoMin: AG.duracao,
    comodos: AG.tipo === "Pós-obra" ? null : AG.comodos, areaM2: AG.tipo === "Pós-obra" ? AG.areaM2 : null,
    adicionais: AG.adicionais.map((id) => dados.config.adicionais.find((a) => a.id === id)?.nome || ""),
    valor, status: "oportunidade", recorrencia: AG.frequencia,
    timeline: [{ status: "oportunidade", data: hojeISO(0), hora: agoraHora() }],
    checkinAt: null, checkoutAt: null, checklist: [], evidencias: [], observacoes: "",
    avaliacao: null, chat: [],
  };
  dados.servicos.push(s);
  if (AG.frequencia !== "unica") {
    u.assinaturas = u.assinaturas || [];
    u.assinaturas.push({ id: uid("ass"), tipo: AG.tipo, frequencia: AG.frequencia === "semanal" ? "Semanal" : AG.frequencia === "quinzenal" ? "Quinzenal" : "Mensal", valor, ativa: true });
  }
  dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `Novo serviço de ${AG.tipo} (${fmtBrl(valor)}) agendado por ${u.nome}.` });
  DB.salvar();
  toast(`Serviço agendado e pago (${pag.tipo})! 🎉`, "ok");
  navegar("/cliente/pedidos");
}

/* ---------- Pedidos do cliente ---------- */
function viewClientePedidos() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idCliente === u.id)
    .sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));

  app.innerHTML = `
    <h2>Meus pedidos</h2>
    <p class="card-sub" style="margin-bottom:14px">Acompanhe o status de cada serviço em tempo real (RF11).</p>
    <div class="lista">
      ${meus.length ? meus.map(cardServico).join("") : `<div class="card vazio">Nenhum pedido ainda. Agende sua primeira limpeza! 🧹</div>`}
    </div>`;
  $$(".item[data-servico]").forEach((el) => el.onclick = () => navegar(`/cliente/servico/${el.dataset.servico}`));
}

function viewClienteServico(id) {
  const app = $("#app");
  const dados = DB.dados();
  const s = dados.servicos.find((x) => x.id === id);
  if (!s) { toast("Serviço não encontrado.", "erro"); navegar("/cliente/pedidos"); return; }
  const u = usuarioAtual();
  const prof = dados.usuarios.profissionais.find((x) => x.id === s.idProfissional);

  app.innerHTML = `
    <button class="btn btn-ghost btn-sm" onclick="navegar('/cliente/pedidos')">← Meus pedidos</button>
    <h2 style="margin:8px 0 4px">${s.tipo} — ${fmtDataCurta(s.data)} às ${s.hora}</h2>
    <div style="margin-bottom:12px">${chipStatus(s.status)} ${s.recorrencia !== "unica" ? `<span class="chip chip-pri">🔁 ${s.recorrencia}</span>` : ""}</div>

    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom:12px">📍 Informações do serviço</h3>
        <div class="linha"><span>Local</span><b>${s.endereco.apelido}</b></div>
        <div class="linha"><span>Endereço</span><b>${s.endereco.rua}</b></div>
        <div class="linha"><span>Duração</span><b>${horaHoras(s.duracaoMin)}</b></div>
        <div class="linha"><span>Adicionais</span><b>${s.adicionais.length ? s.adicionais.join(", ") : "—"}</b></div>
        <div class="linha"><span>Valor pago</span><b class="montante">${fmtBrl(s.valor)}</b></div>
        ${prof ? `<div class="linha"><span>Profissional</span><b>${prof.nome} ${prof.avaliacaoMedia ? estrelasHtml(prof.avaliacaoMedia) : ""}</b></div>` : ""}
      </div>
      <div class="card">
        <h3 style="margin-bottom:12px">📦 Andamento</h3>
        ${timelineServico(s)}
      </div>
    </div>

    ${s.status === "concluido" ? `
      <div class="card" style="background:var(--verde-claro);border-color:#bbf7d0">
        <div class="flex-between">
          <div><b>Serviço concluído! 🎉</b><div class="card-sub">Conte como foi a experiência com ${prof ? prof.nome : "o profissional"}.</div></div>
          <button class="btn btn-verde" id="bAvaliar">⭐ Avaliar</button>
        </div>
      </div>` : ""}
    ${s.status === "avaliado" && s.avaliacao ? `
      <div class="card">
        <h3 style="margin-bottom:8px">Sua avaliação</h3>
        ${listarEstrelas(s.avaliacao.nota)} — <b>${s.avaliacao.nota}/5</b>
        <p class="card-sub" style="margin-top:6px">${s.avaliacao.comentario}</p>
      </div>` : ""}

    <div class="flex" style="margin-top:6px">
      ${s.chat !== undefined ? `<button class="btn btn-contorno" id="bChat">💬 Abrir chat</button>` : ""}
      <button class="btn btn-contorno" id="bSuporte">🛟 Suporte</button>
    </div>`;

  if ($("#bAvaliar")) $("#bAvaliar").onclick = () => abrirAvaliacao(s);
  if ($("#bChat")) $("#bChat").onclick = () => abrirChat(s);
  $("#bSuporte").onclick = () => toast("Suporte Aguid@Help: atendimento@aguidhelp.com (simulado).");
}

function abrirAvaliacao(s) {
  const prof = DB.dados().usuarios.profissionais.find((x) => x.id === s.idProfissional);
  let nota = 5;
  abrirModal(`
    <h3>⭐ Avalie o serviço</h3>
    <p class="card-sub">Profissional: <b>${prof ? prof.nome : "—"}</b> · ${s.tipo}</p>
    <div class="field"><label>Nota geral</label>
      <div class="estrelas" id="eaNota">
        ${[1,2,3,4,5].map((i) => `<button data-n="${i}" class="${i <= nota ? "marcada" : ""}">★</button>`).join("")}
      </div>
    </div>
    <div class="field"><label>Quais critérios evaluate bem? (RF13)</label>
      <span class="card-sub">Qualidade · Pontualidade · Comunicação</span>
    </div>
    <div class="field"><label>Comentário</label><textarea id="eaTexto" placeholder="Conte como foi a experiência..."></textarea></div>
    <div class="modal-acoes">
      <button class="btn btn-contorno btn-sm" id="eaCancela">Cancelar</button>
      <button class="btn btn-verde btn-sm" id="eaEnvia">Enviar avaliação</button>
    </div>`);

  $$("#eaNota button").forEach((b) => b.onclick = () => {
    nota = Number(b.dataset.n);
    $$("#eaNota button").forEach((x) => x.classList.toggle("marcada", Number(x.dataset.n) <= nota));
  });
  $("#eaCancela").onclick = fecharModal;
  $("#eaEnvia").onclick = () => {
    const coment = $("#eaTexto").value.trim();
    s.avaliacao = { nota, comentario: coment || "Sem comentário.", criterios: {} };
    s.status = "avaliado";
    s.timeline.push({ status: "avaliado", data: hojeISO(0), hora: agoraHora() });

    // Recalcula reputação do profissional (RF13 → RF10)
    const dados = DB.dados();
    const aval = dados.servicos.filter((x) => x.idProfissional === prof.id && x.avaliacao);
    if (prof) {
      prof.avaliacoesN = aval.length;
      prof.avaliacaoMedia = aval.reduce((t, x) => t + x.avaliacao.nota, 0) / (aval.length || 1);
      prof.servicosConcluidos = dados.servicos.filter((x) => x.idProfissional === prof.id && ["concluido", "avaliado"].includes(x.status)).length;
    }
    DB.salvar();
    fecharModal();
    toast("Avaliação enviada. Obrigado por ajudar a manter a qualidade! 🌟", "ok");
    navegar(`/cliente/servico/${s.id}`);
  };
}

/* ---------- Endereços (RF08) ---------- */
function viewClienteEnderecos() {
  const app = $("#app");
  const u = usuarioAtual();
  const render = () => {
    app.innerHTML = `
      <div class="flex-between" style="margin-bottom:12px">
        <div><h2>📍 Meus endereços</h2><p class="card-sub">Cadastre casa, escritório e outros locais (RF08).</p></div>
        <button class="btn btn-pri btn-sm" id="addEnd">+ Novo</button>
      </div>
      <div class="lista">
        ${u.enderecos.length ? u.enderecos.map((e, i) => `
          <div class="item">
            <span class="item-icone">${e.principal ? "🏠" : "🏢"}</span>
            <div class="item-corpo">
              <div class="item-titulo">${e.apelido} ${e.principal ? `<span class="chip chip-pri">principal</span>` : ""}</div>
              <div class="item-sub">${e.rua} · ${e.cidade}</div>
            </div>
            <div class="item-acoes">
              <button class="btn btn-ghost btn-sm" data-edit="${i}">Editar</button>
              <button class="btn btn-ghost btn-sm" data-del="${i}" style="color:var(--vermelho)">✕</button>
            </div>
          </div>`).join("") : `<div class="card vazio">Nenhum endereço cadastrado.</div>`}
      </div>`;

    $("#addEnd").onclick = () => modalEndereco(null);
    $$("[data-edit]").forEach((b) => b.onclick = () => modalEndereco(u.enderecos[Number(b.dataset.edit)]));
    $$("[data-del]").forEach((b) => b.onclick = () => {
      const i = Number(b.dataset.del);
      confirmar(`<h3>Excluir endereço?</h3><p class="card-sub">${u.enderecos[i].apelido} será removido.</p>`, () => {
        u.enderecos.splice(i, 1);
        DB.salvar(); render(); toast("Endereço removido.");
      });
    });
  };
  function modalEndereco(edit) {
    const e = edit || { apelido: "", rua: "", cidade: "São Paulo - SP", cep: "", principal: false };
    abrirModal(`
      <h3>${edit ? "Editar" : "Novo"} endereço</h3>
      <div class="field"><label>Apelido</label><input id="eAp" value="${e.apelido}" placeholder="Ex.: Minha casa" /></div>
      <div class="field"><label>Logradouro</label><input id="eRua" value="${e.rua}" placeholder="Rua, número — complemento" /></div>
      <div class="grid-2">
        <div class="field"><label>Cidade</label><input id="eCid" value="${e.cidade}" /></div>
        <div class="field"><label>CEP</label><input id="eCep" value="${e.cep}" placeholder="00000-000" /></div>
      </div>
      <label class="flex" style="margin-bottom:6px"><input type="checkbox" id="ePrin" ${e.principal ? "checked" : ""} /> Tornar endereço principal</label>
      <div class="modal-acoes">
        <button class="btn btn-contorno btn-sm" id="eCancela">Cancelar</button>
        <button class="btn btn-pri btn-sm" id="eSalva">Salvar</button>
      </div>`);
    $("#eCancela").onclick = fecharModal;
    $("#eSalva").onclick = () => {
      const ap = $("#eAp").value.trim(); const rua = $("#eRua").value.trim();
      if (!ap || !rua) { toast("Preencha apelido e logradouro.", "erro"); return; }
      const obj = { apelido: ap, rua, cidade: $("#eCid").value.trim() || "São Paulo - SP", cep: $("#eCep").value.trim(), lat: e.lat || -23.55, lng: e.lng || -46.63, principal: $("#ePrin").checked };
      if (edit) Object.assign(edit, obj);
      else u.enderecos.push(Object.assign({ id: uid("end") }, obj));
      if (obj.principal) u.enderecos.forEach((x, i) => { if (x !== (edit || u.enderecos[u.enderecos.length - 1])) x.principal = false; });
      DB.salvar(); fecharModal(); render(); toast("Endereço salvo!", "ok");
    };
  }
  render();
}

/* ---------- Formas de pagamento ---------- */
function viewClientePagamentos() {
  const app = $("#app");
  const u = usuarioAtual();
  const render = () => {
    app.innerHTML = `
      <div class="flex-between" style="margin-bottom:12px">
        <div><h2>💳 Formas de pagamento</h2><p class="card-sub">Cartão, PIX e débito processados por gateway seguro (RF12).</p></div>
        <button class="btn btn-pri btn-sm" id="addPag">+ Nova</button>
      </div>
      <div class="lista">
        ${u.formasPagamento.length ? u.formasPagamento.map((p, i) => `
          <div class="item">
            <span class="item-icone">${p.tipo === "PIX" ? "🔑" : "💳"}</span>
            <div class="item-corpo">
              <div class="item-titulo">${p.tipo} ${p.padrao ? `<span class="chip chip-pri">padrão</span>` : ""}</div>
              <div class="item-sub">${p.desc}</div>
            </div>
            <button class="btn btn-ghost btn-sm" data-del="${i}" style="color:var(--vermelho)">✕</button>
          </div>`).join("") : `<div class="card vazio">Nenhuma forma de pagamento cadastrada.</div>`}
      </div>`;
    $("#addPag").onclick = () => {
      abrirModal(`
        <h3>Nova forma de pagamento</h3>
        <div class="field"><label>Tipo</label>
          <select id="pTip"><option value="PIX">PIX</option><option value="Cartão de crédito">Cartão de crédito</option><option value="Débito">Débito</option></select>
        </div>
        <div class="field"><label>Descrição</label><input id="pDesc" placeholder="Ex.: chave PIX / final do cartão" /></div>
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="pCancela">Cancelar</button>
          <button class="btn btn-pri btn-sm" id="pSalva">Salvar</button>
        </div>`);
      $("#pCancela").onclick = fecharModal;
      $("#pSalva").onclick = () => {
        const desc = $("#pDesc").value.trim();
        if (!desc) { toast("Informe a descrição.", "erro"); return; }
        u.formasPagamento.push({ id: uid("pg"), tipo: $("#pTip").value, desc, padrao: u.formasPagamento.length === 0 });
        DB.salvar(); fecharModal(); render(); toast("Forma de pagamento salva!", "ok");
      };
    };
    $$("[data-del]").forEach((b) => b.onclick = () => {
      const i = Number(b.dataset.del);
      confirmar(`<h3>Remover?</h3><p class="card-sub">${u.formasPagamento[i].tipo} — ${u.formasPagamento[i].desc}</p>`, () => {
        u.formasPagamento.splice(i, 1); DB.salvar(); render(); toast("Removido.");
      });
    });
  };
  render();
}

/* ---------- Mensagens (RF23) ---------- */
function viewClienteMensagens() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idCliente === u.id && (s.chat || []).length >= 0).sort((a, b) => b.data.localeCompare(a.data));
  app.innerHTML = `
    <h2>💬 Mensagens</h2>
    <p class="card-sub" style="margin-bottom:14px">Chat interno protegido — sem expor seu número (RF23).</p>
    <div class="lista">
      ${meus.length ? meus.map((s) => `
        <div class="item" data-svc="${s.id}">
          <span class="item-icone">💬</span>
          <div class="item-corpo">
            <div class="item-titulo">${s.tipo} — ${s.endereco.apelido}</div>
            <div class="item-sub">${(s.chat || []).length ? "Última: " + s.chat[s.chat.length - 1].texto : "Nenhuma mensagem ainda"}</div>
          </div>
          <span class="tag">${(s.chat || []).length}</span>
        </div>`).join("") : `<div class="card vazio">Você ainda não tem conversas.</div>`}
    </div>`;
  $$("[data-svc]").forEach((el) => el.onclick = () => abrirChat(dados.servicos.find((x) => x.id === el.dataset.svc)));
}
````

### Arquivo: js/views-profissional.js

````text
"use strict";

/* ============================================================
   Aguid@Help — Telas do Profissional (Prestador)
   RF01, RF02, RF03, RF04, RF05, RF06, RF07, RF20, RF21
   ============================================================ */

function viewProfHome() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idProfissional === u.id);
  const hojeFlag = s => s.data === hojeISO(0);

  const statusCard = u.status !== "aprovado" ? `
    <div class="card" style="border-color:#fde68a;background:#fffbeb">
      <div class="flex-between">
        <div>
          <b>📋 Status da sua adesão (RF03)</b>
          <div class="card-sub" style="margin-top:4px">${statusAdesaoTexto(u)}</div>
        </div>
        ${chipStatus(u.status)}
      </div>
      <div class="barra" style="margin-top:12px"><span style="width:${barraAdesao(u)}%"></span></div>
      <div class="card-sub" style="margin-top:8px">${u.status === "pendente" ? "Complete o envio de documentos para iniciar a análise." : u.status === "em_analise" ? "A equipe administrativa está analisando seus documentos." : u.motivoRecusa || "Cadastro não liberado."}</div>
    </div>` : "";

  const pros = meus.filter((s) => ["aceito", "em_andamento"].includes(s.status)).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  const ganhos = meus.filter((s) => ["concluido", "avaliado"].includes(s.status)).reduce((t, s) => t + liquidoDe(s), 0);

  app.innerHTML = `
    <div class="hero">
      <h2>Olá, ${u.nome.split(" ")[0]}! 🧽</h2>
      <p>${u.status === "aprovado" ? "Veja suas oportunidades e serviços do dia." : "Complete seu cadastro para começar a receber oportunidades."}</p>
    </div>
    ${statusCard}

    <div class="grid-3">
      <div class="card kpi-card"><div class="kpi-valor" style="color:var(--verde)">${fmtBrl(u.saldoDisponivel)}</div><div class="kpi-rotulo">Disponível</div></div>
      <div class="card kpi-card"><div class="kpi-valor">${meus.filter((s) => hojeFlag(s)).length}</div><div class="kpi-rotulo">Serviços hoje</div></div>
      <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(ganhos)}</div><div class="kpi-rotulo">Recebido (líquido)</div></div>
    </div>

    <div class="secao-titulo">Próximos serviços</div>
    <div class="lista">
      ${pros.length ? pros.map(cardServico).join("") : `<div class="card vazio">Nenhum serviço agendado. Veja o mural de oportunidades! 🗂️</div>`}
    </div>`;
  $$(".item[data-servico]").forEach((el) => el.onclick = () => navegar(`/profissional/servico/${el.dataset.servico}`));
}

function barraAdesao(u) {
  if (u.status === "aprovado") return 100;
  if (u.status === "pendente") return 45;
  if (u.status === "em_analise") return 75;
  return 30;
}
function statusAdesaoTexto(u) {
  if (u.status === "aprovado") return "Cadastro aprovado! Você já pode receber oportunidades.";
  if (u.status === "em_analise") return "Sua documentação está em análise pela equipe.";
  if (u.status === "pendente") return "Envie os documentos obrigatórios para liberar a análise.";
  return "Cadastro reprovado. Verifique o motivo e corrija os dados.";
}

/* ---------- Perfil e competências (RF01) ---------- */
function viewProfPerfil() {
  const app = $("#app");
  const u = usuarioAtual();
  const render = () => {
    app.innerHTML = `
      <div class="flex-between" style="margin-bottom:12px">
        <div><h2>👤 Meu perfil e competências</h2><p class="card-sub">Gestão de perfil e competências profissionais (RF01)</p></div>
        ${chipStatus(u.status)}
      </div>

      <div class="card">
        <div class="flex-between" style="margin-bottom:8px">
          <div class="flex"><span class="avatar-grande">${inicialNome(u.nome)}</span>
            <div><b style="font-size:1.05rem">${u.nome}</b>
              <div class="card-sub">${u.email} · ${u.telefone}</div>
              <div class="card-sub">${u.avaliacaoMedia ? estrelasHtml(u.avaliacaoMedia) + " · " + u.avaliacoesN + " avaliações" : "Sem avaliações ainda"}</div>
            </div>
          </div>
        </div>
        <div class="barra" style="margin:10px 0 6px"><span style="width:${u.perfilCompleto}%"></span></div>
        <div class="card-sub">Perfil ${u.perfilCompleto}% completo</div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">Informações pessoais</h3>
        <div class="grid-2">
          <div class="field"><label>Nome completo</label><input id="pNome" value="${u.nome}" /></div>
          <div class="field"><label>Telefone</label><input id="pTel" value="${u.telefone || ""}" /></div>
          <div class="field"><label>CPF</label><input id="pCpf" value="${u.cpf || ""}" disabled /></div>
          <div class="field"><label>Data de nascimento</label><input type="date" value="${u.nascimento || ""}" disabled /></div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">Áreas de atuação</h3>
        <div class="flex" style="flex-wrap:wrap;gap:8px">
          ${["Residencial", "Comercial", "Pós-obra"].map((a) => `
            <label class="chip" style="padding:8px 14px;border:2px solid ${u.areas.includes(a) ? "var(--pri)" : "var(--borda)"};background:${u.areas.includes(a) ? "var(--pri-claro)" : "#fff"};cursor:pointer;color:${u.areas.includes(a) ? "var(--pri)" : "var(--texto-suave)"}">
              <input type="checkbox" data-area="${a}" ${u.areas.includes(a) ? "checked" : ""} style="display:none"/> ${a}
            </label>`).join("")}
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">Experiência profissional</h3>
        <div class="field"><textarea id="pExp" placeholder="Conte sua experiência e qualificações...">${u.experiencia || ""}</textarea></div>
        <div class="field"><label>Serviços oferecidos</label>
          <div class="flex" style="flex-wrap:wrap;gap:8px">
            ${["Faxina simples", "Faxina pesada", "Limpeza pós-obra", "Passadoria", "Limpeza de escritórios"].map((s) => `
              <label class="chip chip-cinza" style="cursor:pointer"><input type="checkbox" data-svc="${s}" ${u.servicosOferecidos.includes(s) ? "checked" : ""} style="display:none"/> ${s}</label>`).join("")}
          </div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">Competências (níveis de habilidade)</h3>
        ${["Residencial", "Comercial", "Pós-obra"].map((c) => `
          <div class="linha">
            <span>${c}</span>
            <div style="flex:1;max-width:180px"><div class="barra"><span style="width:${u.competencias[c] || 0}%"></span></div></div>
            <b>${u.competencias[c] || 0}%</b>
          </div>`).join("")}
      </div>

      <button class="btn btn-pri btn-lg" id="pSalvar">Salvar alterações</button>`;

    $$("input[data-area]").forEach((cb) => cb.onchange = (e) => {
      if (e.target.checked) u.areas.push(e.target.dataset.area);
      else u.areas = u.areas.filter((x) => x !== e.target.dataset.area);
    });
    $$("input[data-svc]").forEach((cb) => cb.onchange = (e) => {
      if (e.target.checked) u.servicosOferecidos.push(e.target.dataset.svc);
      else u.servicosOferecidos = u.servicosOferecidos.filter((x) => x !== e.target.dataset.svc);
    });
    $("#pSalvar").onclick = () => {
      u.nome = $("#pNome").value.trim() || u.nome;
      u.telefone = $("#pTel").value.trim();
      u.experiencia = $("#pExp").value.trim();
      u.perfilCompleto = Math.min(100, 45 + (u.documentos.length * 10) + (u.experiencia ? 15 : 0) + (u.servicosOferecidos.length * 4));
      DB.salvar();
      toast("Perfil atualizado com sucesso!", "ok");
      navegar("/profissional/perfil");
    };
  };
  render();
}

/* ---------- Documentos / verificação de segurança (RF02) ---------- */
function viewProfDocumentos() {
  const app = $("#app");
  const u = usuarioAtual();
  const render = () => {
    app.innerHTML = `
      <h2>🛡️ Verificação de segurança</h2>
      <p class="card-sub" style="margin-bottom:14px">Upload de documentos e antecedentes criminais — pilar de credibilidade (RF02).</p>

      ${u.status === "aprovado" ? `<div class="aviso aviso-ok">✅ Sua documentação foi aprovada. Você está liberado para atuar.</div>` : u.status === "em_analise" ? `<div class="aviso aviso-alerta">🕓 Documentação em análise pela equipe administrativa.</div>` : `<div class="aviso aviso-info">📤 Envie os documentos obrigatórios abaixo para dar início à análise.</div>`}

      <div class="card">
        <h3 style="margin-bottom:12px">Documentos obrigatórios</h3>
        ${["RG", "CPF", "Comprovante de residência", "Antecedentes criminais"].map((doc) => {
          const d = u.documentos.find((x) => x.tipo === doc);
          return `
            <div class="doc-item">
              <span>📄</span>
              <div class="nome">${doc}</div>
              ${d ? `<span class="status ${d.status === "aprovado" ? "pos" : d.status === "em_analise" ? "" : "neg"}">${d.status === "aprovado" ? "✓ aprovado" : d.status === "em_analise" ? "⏳ em análise" : "⇄ reenviar"}</span>`
                : `<span class="status" style="color:var(--texto-fraco)">não enviado</span>`}
              <button class="btn btn-ghost btn-sm" data-doc="${doc}">${d ? "Trocar" : "Enviar"}</button>
            </div>`;
        }).join("")}
        <div class="card-sub" style="margin-top:10px">🔒 Os arquivos são criptografados e tratados conforme a LGPD.</div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:12px">Barra de progresso do onboarding</h3>
        <div class="barra verde"><span style="width:${u.documentos.filter((d) => d.status === "aprovado").length * 25}%"></span></div>
        <div class="card-sub" style="margin-top:6px">${u.documentos.filter((d) => d.status === "aprovado").length} de 4 documentos aprovados</div>
      </div>`;

    $$("[data-doc]").forEach((b) => b.onclick = () => {
      const tipo = b.dataset.doc;
      abrirModal(`
        <h3>📄 Enviar — ${tipo}</h3>
        <div class="aviso aviso-info">Selecione um arquivo PDF ou imagem do seu dispositivo (simulado no MVP).</div>
        <input type="file" id="docFile" accept=".pdf,image/*" style="display:block;margin:12px 0" />
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="docCancela">Cancelar</button>
          <button class="btn btn-pri btn-sm" id="docEnvia">Enviar documento</button>
        </div>`);
      $("#docCancela").onclick = fecharModal;
      $("#docEnvia").onclick = () => {
        const fInput = $("#docFile");
        const nome = fInput.files[0] ? fInput.files[0].name : (tipo.toLowerCase() + ".pdf");
        const existente = u.documentos.find((x) => x.tipo === tipo);
        if (existente) { existente.nome = nome; existente.status = u.status === "reprovado" ? "em_analise" : "em_analise"; }
        else u.documentos.push({ tipo, nome, status: "em_analise" });
        if (u.status === "pendente" || u.status === "reprovado") u.status = "em_analise";
        DB.salvar();
        fecharModal();
        toast(`${tipo} enviado — em análise.`, "ok");
        render();
      };
    });
  };
  render();
}

/* ---------- Mural de oportunidades (RF04) ---------- */
function viewProfMural() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  if (u.status !== "aprovado") {
    app.innerHTML = `<div class="card vazio">🔒 O mural de oportunidades fica disponível após a aprovação do cadastro (RF03).</div>`;
    return;
  }
  const ops = dados.servicos.filter((s) => s.status === "oportunidade");
  const render = () => {
    app.innerHTML = `
      <h2>🗂️ Mural de oportunidades</h2>
      <p class="card-sub" style="margin-bottom:14px">Serviços disponíveis na sua região — aceite ou recuse (RF04).</p>
      <div class="lista">
        ${ops.length ? ops.map((s) => `
          <div class="card">
            <div class="flex-between" style="margin-bottom:8px">
              <b>${s.tipo}</b> ${chipStatus(s.status)}
            </div>
            <div class="linha"><span>📍 Local</span><b>${s.endereco.apelido} — ${s.endereco.rua}</b></div>
            <div class="linha"><span>📅 Quando</span><b>${fmtDataLonga(s.data)} às ${s.hora}</b></div>
            <div class="linha"><span>⏱ Duração</span><b>${horaHoras(s.duracaoMin)}</b></div>
            <div class="linha"><span>🧺 Escopo</span><b>${s.comodos ? s.comodos + " cômodos" : s.areaM2 + " m²"}${s.adicionais.length ? " + " + s.adicionais.join(", ") : ""}</b></div>
            <div class="linha"><span>🧑 Cliente</span><b>${s.nomeCliente}</b></div>
            <div class="linha" style="font-size:1.05rem"><span><b>Valor bruto</b></span><b class="montante">${fmtBrl(s.valor)}</b></div>
            <div class="linha"><span>Comissão (${Math.round(dados.config.comissaoPct * 100)}%)</span><b class="neg">−${fmtBrl(comissaoDe(s))}</b></div>
            <div class="linha" style="border-top:2px solid var(--borda)"><span><b>Valor líquido p/ você</b></span><b class="montante pos">${fmtBrl(liquidoDe(s))}</b></div>
            <div class="flex" style="margin-top:12px">
              <button class="btn btn-verde" style="flex:1" data-aceita="${s.id}">✓ Aceitar</button>
              <button class="btn btn-contorno" style="flex:1" data-recusa="${s.id}">✕ Recusar</button>
            </div>
          </div>`).join("") : `<div class="card vazio">Nenhuma oportunidade no momento. Novas ofertas chegam quando clientes agendam! 🧹</div>`}
      </div>`;

    $$("[data-aceita]").forEach((b) => b.onclick = () => {
      const s = ops.find((x) => x.id === b.dataset.aceita);
      s.status = "aceito"; s.idProfissional = u.id;
      s.timeline = s.timeline || []; s.timeline.push({ status: "aceito", data: hojeISO(0), hora: agoraHora() });
      DB.salvar();
      toast("Serviço aceito e vinculado à sua agenda! 📅", "ok");
      render();
    });
    $$("[data-recusa]").forEach((b) => b.onclick = () => {
      const s = ops.find((x) => x.id === b.dataset.recusa);
      confirmar(`<h3>Recusar oportunidade?</h3><p class="card-sub">O serviço será cancelado para todos os profissionais.</p>`, () => {
        s.status = "cancelado";
        s.timeline = s.timeline || []; s.timeline.push({ status: "cancelado", data: hojeISO(0), hora: agoraHora() });
        DB.salvar(); render(); toast("Oportunidade recusada.");
      });
    });
  };
  render();
}

/* ---------- Serviços do profissional ---------- */
function viewProfServicos() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idProfissional === u.id).sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora));
  app.innerHTML = `
    <h2>📅 Meus serviços</h2>
    <p class="card-sub" style="margin-bottom:14px">Agenda de serviços aceitos e histórico.</p>
    <div class="lista">
      ${meus.length ? meus.map(cardServico).join("") : `<div class="card vazio">Você ainda não aceitou serviços.</div>`}
    </div>`;
  $$(".item[data-servico]").forEach((el) => el.onclick = () => navegar(`/profissional/servico/${el.dataset.servico}`));
}

/* ---------- Serviço ativo: check-in/out + checklist + evidências (RF05/RF21) ---------- */
function viewProfServico(id) {
  const app = $("#app");
  const dados = DB.dados();
  const s = dados.servicos.find((x) => x.id === id);
  if (!s) { toast("Serviço não encontrado.", "erro"); navegar("/profissional/servicos"); return; }
  const u = usuarioAtual();
  const cfg = dados.config;
  const cheque = s.checklist && s.checklist.length ? s.checklist : cfg.checklist[s.tipo] ? cfg.checklist[s.tipo].map((t) => ({ tarefa: t, feita: false })) : [];
  const feitas = cheque.filter((c) => c.feita).length;
  const pctCheck = cheque.length ? Math.round((feitas / cheque.length) * 100) : 0;

  const render = () => {
    app.innerHTML = `
      <button class="btn btn-ghost btn-sm" onclick="navegar('/profissional/servicos')">← Meus serviços</button>
      <h2 style="margin:8px 0 4px">${s.tipo} — ${fmtDataCurta(s.data)} às ${s.hora}</h2>
      <div style="margin-bottom:12px">${chipStatus(s.status)} ${s.recorrencia !== "unica" ? `<span class="chip chip-pri">🔁 ${s.recorrencia}</span>` : ""}</div>

      <div class="grid-2">
        <div class="card">
          <h3 style="margin-bottom:10px">📍 Dados do atendimento</h3>
          <div class="linha"><span>Cliente</span><b>${s.nomeCliente}</b></div>
          <div class="linha"><span>Endereço</span><b>${s.endereco.rua}</b></div>
          <div class="linha"><span>Duração prevista</span><b>${horaHoras(s.duracaoMin)}</b></div>
          <div class="linha"><span>Valor bruto</span><b class="montante">${fmtBrl(s.valor)}</b></div>
          <div class="linha"><span>Você recebe (líq.)</span><b class="montante pos">${fmtBrl(liquidoDe(s))}</b></div>
          ${s.checkinAt ? `<div class="linha"><span>Check-in</span><b>${s.checkinAt}</b></div>` : ""}
          ${s.checkoutAt ? `<div class="linha"><span>Check-out</span><b>${s.checkoutAt}</b></div>` : ""}
          ${s.observacoes ? `<div class="aviso aviso-info" style="margin-top:8px">📝 ${s.observacoes}</div>` : ""}
        </div>
        <div class="card">
          <h3 style="margin-bottom:10px">🕐 Execução (RF05)</h3>
          <div class="center" style="margin:6px 0 12px">
            ${s.status === "em_andamento" ? `<div class="kpi-valor" style="font-size:2rem">${horaHoras(new Date() - new Date(s.checkinAt.replace(" ", "T")) > 0 ? Math.round((new Date() - new Date(s.checkinAt.replace(" ", "T"))) / 60000) : 0)}</div><div class="card-sub">tempo de serviço</div>`
              : `<div class="kpi-valor" style="color:var(--pri)">${s.status === "concluido" || s.status === "avaliado" ? "✅ Concluído" : "Aguardando início"}</div>`}
          </div>
          ${s.status === "aceito" ? `
            <button class="btn btn-pri btn-lg" id="bCheckin">📍 Realizar check-in</button>
            <p class="card-sub" style="text-align:center;margin-top:8px">Valida a presença via geolocalização do dispositivo (RF05/RF24).</p>` : ""}
          ${s.status === "em_andamento" ? `
            <div class="barra verde" style="margin-bottom:8px"><span style="width:${pctCheck}%"></span></div>
            <div class="card-sub" style="margin-bottom:10px">Checklist: ${feitas}/${cheque.length} tarefas (RF21)</div>
            <button class="btn btn-verde btn-lg" id="bCheckout" ${pctCheck < 100 ? "disabled" : ""}>✅ Finalizar (check-out)</button>
            ${pctCheck < 100 ? `<p class="card-sub" style="text-align:center;margin-top:6px">Complete o checklist de qualidade para liberar o check-out.</p>` : ""}` : ""}
        </div>
      </div>

      ${s.status === "em_andamento" || s.status === "concluido" || s.status === "avaliado" ? `
      <div class="card">
        <div class="flex-between"><h3 style="margin-bottom:10px">✅ Checklist de qualidade (RF21)</h3><span class="chip ${pctCheck === 100 ? "chip-verde" : "chip-ambar"}">${pctCheck}%</span></div>
        ${cheque.map((c, i) => `
          <label class="checklist-item"><input type="checkbox" class="chk" data-i="${i}" ${c.feita ? "checked" : ""} ${s.status === "concluido" || s.status === "avaliado" ? "disabled" : ""} /><span style="flex:1;${c.feita ? "text-decoration:line-through;color:var(--texto-fraco)" : ""}">${c.tarefa}</span></label>`).join("")}
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">📸 Evidências e observações</h3>
        <div class="flex" style="flex-wrap:wrap;gap:8px;margin-bottom:10px">
          ${(s.evidencias || []).map((e) => `<span class="tag">🖼 ${e}</span>`).join("") || '<span class="card-sub">Sem evidências anexadas.</span>'}
        </div>
        ${(s.status === "em_andamento") ? `
          <button class="btn btn-ghost btn-sm" id="bFoto">➕ Anexar foto/evidência</button>
          <div class="field" style="margin-top:10px"><label>Observações</label><textarea id="bObs">${s.observacoes || ""}</textarea></div>` : ""}
      </div>` : ""}

      <div class="flex" style="margin-top:6px">
        <button class="btn btn-contorno" id="bChat">💬 Chat com o cliente</button>
        <button class="btn btn-contorno" id="bSuporte">🛟 Suporte</button>
      </div>`;

    if ($("#bCheckin")) $("#bCheckin").onclick = () => fazerCheckin(s, render);
    if ($("#bCheckout")) $("#bCheckout").onclick = () => fazerCheckout(s, cheque, feitas, render);
    if ($("#bChat")) $("#bChat").onclick = () => abrirChat(s);
    if ($("#bFoto")) $("#bFoto").onclick = () => {
      s.evidencias = s.evidencias || [];
      s.evidencias.push("evidencia-" + (s.evidencias.length + 1) + ".jpg");
      DB.salvar(); render(); toast("Evidência anexada.");
    };
    if ($("#bObs")) $("#bObs").onchange = (e) => { s.observacoes = e.target.value; DB.salvar(); };
    $$("#app input[data-i]").forEach((cb) => cb.onchange = (e) => {
      cheque[Number(e.target.dataset.i)].feita = e.target.checked;
      s.checklist = cheque;
      DB.salvar();
      render();
    });
  };
  render();
}

function fazerCheckin(s, render) {
  const concluir = (info) => {
    s.status = "em_andamento";
    s.checkinAt = `${hojeISO(0)} ${agoraHora()}`;
    s.timeline = s.timeline || [];
    s.timeline.push({ status: "em_andamento", data: hojeISO(0), hora: agoraHora() });
    DB.salvar();
    toast(`${info ? info + " · " : ""}Check-in realizado! Serviço em andamento. 🧽`, "ok");
    render();
  };
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const d = distanciaKm(pos.coords.latitude, pos.coords.longitude, s.endereco.lat, s.endereco.lng);
        concluir(`GPS: ${d.toFixed(1)} km do local${d > 3 ? " (abaixo do raio previsto)" : ""}`);
      },
      () => concluir("Geolocalização indisponível — presença validada manualmente (simulação)."),
      { timeout: 5000 }
    );
  } else {
    concluir("Geolocalização indisponível — presença validada manualmente (simulação).");
  }
}

function fazerCheckout(s, cheque, feitas, render) {
  const pct = cheque.length ? Math.round((feitas / cheque.length) * 100) : 100;
  if (pct < 100) { toast("Complete o checklist de qualidade para finalizar.", "erro"); return; }
  confirmar(`<h3>Finalizar o serviço?</h3><p class="card-sub">O check-out dispara o fechamento financeiro: ${fmtBrl(liquidoDe(s))} ficarão pendentes de repasse (RF20).</p>`, () => {
    s.status = "concluido";
    s.checkoutAt = `${hojeISO(0)} ${agoraHora()}`;
    s.timeline = s.timeline || [];
    s.timeline.push({ status: "concluido", data: hojeISO(0), hora: agoraHora() });
    const u = usuarioAtual();
    u.saldoPendente = Math.round((Number(u.saldoPendente) + liquidoDe(s)) * 100) / 100;
    DB.dados().logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `Serviço (${s.tipo}) concluído por ${u.nome} — ${fmtBrl(liquidoDe(s))} pendente de repasse.` });
    DB.salvar();
    toast("Serviço concluído! Aguardando avaliação do cliente. 💚", "ok");
    render();
  });
}

/* ---------- Financeiro e saques (RF06) ---------- */
function viewProfFinanceiro() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idProfissional === u.id);
  const totalBruto = meus.filter((s) => ["concluido", "avaliado"].includes(s.status)).reduce((t, s) => t + brutoDe(s), 0);
  const totalLiquido = meus.filter((s) => ["concluido", "avaliado"].includes(s.status)).reduce((t, s) => t + liquidoDe(s), 0);

  const render = () => {
    app.innerHTML = `
      <h2>💰 Painel financeiro e saques</h2>
      <p class="card-sub" style="margin-bottom:14px">Renda digna: ganhos, comissões e transferências via PIX (RF06).</p>

      <div class="grid-3">
        <div class="card kpi-card" style="border-color:#bbf7d0"><div class="kpi-valor pos montante">${fmtBrl(u.saldoDisponivel)}</div><div class="kpi-rotulo">Disponível p/ saque</div></div>
        <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(u.saldoPendente)}</div><div class="kpi-rotulo">Pendente (repasse)</div></div>
        <div class="card kpi-card"><div class="kpi-valor montante">${fmtBrl(totalLiquido)}</div><div class="kpi-rotulo">Total recebido</div></div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">Últimas movimentações</h3>
        ${u.extrato.length ? u.extrato.map((m) => `
          <div class="linha"><span>${fmtDataCurta(m.data)} · ${m.desc}</span><b class="montante ${Number(m.valor) >= 0 ? "pos" : "neg"}">${Number(m.valor) >= 0 ? "+" : ""}${fmtBrl(m.valor)}</b></div>`).join("")
          : `<div class="vazio">Ainda sem movimentações.</div>`}
      </div>

      <button class="btn btn-verde btn-lg" id="bSaque" ${u.saldoDisponivel <= 0 ? "disabled" : ""}>🔑 Solicitar saque via PIX</button>
      ${u.saldoDisponivel <= 0 ? `<p class="card-sub" style="text-align:center;margin-top:6px">Nenhum saldo disponível no momento.</p>` : ""}`;

    $("#bSaque").onclick = () => {
      abrirModal(`
        <h3>🔑 Solicitar saque</h3>
        <p class="card-sub" style="margin-bottom:10px">Saldo disponível: <b class="pos">${fmtBrl(u.saldoDisponivel)}</b></p>
        <div class="field"><label>Valor (R$)</label><input id="sQtd" type="number" min="1" max="${u.saldoDisponivel}" value="${u.saldoDisponivel}" /></div>
        <div class="field"><label>Chave PIX</label><input id="sPix" placeholder="CPF, e-mail, telefone ou chave aleatória" /></div>
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="sCancela">Cancelar</button>
          <button class="btn btn-verde btn-sm" id="sConfirma">Solicitar</button>
        </div>`);
      $("#sCancela").onclick = fecharModal;
      $("#sConfirma").onclick = () => {
        const qtd = Number($("#sQtd").value) || 0;
        const pix = $("#sPix").value.trim();
        if (qtd <= 0 || qtd > u.saldoDisponivel) { toast("Valor inválido.", "erro"); return; }
        if (!pix) { toast("Informe uma chave PIX.", "erro"); return; }
        u.saldoDisponivel = Math.round((u.saldoDisponivel - qtd) * 100) / 100;
        u.extrato.unshift({ data: hojeISO(0), desc: "Saque via PIX solicitado", valor: -qtd });
        DB.salvar();
        fecharModal();
        toast("Saque solicitado! O valor será enviado via PIX (simulado).", "ok");
        render();
      };
    };
  };
  render();
}

/* ---------- Aguid@Educação (RF07) ---------- */
const CURSOS_QUIZ = {
  c1: [
    { p: "Para superfícies lisas (mesa, bancada), o ideal é:", o: ["Pano seco", "Pano úmido com produto diluído", "Palha de aço"], r: 1 },
    { p: "Antes de usar um produto, o recomendado é:", o: ["Ler o rótulo e seguir a diluição", "Usar sempre puro", "Misturar com outro produto"], r: 0 },
    { p: "A ordem correta numa limpeza de cima para baixo evita:", o: ["Cheiro forte", "Retrabalho (sujeira voltar)", "Gastar mais água"], r: 1 },
  ],
  c2: [
    { p: "Qual rotina garante um atendimento padronizado?", o: ["Fazer de cabeça", "Seguir o checklist de qualidade", "Só o que o cliente pedir"], r: 1 },
    { p: "Ao chegar no local, o primeiro passo é:", o: ["Começar a limpar", "Apresentar-se e confirmar o escopo com o cliente", "Pedir o pagamento"], r: 1 },
  ],
  c3: [
    { p: "Em pós-obra, a poeira fina deve ser removida primeiro com:", o: ["Água em excesso", "Aspirador ou pano levemente úmido", "Vassoura seca"], r: 1 },
    { p: "Rejuntes e bancadas recém-instalados devem ser limpos com:", o: ["Ácido forte", "Produto neutro diluído", "Palha de aço"], r: 1 },
  ],
  c4: [
    { p: "A melhor postura ao entrar na casa do cliente é:", o: ["Ir direto ao serviço", "Ser cordial, apresentar-se e seguir o combinado", "Pedir folga"], r: 1 },
    { p: "Para segurança no atendimento, o profissional deve:", o: ["Ignorar riscos", "Usar EPI adequado (luvas, calçado fechado)", "Trabalhar rápido sem proteção"], r: 1 },
  ],
};

function viewProfEducacao() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const render = () => {
    const selados = (u.cursos || []).filter((c) => c.concluido).length;
    app.innerHTML = `
      <h2>🎓 Aguid@Educação</h2>
      <p class="card-sub" style="margin-bottom:14px">Treinamentos em vídeo para padronizar a qualidade (RF07).</p>

      <div class="card" style="background:linear-gradient(140deg,#7c3aed,#2563eb);color:#fff;border:0">
        <div class="flex-between">
          <div><b>Seu progresso de capacitação</b><div style="opacity:.9;font-size:.8rem">${selados} de ${dados.config.cursos.length} cursos concluídos</div></div>
          <span style="font-size:1.8rem">🏅</span>
        </div>
        <div class="barra" style="background:rgba(255,255,255,.25);margin-top:10px"><span style="width:${dados.config.cursos.length ? Math.round((selados / dados.config.cursos.length) * 100) : 0}%;background:#fff"></span></div>
        ${selados >= 2 ? `<div class="chip" style="background:#fff;color:#7c3aed;margin-top:8px">Selo "Profissional Qualificado Aguid" concedido! 🎖️</div>` : ""}
      </div>

      <div class="lista">
        ${dados.config.cursos.map((c) => {
          const meu = (u.cursos || []).find((x) => x.idCurso === c.id);
          const prog = meu ? meu.progresso : 0;
          return `
          <div class="item" data-curso="${c.id}">
            <span class="item-icone">🎬</span>
            <div class="item-corpo">
              <div class="item-titulo">${c.titulo} ${prog === 100 ? "✅" : ""}</div>
              <div class="item-sub">${c.desc}</div>
              <div class="barra" style="margin-top:8px"><span style="width:${prog}%"></span></div>
              <div class="item-sub" style="margin-top:4px">${c.nivel} · ${c.aulas} aulas · ${c.min} min · ${prog}% concluído</div>
            </div>
            <button class="btn ${prog === 100 ? "btn-contorno" : "btn-pri"} btn-sm">${prog === 100 ? "Rever" : prog > 0 ? "Continuar" : "Iniciar"}</button>
          </div>`;
        }).join("")}
      </div>`;

    $$("[data-curso]").forEach((el) => el.onclick = () => abrirCurso(dados.config.cursos.find((x) => x.id === el.dataset.curso), u, render));
  };
  render();
}

function abrirCurso(curso, u, render) {
  const quiz = CURSOS_QUIZ[curso.id] || [];
  let respondidas = 0;
  abrirModal(`
    <h3>🎬 ${curso.titulo}</h3>
    <div class="aviso aviso-info">Apresentação do conteúdo (vídeo hospedado pela plataforma — simulado no MVP).</div>
    <div class="card" style="background:linear-gradient(140deg,#0f172a,#1e293b);color:#fff;min-height:120px;display:grid;place-items:center;font-size:2.2rem">▶️</div>
    <h3 style="margin:14px 0 6px">📝 Questionário rápido</h3>
    <div class="card-sub" style="margin-bottom:10px">Responda para concluir o curso e ganhar o selo de qualificação.</div>
    ${quiz.map((q, qi) => `
      <div style="margin-bottom:14px">
        <b style="font-size:.9rem">${qi + 1}. ${q.p}</b>
        <div class="flex-col" style="gap:6px;margin-top:6px">
          ${q.o.map((op, oi) => `<label class="checklist-item" style="cursor:pointer;margin-bottom:0"><input type="radio" name="q${qi}" data-q="${qi}" data-r="${oi}" /> <span>${op}</span></label>`).join("")}
        </div>
      </div>`).join("")}
    <div class="modal-acoes">
      <button class="btn btn-contorno btn-sm" id="cCancela">Fechar</button>
      <button class="btn btn-pri btn-sm" id="cConclui">Concluir curso</button>
    </div>`);

  $$("input[data-q]").forEach((r) => r.onchange = () => respondidas++);
  $("#cCancela").onclick = fecharModal;
  $("#cConclui").onclick = () => {
    let certas = 0;
    quiz.forEach((q, qi) => {
      const escolhida = document.querySelector(`input[name="q${qi}"]:checked`);
      if (escolhida && Number(escolhida.dataset.r) === q.r) certas++;
    });
    if (respondidas < quiz.length) { toast("Responda todas as perguntas.", "erro"); return; }
    if (certas < quiz.length) { toast(`Você acertou ${certas}/${quiz.length}. Reveja o conteúdo e tente de novo!`, "erro"); return; }
    u.cursos = u.cursos || [];
    const ex = u.cursos.find((x) => x.idCurso === curso.id);
    if (ex) { ex.progresso = 100; ex.concluido = true; } else u.cursos.push({ idCurso: curso.id, progresso: 100, concluido: true });
    DB.salvar();
    fecharModal();
    toast(`Curso "${curso.titulo}" concluído! 🎖️`, "ok");
    render();
  };
}

/* ---------- Mensagens do profissional ---------- */
function viewProfMensagens() {
  const app = $("#app");
  const u = usuarioAtual();
  const dados = DB.dados();
  const meus = dados.servicos.filter((s) => s.idProfissional === u.id).sort((a, b) => b.data.localeCompare(a.data));
  app.innerHTML = `
    <h2>💬 Mensagens</h2>
    <p class="card-sub" style="margin-bottom:14px">Chat interno com seus clientes — sem expor números (RF23).</p>
    <div class="lista">
      ${meus.length ? meus.map((s) => `
        <div class="item" data-svc="${s.id}">
          <span class="item-icone">💬</span>
          <div class="item-corpo">
            <div class="item-titulo">${s.nomeCliente} — ${s.tipo}</div>
            <div class="item-sub">${(s.chat || []).length ? "Última: " + s.chat[s.chat.length - 1].texto : "Nenhuma mensagem ainda"}</div>
          </div>
          <span class="tag">${(s.chat || []).length}</span>
        </div>`).join("") : `<div class="card vazio">Você ainda não tem conversas.</div>`}
    </div>`;
  $$("[data-svc]").forEach((el) => el.onclick = () => abrirChat(dados.servicos.find((x) => x.id === el.dataset.svc)));
}
````

### Arquivo: js/views-admin.js

````text
"use strict";

/* ============================================================
   Aguid@Help — Telas do Administrador (Gestão)
   RF16, RF17, RF18, RF19, RF20, RF21
   ============================================================ */

function viewAdminDashboard() {
  const app = $("#app");
  const dados = DB.dados();
  const profs = dados.usuarios.profissionais;
  const clis = dados.usuarios.clientes;
  const serv = dados.servicos;
  const concluidos = serv.filter((s) => ["concluido", "avaliado"].includes(s.status));
  const faturamento = concluidos.reduce((t, s) => t + brutoDe(s), 0);
  const comissoes = concluidos.reduce((t, s) => t + comissaoDe(s), 0);
  const ativos = serv.filter((s) => ["oportunidade", "aceito", "em_andamento"].includes(s.status)).length;
  const pendentes = profs.filter((p) => ["pendente", "em_analise"].includes(p.status)).length;

  // distribuição por status (mini gráfico)
  const porStatus = ["oportunidade", "aceito", "em_andamento", "concluido", "avaliado", "cancelado"]
    .map((st) => ({ st, qtd: serv.filter((s) => s.status === st).length }))
    .sort((a, b) => b.qtd - a.qtd);
  const maxSt = Math.max(1, ...porStatus.map((x) => x.qtd));

  app.innerHTML = `
    <h2>🛡️ Dashboard gerencial</h2>
    <p class="card-sub" style="margin-bottom:14px">Business intelligence da plataforma (RF16).</p>

    <div class="grid-3">
      <div class="card kpi-card"><div class="kpi-valor">${profs.length}</div><div class="kpi-rotulo">Profissionais (${pendentes} em análise)</div></div>
      <div class="card kpi-card"><div class="kpi-valor">${clis.length}</div><div class="kpi-rotulo">Clientes</div></div>
      <div class="card kpi-card"><div class="kpi-valor">${serv.length}</div><div class="kpi-rotulo">Serviços (${ativos} ativos)</div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom:8px">Faturamento</h3>
        <div class="kpi-valor montante">${fmtBrl(faturamento)}</div>
        <div class="card-sub">Comissões retidas: <b class="montante">${fmtBrl(comissoes)}</b> · Líquido repassável: <b class="montante">${fmtBrl(faturamento - comissoes)}</b></div>
      </div>
      <div class="card">
        <h3 style="margin-bottom:8px">Distribuição por status</h3>
        <div class="mini-grafico">
          ${porStatus.map((x) => `<div class="col"><div class="b" style="height:${Math.round((x.qtd / maxSt) * 70)}px"></div><span class="r">${x.qtd}</span><span class="r" style="font-size:.6rem">${x.st.split("_")[0]}</span></div>`).join("")}
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom:10px">Serviços em andamento</h3>
        ${serv.filter((s) => s.status === "em_andamento").length ? serv.filter((s) => s.status === "em_andamento").map(cardServico).join("") : `<div class="vazio">Nenhum serviço em execução agora.</div>`}
      </div>
      <div class="card">
        <h3 style="margin-bottom:10px">Feed de atividades</h3>
        <div class="flex-col" style="gap:8px">
          ${dados.logs.slice(0, 6).map((l) => `<div class="item" style="cursor:default;padding:8px"><span class="item-icone" style="font-size:1rem;width:32px;height:32px;flex-basis:32px">•</span><div class="item-corpo"><div class="item-sub">${l.msg}</div><div class="item-sub" style="font-size:.68rem">${l.data}</div></div></div>`).join("")}
        </div>
      </div>
    </div>`;

  $("#app .item[data-servico]").forEach((el) => el.onclick = () => navegar("/admin/monitoramento"));
}

/* ---------- Moderação (RF17) ---------- */
function viewAdminModeracao() {
  const app = $("#app");
  const dados = DB.dados();
  const render = () => {
    const lista = dados.usuarios.profissionais;
    app.innerHTML = `
      <h2>🔎 Curadoria e moderação</h2>
      <p class="card-sub" style="margin-bottom:14px">Analise documentos e aprove/reprove perfis (RF17).</p>
      <div class="card scroll-x">
        <table class="tabela">
          <thead><tr><th>Profissional</th><th>Áreas</th><th>Documentos</th><th>Status</th><th>Ações</th></tr></thead>
          <tbody>
            ${lista.map((p) => `
              <tr>
                <td>
                  <div class="flex" style="gap:8px">
                    <span class="avatar">${inicialNome(p.nome)}</span>
                    <div><b>${p.nome}</b><div class="card-sub">${p.email}</div></div>
                  </div>
                </td>
                <td>${p.areas.join(", ") || "—"}</td>
                <td><span class="tag">${p.documentos.length}/4</span></td>
                <td>${chipStatus(p.status)}</td>
                <td>
                  <div class="acoes">
                    <button class="btn btn-ghost btn-sm" data-docs="${p.id}">📄</button>
                    ${p.status !== "aprovado" ? `<button class="btn btn-verde btn-sm" data-aprov="${p.id}">Aprovar</button>` : ""}
                    ${p.status !== "reprovado" ? `<button class="btn btn-vermelho btn-sm" data-reprov="${p.id}">Reprovar</button>` : ""}
                  </div>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;

    $$("[data-docs]").forEach((b) => b.onclick = () => {
      const p = lista.find((x) => x.id === b.dataset.docs);
      abrirModal(`
        <h3>📄 Documentos — ${p.nome}</h3>
        ${p.documentos.length ? `<div class="lista" style="margin-top:10px">
          ${p.documentos.map((d) => `<div class="doc-item"><span>📄</span><div class="nome">${d.tipo}</div><div class="status">${d.status === "aprovado" ? "✓" : d.status === "em_analise" ? "⏳" : "✕"}</div></div>`).join("")}
        </div>` : `<div class="vazio">Nenhum documento enviado.</div>`}
        ${p.documentos.filter((d) => d.status === "em_analise").length ? `<button class="btn btn-pri btn-sm btn-lg" id="dAprovaTodos">✓ Aprovar documentos em análise</button>` : ""}
        <div class="modal-acoes"><button class="btn btn-contorno btn-sm" id="dFecha">Fechar</button></div>`);
      $("#dFecha").onclick = fecharModal;
      if ($("#dAprovaTodos")) $("#dAprovaTodos").onclick = () => {
        p.documentos.forEach((d) => { if (d.status !== "aprovado") d.status = "aprovado"; });
        DB.salvar(); fecharModal(); render(); toast("Documentos aprovados.");
      };
    });

    $$("[data-aprov]").forEach((b) => b.onclick = () => {
      const p = lista.find((x) => x.id === b.dataset.aprov);
      confirmar(`<h3>Aprovar ${p.nome}?</h3><p class="card-sub">O profissional será liberado para receber oportunidades no mural (RF03/RF04).</p>`, () => {
        p.status = "aprovado";
        p.selos = ["Perfil verificado"];
        dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${p.nome} aprovado(a) pela curadoria.` });
        DB.salvar(); render(); toast(`${p.nome} aprovado! ✅`);
      });
    });
    $$("[data-reprov]").forEach((b) => b.onclick = () => {
      const p = lista.find((x) => x.id === b.dataset.reprov);
      abrirModal(`
        <h3>Reprovar ${p.nome}?</h3>
        <div class="field"><label>Motivo da reprovação</label>
          <select id="rMotivo">
            <option>Documento de antecedentes criminais ausente</option>
            <option>Documento ilegível ou inválido</option>
            <option>Dados cadastrais inconsistentes</option>
            <option>Outro motivo</option>
          </select>
        </div>
        <div class="modal-acoes">
          <button class="btn btn-contorno btn-sm" id="rCancela">Cancelar</button>
          <button class="btn btn-vermelho btn-sm" id="rConfirma">Reprovar</button>
        </div>`);
      $("#rCancela").onclick = fecharModal;
      $("#rConfirma").onclick = () => {
        p.status = "reprovado";
        p.motivoRecusa = $("#rMotivo").value;
        dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `${p.nome} reprovado(a): ${p.motivoRecusa}` });
        DB.salvar(); fecharModal(); render(); toast("Cadastro reprovado.");
      };
    });
  };
  render();
}

/* ---------- Monitoramento (RF18) ---------- */
function viewAdminMonitoramento() {
  const app = $("#app");
  const dados = DB.dados();
  const ativos = dados.servicos.filter((s) => ["aceito", "em_andamento"].includes(s.status));
  app.innerHTML = `
    <h2>🛰️ Monitoramento em tempo real</h2>
    <p class="card-sub" style="margin-bottom:14px">Acompanhe a execução dos serviços ativos (RF18). Mapa logístico com Google Maps API (simulado).</p>
    <div class="card" style="background:var(--pri-claro);border-color:#bfdbfe;margin-bottom:14px">
      <div class="flex-between">
        <div><b>🗺️ Mapa operacional</b><div class="card-sub">Marcadores gerados a partir dos check-ins dos profissionais.</div></div>
        <button class="btn btn-pri btn-sm" id="bRecarregar">Recarregar</button>
      </div>
    </div>
    <div class="lista">
      ${ativos.length ? ativos.map((s) => `
        <div class="item">
          <span class="item-icone">${s.status === "em_andamento" ? "🧽" : "📅"}</span>
          <div class="item-corpo">
            <div class="item-titulo">${s.tipo} — ${s.nomeCliente}</div>
            <div class="item-sub">${s.endereco.rua} · ${s.endereco.cidade} <span class="tag">lat ${s.endereco.lat?.toFixed(4)} / lng ${s.endereco.lng?.toFixed(4)}</span></div>
          </div>
          <div>${chipStatus(s.status)}</div>
        </div>`).join("") : `<div class="card vazio">Nenhum serviço ativo no momento.</div>`}
    </div>`;
  $("#bRecarregar").onclick = () => { toast("Mapa atualizado (integração simulada).", "ok"); viewAdminMonitoramento(); };
}

/* ---------- Repasses (RF20) ---------- */
function viewAdminRepasses() {
  const app = $("#app");
  const dados = DB.dados();
  const render = () => {
    const profs = dados.usuarios.profissionais;
    const pend = profs.filter((p) => p.saldoPendente > 0);
    const totalPend = pend.reduce((t, p) => t + p.saldoPendente, 0);

    app.innerHTML = `
      <h2>🔄 Conciliação e repasses</h2>
      <p class="card-sub" style="margin-bottom:14px">Valores devidos a cada profissional após dedução de comissão (RF20).</p>
      <div class="card">
        <div class="flex-between">
          <div><b>Total pendente de repasse</b><div class="kpi-valor montante" style="color:var(--ambar)">${fmtBrl(totalPend)}</div></div>
          <button class="btn btn-pri btn-lg" id="bPagar" ${totalPend <= 0 ? "disabled" : ""}>Pagar todos (lote) ✅</button>
        </div>
      </div>
      <div class="card scroll-x">
        <table class="tabela">
          <thead><tr><th>Profissional</th><th>Serviços concluídos</th><th>Avaliação</th><th>Pendente</th><th>Disponível</th><th>Repassar</th></tr></thead>
          <tbody>
            ${profs.map((p) => {
              const nConclu = dados.servicos.filter((s) => s.idProfissional === p.id && ["concluido", "avaliado"].includes(s.status)).length;
              return `
              <tr>
                <td><b>${p.nome}</b><div class="card-sub">${p.email}</div></td>
                <td>${nConclu}</td>
                <td>${p.avaliacaoMedia ? estrelasHtml(p.avaliacaoMedia) : "—"}</td>
                <td class="montante">${fmtBrl(p.saldoPendente)}</td>
                <td class="montante pos">${fmtBrl(p.saldoDisponivel)}</td>
                <td><button class="btn btn-verde btn-sm" data-repasse="${p.id}" ${p.saldoPendente <= 0 ? "disabled" : ""}>Repassar</button></td>
              </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;

    const repassar = (p) => {
      p.saldoDisponivel = Math.round((p.saldoDisponivel + p.saldoPendente) * 100) / 100;
      p.extrato.unshift({ data: hojeISO(0), desc: "Repasse liberado pela plataforma (líquido)", valor: Math.round(p.saldoPendente * 100) / 100 });
      dados.logs.unshift({ id: uid("log"), data: `${hojeISO(0)} ${agoraHora()}`, msg: `Repasse de ${fmtBrl(p.saldoPendente)} liberado para ${p.nome}.` });
      p.saldoPendente = 0;
      DB.salvar();
      toast(`Repasse liberado para ${p.nome}! 💚`, "ok");
      render();
    };

    $("#bPagar").onclick = () => {
      confirmar(`<h3>Liberar todos os repasses?</h3><p class="card-sub">${fmtBrl(totalPend)} serão movidos para as carteiras dos profissionais (transação via gateway — simulada).</p>`,
        () => { pend.forEach(repassar); });
    };
    $$("[data-repasse]").forEach((b) => b.onclick = () => {
      const p = profs.find((x) => x.id === b.dataset.repasse);
      confirmar(`<h3>Repassar ${p.nome}?</h3><p class="card-sub">${fmtBrl(p.saldoPendente)} será liberado para a carteira dele(a).</p>`, () => repassar(p));
    });
  };
  render();
}

/* ---------- Configuração do negócio (RF19) + checklist (RF21) ---------- */
function viewAdminConfig() {
  const app = $("#app");
  const dados = DB.dados();
  const cfg = dados.config;
  const render = () => {
    app.innerHTML = `
      <h2>⚙️ Configuração do negócio</h2>
      <p class="card-sub" style="margin-bottom:14px">Preços, comissões e categorias — sem necessidade de programação (RF19).</p>

      <div class="card">
        <h3 style="margin-bottom:10px">💰 Preços e taxas</h3>
        <div class="grid-2">
          <div class="field"><label>Residencial (R$ / cômodo)</label><input id="cRes" type="number" value="${cfg.precoResidencial}" /></div>
          <div class="field"><label>Comercial (R$ / cômodo)</label><input id="cCom" type="number" value="${cfg.precoComercial}" /></div>
          <div class="field"><label>Pós-obra (R$ / m²)</label><input id="cPos" type="number" value="${cfg.precoPosObraM2}" /></div>
          <div class="field"><label>Comissão da plataforma (%)</label><input id="cComi" type="number" min="0" max="50" step="0.5" value="${Math.round(cfg.comissaoPct * 100 * 10) / 10}" /></div>
        </div>
        <div class="card-sub" style="margin-bottom:8px">Adicionais cobrados:</div>
        ${cfg.adicionais.map((a, i) => `
          <div class="linha"><span>${a.nome}</span><b class="montante">+${fmtBrl(a.extra)}</b></div>`).join("")}
        <button class="btn btn-pri" id="cSalva">Salvar configurações</button>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">✅ Check-lists de qualidade (RF21)</h3>
        <p class="card-sub" style="margin-bottom:12px">Modelos de tarefas obrigatórias exibidas ao profissional durante a execução.</p>
        ${Object.keys(cfg.checklist).map((cat) => `
          <div style="margin-bottom:14px">
            <b>${cat}</b>
            ${cfg.checklist[cat].map((t, i) => `
              <div class="linha">
                <span style="flex:1">${t}</span>
                <button class="btn btn-ghost btn-sm" data-delchk="${cat}|${i}" style="color:var(--vermelho)">✕</button>
              </div>`).join("")}
            <div class="flex" style="margin-top:6px">
              <input id="novaTarefa_${cat}" placeholder="Nova tarefa..." style="flex:1;min-height:40px;border:1px solid var(--borda-forte);border-radius:10px;padding:8px 12px" />
              <button class="btn btn-ghost btn-sm" data-addchk="${cat}">+ Adicionar</button>
            </div>
          </div>`).join("")}
      </div>`;

    $("#cSalva").onclick = () => {
      cfg.precoResidencial = Number($("#cRes").value) || 45;
      cfg.precoComercial = Number($("#cCom").value) || 60;
      cfg.precoPosObraM2 = Number($("#cPos").value) || 18;
      cfg.comissaoPct = (Number($("#cComi").value) || 15) / 100;
      DB.salvar();
      toast("Configurações atualizadas! Os próximos orçamentos já refletem os valores. 💰", "ok");
    };
    $$("[data-delchk]").forEach((b) => b.onclick = () => {
      const [cat, i] = b.dataset.delchk.split("|");
      cfg.checklist[cat].splice(Number(i), 1);
      DB.salvar(); render();
    });
    $$("[data-addchk]").forEach((b) => b.onclick = () => {
      const cat = b.dataset.addchk;
      const inp = document.getElementById("novaTarefa_" + cat);
      const t = inp.value.trim();
      if (!t) { toast("Escreva a tarefa.", "erro"); return; }
      cfg.checklist[cat].push(t);
      DB.salvar(); render(); toast("Tarefa adicionada ao checklist.");
    });
  };
  render();
}
````

### Arquivo: js/app.js

````text
"use strict";

/* ============================================================
   Aguid@Help — Roteador e inicialização
   ============================================================ */

const ROTAS = {
  "/login": { fn: () => viewLogin(), publico: true },
  "/cadastro": { fn: () => viewCadastro(), publico: true },
  "/sair": { fn: () => sair() },

  // Cliente
  "/cliente/home": { fn: () => viewClienteHome(), perfil: "cliente" },
  "/cliente/agendar": { fn: () => viewClienteAgendar(), perfil: "cliente" },
  "/cliente/pedidos": { fn: () => viewClientePedidos(), perfil: "cliente" },
  "/cliente/enderecos": { fn: () => viewClienteEnderecos(), perfil: "cliente" },
  "/cliente/pagamentos": { fn: () => viewClientePagamentos(), perfil: "cliente" },
  "/cliente/mensagens": { fn: () => viewClienteMensagens(), perfil: "cliente" },
  "/cliente/conta": { fn: () => viewContaLGPD("cliente"), perfil: "cliente" },

  // Profissional
  "/profissional/home": { fn: () => viewProfHome(), perfil: "profissional" },
  "/profissional/perfil": { fn: () => viewProfPerfil(), perfil: "profissional" },
  "/profissional/documentos": { fn: () => viewProfDocumentos(), perfil: "profissional" },
  "/profissional/mural": { fn: () => viewProfMural(), perfil: "profissional" },
  "/profissional/servicos": { fn: () => viewProfServicos(), perfil: "profissional" },
  "/profissional/financeiro": { fn: () => viewProfFinanceiro(), perfil: "profissional" },
  "/profissional/educacao": { fn: () => viewProfEducacao(), perfil: "profissional" },
  "/profissional/mensagens": { fn: () => viewProfMensagens(), perfil: "profissional" },
  "/profissional/conta": { fn: () => viewContaLGPD("profissional"), perfil: "profissional" },

  // Admin
  "/admin/dashboard": { fn: () => viewAdminDashboard(), perfil: "admin" },
  "/admin/moderacao": { fn: () => viewAdminModeracao(), perfil: "admin" },
  "/admin/monitoramento": { fn: () => viewAdminMonitoramento(), perfil: "admin" },
  "/admin/repasses": { fn: () => viewAdminRepasses(), perfil: "admin" },
  "/admin/config": { fn: () => viewAdminConfig(), perfil: "admin" },

  // Telas com parâmetro (id)
  "/cliente/servico": { fn: (id) => viewClienteServico(id), perfil: "cliente" },
  "/profissional/servico": { fn: (id) => viewProfServico(id), perfil: "profissional" },
};

const TABS = {
  cliente: [
    { icone: ICONES.home, label: "Início", hash: "/cliente/home" },
    { icone: ICONES.agendar, label: "Agendar", hash: "/cliente/agendar" },
    { icone: ICONES.agenda, label: "Pedidos", hash: "/cliente/pedidos" },
    { icone: ICONES.mensagens, label: "Msg", hash: "/cliente/mensagens" },
    { icone: ICONES.perfil, label: "Conta", hash: "/cliente/conta" },
  ],
  profissional: [
    { icone: ICONES.home, label: "Início", hash: "/profissional/home" },
    { icone: ICONES.mural, label: "Mural", hash: "/profissional/mural" },
    { icone: ICONES.agenda, label: "Serviços", hash: "/profissional/servicos" },
    { icone: ICONES.financeiro, label: "Finanças", hash: "/profissional/financeiro" },
    { icone: ICONES.educacao, label: "Cursos", hash: "/profissional/educacao" },
  ],
  admin: [
    { icone: ICONES.admin, label: "Dashboard", hash: "/admin/dashboard" },
    { icone: ICONES.moderacao, label: "Moderação", hash: "/admin/moderacao" },
    { icone: ICONES.monitor, label: "Monitor.", hash: "/admin/monitoramento" },
    { icone: ICONES.repasses, label: "Repasses", hash: "/admin/repasses" },
    { icone: ICONES.config, label: "Config", hash: "/admin/config" },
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
  if (!rota.publico) {
    if (!sessao) { navegar("/login"); return; }
    if (rota.perfil && sessao.perfil !== rota.perfil) {
      toast("Acesso restrito ao seu perfil.", "erro");
      navegar(homeDoPerfil(sessao.perfil));
      return;
    }
  }

  // Atualiza UI comum
  if (rota.publico || raw === "/sair" || raw === "") {
    ocultarBarra("#topbar");
    ocultarBarra("#tabbar");
  } else {
    mostrarBarra("#topbar");
    mostrarBarra("#tabbar");
    montarMenus();
    renderTopbar();
    const tabs = TABS[sessao.perfil] || [];
    renderTabbar(tabs.map((t) => ({ ...t })), base);
  }

  // Executa a tela
  rota.fn(param);
  $("#app").scrollTop = 0;
  window.scrollTo(0, 0);
}

/* ---------- Registro de service worker (PWA) ---------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

/* ---------- Inicialização ---------- */
async function iniciar() {
  await DB.detectar();
  window.DB_CARREGADO = true;

  // restaura sessão da aba (login via sessionStorage)
  const s = carregarSessao();
  if (s && s.id && s.perfil) {
    const dados = DB.dados();
    const existe =
      (s.perfil === "cliente" && dados.usuarios.clientes.find((x) => x.id === s.id)) ||
      (s.perfil === "profissional" && dados.usuarios.profissionais.find((x) => x.id === s.id)) ||
      (s.perfil === "admin" && dados.admin.find((x) => x.id === s.id));
    if (existe) sessao = s;
    else limparSessao();
  }

  window.addEventListener("hashchange", rotear);
  aoPrimeiroUso();
  if (!location.hash) navegar(sessao ? homeDoPerfil(sessao.perfil) : "/login");
  else rotear();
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
````

### Arquivo: Documentacao/MODELO_ENTREGA_PI_PREENCHIDO.md

````text
# Aguid@Help — Aplicativo móvel responsivo para marketplace de serviços de limpeza profissional

## Projeto Integrador — Análise e Desenvolvimento de Sistemas (5º semestre)

### Capa

::capa::
**Tema:** Aplicativo WEB/PWA móvel responsivo
**Título:** Aguid@Help — Marketplace de serviços de limpeza profissional

**Integrantes:**
- [NOME DO INTEGRANTE 1] — RA: [RA]
- [NOME DO INTEGRANTE 2] — RA: [RA]
- [NOME DO INTEGRANTE 3] — RA: [RA]

**Instituição:** [NOME DA INSTITUIÇÃO]
**Curso:** Análise e Desenvolvimento de Sistemas
**Disciplina:** Projeto Integrador
**Orientação:** [NOME DO ORIENTADOR / PROFESSOR]
**Ano:** 2026

---

# 1. Abstract (Resumo executivo)

## Resumo

O presente projeto integrador apresenta o Aguid@Help, um aplicativo móvel responsivo (PWA — Progressive Web App) que atua como marketplace de serviços de limpeza profissional. A plataforma conecta contratantes — pessoas e empresas — a profissionais de limpeza qualificados e verificados, abrangendo serviços residenciais, comerciais e de pós-obra. O aplicativo oferece agendamento inteligente com orçamento instantâneo, seleção de profissionais por reputação e proximidade, pagamento digital seguro (simulado no MVP), acompanhamento de status em tempo real, avaliação 360°, planos de assinatura recorrente e um módulo de capacitação profissional (Aguid@Educação).

O desenvolvimento foi orientado pelas metodologias ágeis (Scrum) e priorizou um Minimo Produto Viável (MVP) que contempla os três perfis de usuário — Cliente, Profissional e Administrador — organizados em sete processos de negócio e quatorze telas funcionais. A solução foi construída com tecnologias web padrão (HTML5, CSS3 e JavaScript), permitindo execução em celulares, tablets e desktops com uma única base de código, e utiliza armazenamento local no computador do usuário (arquivo JSON), sem dependência de nuvem ou custos adicionais.

**Palavras-chave:** Limpeza Profissional, Marketplace, Aplicativo Móvel Responsivo, PWA, Agendamento, Formalização.

## Abstract

The present integrative project introduces Aguid@Help, a responsive mobile application (PWA — Progressive Web App) that works as a marketplace for professional cleaning services. The platform connects clients — individuals and companies — with qualified and verified cleaning professionals, covering residential, commercial and post-construction services. The application offers intelligent scheduling with instant budgeting, professional selection by reputation and proximity, secure digital payment (simulated in the MVP), real-time status tracking, 360° rating, recurring subscription plans and a professional training module (Aguid@Educação).

Development was guided by agile methodologies (Scrum) and prioritized a Minimum Viable Product (MVP) that covers the three user profiles — Client, Professional and Administrator — organized into seven business processes and fourteen functional screens. The solution was built with standard web technologies (HTML5, CSS3 and JavaScript), enabling execution on smartphones, tablets and desktops with a single codebase, and uses local storage on the user's computer (JSON file), with no cloud dependency or additional costs.

**Keywords:** Professional Cleaning, Marketplace, Responsive Mobile Application, PWA, Scheduling, Formalization.

---

# 2. Introdução

## 2.1 Desenvolvimento e funcionalidade

O projeto Aguid@Help está sendo desenvolvido como um marketplace digital para serviços de limpeza profissionais, atuando como intermediário eficiente entre a demanda crescente por limpeza profissional e a oferta de mão de obra qualificada. O objetivo geral envolve a oferta de serviços de limpeza (simples ou pesada), com facilidade nos agendamentos, credibilidade na qualidade dos serviços prestados e qualificação dos prestadores contratados.

A funcionalidade principal do aplicativo é a geolocalização combinada ao agendamento dinâmico: clientes encontram profissionais disponíveis em sua área e agendam serviços em tempo real, com transparência de preços e segurança nas transações.

## 2.2 Compromisso com a sociedade

O Aguid@Help se compromete a:

- **Valorizar o trabalho:** garantir que os profissionais recebam remuneração justa e transparente pelo seu trabalho, com painel financeiro, extratos e saques via PIX.
- **Segurança e confiança:** oferecer verificação de antecedentes e documentos para os profissionais, assegurando que clientes saibam quem está entrando em sua residência ou escritório.
- **Inclusão digital:** capacitar profissionais autônomos no uso da plataforma por meio do módulo Aguid@Educação, promovendo a inclusão no mercado digital de serviços.

---

# 3. Análise de Viabilidade

## 3.1 Público-alvo e segmento de mercado

A necessidade de uma aplicação como o Aguid@Help reside na fragmentação e informalidade do mercado de serviços de limpeza:

- **Comunidade (Clientes):** indivíduos e famílias buscam praticidade e segurança (saber quem está entrando em sua residência/escritório) e padronização da qualidade do serviço.
- **Empresas:** pequenos escritórios, coworkings, clínicas e startups demandam agendamentos flexíveis, sem os custos fixos de um funcionário CLT.
- **Setores (Profissionais):** diaristas e faxineiros autônomos enfrentam insegurança na busca por clientes, dificuldade na cobrança e falta de benefícios ou treinamento. Uma plataforma profissionaliza e centraliza a gestão de sua carreira.

## 3.2 Proposta de valor

- **Para o cliente:** contratação rápida, prática e segura, com orçamento instantâneo e profissionais verificados.
- **Para o profissional:** geração de renda digna, praticidade no agendamento, treinamentos e formalização do trabalho.
- **Para a sociedade:** fortalecimento da economia local, formalização do trabalho doméstico e verificação de antecedentes.

## 3.3 Viabilidade técnica e econômica

O desenvolvimento do aplicativo é viável com tecnologias web padrão abertas e gratuitas. O MVP foi construído a custo zero de software (HTML5, CSS3, JavaScript), executando localmente no computador do usuário por meio de um servidor simples em PowerShell, sem necessidade de servidores pagos ou licenças.

| Item | Descrição | Custo estimado |
|---|---|---|
| Desenvolvimento do app | Squad acadêmica; tecnologias abertas | R$ 0 (MVP acadêmico) |
| Infraestrutura | Nenhuma nuvem; servidor local no computador | R$ 0 |
| Marketing inicial | Campanhas de aquisição (fase futura) | R$ 10.000 (estimativa) |
| Legal/segurança | Verificação de antecedentes, LGPD | Variável (por serviço) |
| Total MVP | Mínimo para lançamento comercial futuro | escalável |

## 3.4 Análise SWOT

| Forças (Strengths) | Fraquezas (Weaknesses) |
|---|---|
| S1: Modelo de negócio escalável (marketplace) | W1: Dependência da qualidade do serviço de terceiros |
| S2: Foco em segurança e verificação de antecedentes | W2: Alto custo inicial de aquisição de usuários |
| S3: Transparência de preço e agendamento flexível | W3: Risco de "furar a plataforma" |

| Oportunidades (Opportunities) | Ameaças (Threats) |
|---|---|
| O1: Crescimento do mercado on-demand | T1: Concorrência estabelecida de grande porte |
| O2: Formalização do trabalho autônomo | T2: Mudanças regulatórias na legislação trabalhista |
| O3: Expansão para outras cidades rapidamente | T3: Avaliações negativas que prejudiquem a reputação |

---

# 4. Escopo Geral

O projeto desenvolve o Aguid@Help, um **aplicativo móvel responsivo (PWA)** cujo ponto central é o marketplace de serviços de limpeza, visando a integração de agendamento, formas seguras de pagamento e avaliação de perfil dos prestadores.

O escopo do MVP abrange **três perfis de usuário** e **sete processos de negócio**, entregues em **quatorze telas funcionais**:

1. **Processo 1 — Cadastro e Validação de Identidade:** gestão de perfil e competências, verificação de segurança (upload de documentos) e status de adesão.
2. **Processo 2 — Contratação e Oportunidades:** central de oportunidades do profissional e agendamento/contratação inteligente do cliente.
3. **Processo 3 — Execução e Acompanhamento:** check-in/check-out com geolocalização, checklist de qualidade, acompanhamento de status e chat interno.
4. **Processo 4 — Pós-serviço, Avaliação e Financeiro:** avaliação 360°, painel financeiro e saques, e repasses.
5. **Processo 5 — Capacitação:** módulo Aguid@Educação com treinamentos em vídeo, questionários e selos de qualificação.
6. **Processo 6 — Gestão da Plataforma:** dashboard administrativo (BI) e curadoria/monitoramento de perfis.
7. **Processo 7 — Segurança e Privacidade:** autenticação centralizada, conformidade LGPD e comunicação segura.

O aplicativo foi projetado para plataformas **mobile, tablet e desktop**, com interface responsiva e instalação como aplicativo nativo no Android (PWA).

---

# 5. Análise de Requisitos

## 5.1 Pesquisa de campo e necessidade social

Pesquisa exploratória aponta que a contratação informal de profissionais de limpeza gera insegurança (quem entra na residência), falta de padrão de qualidade e autônomos sem acesso a benefícios e treinamento. Um formulário digital pode ser aplicado para levantar: frequência de contratação, preço médio pago, principais medos (segurança, qualidade) e recursos mais desejados no aplicativo (pagamento, reagendamento, avaliação).

## 5.2 Soluções parecidas e aperfeiçoamento

Existem plataformas de serviços domésticos no mercado, porém o Aguid@Help diferencia-se por: **foco exclusivo em limpeza** com treinamento estruturado (Aguid@Educação), **transparência de preços** (cobrança por cômodo, por m² ou por hora, pré-estabelecida) e **feedback 360°** (avaliação mútua entre cliente e profissional).

## 5.3 Requisitos funcionais

A especificação foi consolidada em **25 requisitos funcionais (RF01–RF25)**, organizados conforme a orientação acadêmica por processos de negócio:

| Requisito | Descrição | Processo |
|---|---|---|
| RF01 | Gestão de perfil e competências (profissional) | Cadastro e Validação de Identidade |
| RF02 | Verificação de segurança (upload de documentos e antecedentes) | Cadastro e Validação de Identidade |
| RF03 | Status de adesão (aprovação do cadastro) | Cadastro e Validação de Identidade |
| RF04 | Central de oportunidades (aceitar/recusar serviços) | Solicitação, Orçamento e Contratação |
| RF05 | Registro de execução (check-in/out com geolocalização) | Execução e Acompanhamento Operacional |
| RF06 | Painel financeiro e saques (carteira do profissional) | Pós-Serviço, Avaliação e Financeiro |
| RF07 | Aguid@Educação (treinamentos e qualificação) | Pós-Serviço, Avaliação e Financeiro |
| RF08 | Gestão de conta e localidades (cliente) | Cadastro e Validação de Identidade |
| RF09 | Agendamento inteligente (detalhamento da limpeza) | Solicitação, Orçamento e Contratação |
| RF10 | Seleção de profissionais (vitrine com avaliações) | Solicitação, Orçamento e Contratação |
| RF11 | Acompanhamento de status (notificações em tempo real) | Execução e Acompanhamento Operacional |
| RF12 | Pagamento seguro digital (cartão, PIX, débito) | Solicitação, Orçamento e Contratação |
| RF13 | Avaliação 360° (notas e comentários) | Pós-Serviço, Avaliação e Financeiro |
| RF14 | Orçamento instantâneo (cálculo em tempo real) | Solicitação, Orçamento e Contratação |
| RF15 | Sistema de assinatura (serviços recorrentes) | Solicitação, Orçamento e Contratação |
| RF16 | Painel de controle gerencial (métricas e BI) | Governança, Configuração e Privacidade |
| RF17 | Curadoria e moderação (aprovação/reprovação de perfis) | Cadastro e Validação de Identidade |
| RF18 | Monitoramento em tempo real (mapa logístico) | Execução e Acompanhamento Operacional |
| RF19 | Configuração de negócio (preços, comissões, categorias) | Governança, Configuração e Privacidade |
| RF20 | Gestão de repasses (conciliação e pagamentos em lote) | Pós-Serviço, Avaliação e Financeiro |
| RF21 | Check-list de qualidade (tarefas obrigatórias) | Execução e Acompanhamento Operacional |
| RF22 | Autenticação centralizada (login seguro e recuperação) | Cadastro e Validação de Identidade |
| RF23 | Chat interno em tempo real (comunicação segura) | Execução e Acompanhamento Operacional |
| RF24 | Geolocalização integrada (validação de endereços e distâncias) | Cadastro e Validação de Identidade |
| RF25 | Conformidade LGPD (privacidade, exportação e exclusão de dados) | Governança, Configuração e Privacidade |

## 5.4 Requisitos não funcionais (resumo)

- **Usabilidade:** interface mobile-first, agendamento em menos de 4 passos, ícones claros e design limpo.
- **Segurança:** autenticação simulado com papéis (cliente, profissional, admin), proteção de dados conforme LGPD.
- **Desempenho:** aplicação leve (sem build), carregamento rápido e geolocalização precisa.
- **Portabilidade:** funciona em navegadores de celular, tablet e desktop; instalável como PWA no Android.
- **Acessibilidade:** alto contraste, navegação por teclado e respeito a `prefers-reduced-motion`.

---

# 6. Análise de Cenários

É fundamental simular cenários em que os resultados não sejam tão positivos, para adaptar o negócio:

- **Cenário: adesão abaixo do esperado.** Se poucos profissionais se cadastrarem, a plataforma pode fidelizar a base existente com prioridade de agendas e selos de destaque, além de campanhas de indicação.
- **Cenário: queda nas contratações.** O foco pode migrar para clientes B2B (escritórios, coworkings e clínicas) com pacotes de limpeza recorrente e contratos de assinatura.
- **Cenário: concorrência de grandes plataformas.** A diferenciação por especialização em limpeza, treinamento gratuito e preço pré-estabelecido é o principal escudo competitivo.
- **Cenário: avaliações negativas prejudicando a reputação.** A moderação administrativa (RF17) e o checklist de qualidade (RF21) atuam preventivamente; perfis com baixa avaliação podem ser despriorizados automaticamente.

---

# 7. Tecnologias Utilizadas

| Camada | Tecnologia | Justificativa |
|---|---|---|
| Frontend | HTML5, CSS3 e JavaScript (PWA) | Uma única base de código para celular, tablet e desktop; roda em qualquer navegador; instalação como app Android |
| Armazenamento | LocalStorage + arquivo JSON (servidor local) | Sem nuvem e sem custo; os dados ficam no computador do usuário |
| Servidor local | PowerShell (TCP listener) | Entrega do app e API simples de dados na rede local, sem dependências externas |
| Geolocalização | API nativa do navegador (Geolocation) | Validação de presença no check-in e cálculo de distâncias |
| PWA | Manifest + Service Worker | Modo offline e instalação na tela inicial do dispositivo |
| Modelagem | UML (casos de uso, classes, processos) | Documentação e comunicação do projeto |

**Metodologia de desenvolvimento:** Scrum (metodologia ágil), com sprints curtos e entrega contínua de valor.

**Ferramentas:** editor de código (VS Code), controle de versão (Git/GitHub, opcional), navegador e ferramentas de desenvolvimento.

---

# 8. Plano Operacional

O plano operacional descreve, na prática, como o negócio funciona a partir dos seus principais processos:

1. **Onboarding do profissional:** o profissional cria o perfil com competências e áreas de atuação (RF01), envia documentos obrigatórios (RF02) e acompanha o status de adesão (RF03) até ser aprovado pela curadoria (RF17).
2. **Contratação:** o cliente cadastra endereços (RF08), agenda o serviço com detalhamento e orçamento instantâneo (RF09/RF14), seleciona o profissional (RF10), efetua o pagamento (RF12) e pode optar por assinatura recorrente (RF15). O serviço é publicado na central de oportunidades do profissional (RF04).
3. **Execução:** no dia, o profissional realiza check-in com geolocalização (RF05), segue o checklist de qualidade (RF21) e finaliza com check-out. O cliente acompanha o status em tempo real (RF11) e a comunicação ocorre via chat interno (RF23).
4. **Pós-serviço:** o cliente avalia a experiência (RF13), o sistema calcula os valores e a comissão da plataforma, liberando o repasse ao profissional (RF06/RF20). O profissional pode se capacitar no Aguid@Educação (RF07).
5. **Gestão:** o administrador acompanha indicadores (RF16), monitora serviços ativos (RF18) e configura preços, comissões e checklists (RF19).

A plataforma cobra uma comissão percentual por serviço (configurável, padrão 15%), que sustenta a operação e os repasses.

---

# 9. Protótipo

O protótipo foi desenhado como **aplicativo móvel responsivo** (mobile-first), organizado em **14 telas** distribuídas pelos 7 processos. Navegação inferior (tab bar) no celular e menu lateral no desktop.

| Tela | Processo | Requisitos |
|---|---|---|
| Tela 01 — Gestão de Perfil e Competências | 1 | RF01 |
| Tela 02 — Verificação de Segurança e Upload de Documentos | 1 | RF02 |
| Tela 03 — Status de Aprovação do Cadastro | 1 | RF03 |
| Tela 04 — Oportunidades Disponíveis | 2 | RF04 |
| Tela 05 — Serviço em Andamento (Check-in/out) | 3 | RF05, RF21 |
| Tela 06 — Acompanhamento do Serviço e Notificações | 3 | RF11, RF23 |
| Tela 07 — Avaliação do Serviço | 4 | RF13 |
| Tela 08 — Painel Financeiro e Saques | 4 | RF06, RF20 |
| Tela 09 — Aguid@Educação | 5 | RF07 |
| Tela 10 — Dashboard Administrativo | 6 | RF16, RF18, RF19 |
| Tela 11 — Aprovação e Moderação de Prestadores | 6 | RF17 |
| Tela 12 — Login, Segurança e Privacidade | 7 | RF22, RF24, RF25 |
| Tela 13 — Chat Interno e Suporte | 7 | RF23 |
| Tela 14 — Agendamento e Contratação Inteligente | 2 | RF08, RF09, RF10, RF12, RF15 |

---

# 10. Linguagem Utilizada (Software de Programação)

O aplicativo foi desenvolvido em **HTML5, CSS3 e JavaScript** — tecnologias universais da web, de fácil manutenção e compatíveis com qualquer navegador moderno — organizadas como uma **SPA (Single Page Application)** com roteamento por hash e arquitetura em camadas:

- `database.js` — camada de dados (localStorage e API JSON local).
- `seed.js` — dados de demonstração da banca.
- `ui.js` — utilitários de interface (toasts, modais, chips).
- `views-*.js` — telas por perfil (cliente, profissional, administrador e comuns).
- `app.js` — roteador, sessão e inicialização.

O **banco de dados** é representado por um arquivo JSON armazenado localmente no computador (fora do OneDrive, em `%LOCALAPPDATA%`), consumido e gravado por uma API simples do servidor local — eliminando custo de nuvem. A escolha do JavaScript puro (sem framework) atende ao caráter acadêmico e à portabilidade do projeto.

Para modelagem foram utilizados **diagramas UML** (casos de uso e processos), presentes na disciplina de Análise de Sistemas.

---

# 11. Usabilidade | Navegação (Experiência do Usuário — UX)

A experiência do usuário é centrada em três pilares: **simplicidade, confiança e feedback imediato**.

- **Útil:** o aplicativo oferece agendamento, orçamento instantâneo, extrato financeiro e saques.
- **Utilizável:** o processo de agendamento (do início ao pagamento) é concluído em 4 passos, com informações acuradas e pesquisáveis.
- **Desejável:** a interface torna gerenciar limpeza e finanças mais simples do que ligar para um atendimento.
- **Acessível:** alto contraste, navegação por teclado e respeito a `prefers-reduced-motion`.
- **Confiável:** acesso por perfil, autenticação simulada e proteção de dados (LGPD), com exportação e exclusão de conta.
- **Localizável:** filtros de busca por categoria, localização e avaliação facilitam encontrar o profissional ideal.
- **Valor:** o autosserviço reduz custos de atendimento e melhora a satisfação de clientes e profissionais.

No celular, a navegação usa uma **barra inferior (tab bar)** com acesso rápido; no desktop, o conteúdo é reorganizado para grades amplas. O aceite de um novo serviço pelo profissional é feito em um único toque.

---

# 12. Plano de Testes

O plano de testes contempla os fluxos principais de cada processo e usuário:

| Caso | Perfil | Cenário | Resultado esperado |
|---|---|---|---|
| CT-01 | Todos | Login com contas de demonstração e acesso rápido | Redireciona ao painel correto do perfil |
| CT-02 | Cliente | Agendamento completo (tipo → detalhes → profissional → pagamento) | Orçamento atualiza em tempo real e serviço é criado |
| CT-03 | Cliente | Acompanhar pedido e avaliar serviço concluído | Timeline atualiza e avaliação alimenta a reputação |
| CT-04 | Profissional | Aceitar oportunidade do mural | Serviço vinculado à agenda |
| CT-05 | Profissional | Check-in (geolocalização) e checklist | Bloqueia check-out até checklist 100% |
| CT-06 | Profissional | Solicitar saque via PIX | Saldo disponível diminui e extrato atualiza |
| CT-07 | Admin | Aprovar/reprovar profissional pendente | Status do profissional atualiza (RF03) |
| CT-08 | Admin | Liberar repasses em lote | Carteira do profissional recebe o valor líquido |
| CT-09 | Admin | Alterar preço/comissão | Próximo orçamento reflete o novo valor |
| CT-10 | Todos | LGPD — exportar e excluir conta | Arquivo JSON baixado e dados anonimizados |
| CT-11 | Todos | Responsividade (390px e 1280px) | Sem barras/sobreposições; telas se adaptam |
| CT-12 | Todos | Testes de persistência (servidor local) | Dados salvos no notebook e reabertos |

**Tipos de teste:** funcionais, usabilidade, responsividade, persistência e segurança básica (controle de acesso por perfil).

---

# 13. Resultados de Testes de Performance e Plataformas

Os testes executados no MVP apresentaram os seguintes resultados:

- **Funcionalidade:** as 14 telas renderizaram sem erros de script; validação executada em navegador no modo headless em resoluções de celular (390×844) e desktop (1280×800) para os três perfis.
- **Fluxos:** cadastro → aprovação (admin) → oportunidade → execução → avaliação → repasse funcionaram de ponta a ponta com os dados de demonstração.
- **Persistência:** o servidor local gravou e recuperou o banco em arquivo JSON no computador; fallback para localStorage funcionou sem o servidor.
- **Responsividade:** corrigidos casos de barra de sobreposição (elementos com atributo `hidden` e `display:flex/grid`) e corte de conteúdo no celular.
- **Plataformas:** testado em Chrome/Edge (desktop) e navegadores móveis via rede local; instalação PWA disponível.
- **Pendências:** pagamento real via gateway, mapa dinâmico (Google Maps), notificações push e autenticação JWT (próximas versões).

---

# 14. Manuais de Uso (Documentação)

## 14.1 Como executar

1. Dê dois cliques em **`abrir-app.bat`** (na pasta do app). Na primeira execução, permita o acesso no Controle de Conta de Usuário e no Firewall.
2. O navegador abre **`http://localhost:8933`**.
3. Para acessar pelo celular, abra o endereço exibido na janela "AguidHelp - Servidor" (mesma rede Wi-Fi), ex.: `http://192.168.0.16:8933`.

## 14.2 Acesso rápido (banca)

| Perfil | Usuário | Senha |
|---|---|---|
| Cliente | ana@demo.com | 1234 |
| Profissional aprovado | carlos@demo.com | 1234 |
| Profissional em análise | maria@demo.com | 1234 |
| Administrador | admin@aguidhelp.com | admin123 |

## 14.3 Fluxo de demonstração recomendado

1. Admin aprova o profissional pendente (Moderação).
2. Cliente agenda uma limpeza (orçamento instantâneo) e paga (simulado).
3. Profissional aceita a oportunidade, faz check-in, conclui o checklist e realiza o check-out.
4. Cliente avalia o serviço com estrelas.
5. Admin libera os repasses em lote.
6. Profissional solicita saque via PIX e acessa o Aguid@Educação.

---

# 15. Conclusões

O projeto Aguid@Help demonstrou a viabilidade técnica e pedagógica do desenvolvimento de um marketplace de serviços de limpeza no formato de aplicativo móvel responsivo (PWA). O MVP contempla os 25 requisitos funcionais, organizados em 7 processos e 14 telas, cobrindo a jornada completa do cliente, do profissional e do administrador — do cadastro e validação de identidade até o pós-serviço, avaliação e repasses financeiros.

Os principais resultados foram: agendamento com orçamento instantâneo, verificação documental com status de adesão transparente, execução com checklist de qualidade, painel financeiro com saques e capacitação contínua dos profissionais. A solução foi validada em múltiplas plataformas e resoluções, sem erros de execução.

Para versões futuras, prevê-se: integração com gateways de pagamento reais (Stripe/Asaas), mapas dinâmicos (Google Maps API), notificações push, autenticação com JWT e banco de dados relacional, além de novos módulos de fidelização. O projeto cumpre, assim, seu objetivo de formalizar e profissionalizar o trabalho autônomo de limpeza, gerando renda digna e segurança para clientes e profissionais.

---

# 16. Referências

- BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD). Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- MDN Web Docs. Progressive Web Apps. Disponível em: https://developer.mozilla.org/pt-BR/docs/Web/Progressive_web_apps
- MDN Web Docs. Navigation du Geofencing. Disponível em: https://developer.mozilla.org/ (API de Geolocalização)
- Scrum.org. O Guia do Scrum. Disponível em: https://scrumguides.org/
- W3C. Web App Manifest. Disponível em: https://www.w3.org/TR/appmanifest/
- AGENDOR, blog: Ferramenta de comunicação. 2022. Disponível em: https://www.agendor.com.br/blog/ferramentas-comunicacao-interna-online/
- Quindim, blog: O lado bom do ambiente digital. 2022. Disponível em: https://quindim.com.br/blog/o-lado-bom-da-internet/
- Rock Conect, blog: Comportamento do consumidor digital. Disponível em: https://rockcontent.com/br/blog/comportamento-do-consumidor-digital/

> Nota: ajuste e complete as referências conforme as normas ABNT da sua instituição.
````

### Arquivo: server.ps1

````text
# ============================================================
#  Aguid@Help - Servidor local (armazenamento no computador)
#  - Serve o aplicativo (web/PWA)
#  - Salva os dados em arquivo JSON FORA do OneDrive (sem nuvem)
#  - Permite acessar pelo celular na mesma rede Wi-Fi
# ============================================================

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$porta = 8933

# Pasta de dados: fora do OneDrive (AppData\Local) -> sem sincronizacao em nuvem
$dataDir = Join-Path $env:LOCALAPPDATA "AguidHelp"
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
$dataFile = Join-Path $dataDir "aguidhelp-data.json"

function Write-Response($client, [int]$status, [string]$tipo, [byte[]]$corpo) {
  $reason = switch ($status) { 200 {"OK"} 400 {"Bad Request"} 404 {"Not Found"} 500 {"Server Error"} default {"OK"} }
  $headerTxt = "HTTP/1.1 $status $reason`r`n" +
               "Content-Type: $tipo`r`n" +
               "Content-Length: $($corpo.Length)`r`n" +
               "Connection: close`r`n" +
               "Access-Control-Allow-Origin: *`r`n" +
               "Access-Control-Allow-Methods: GET, PUT, OPTIONS`r`n" +
               "Access-Control-Allow-Headers: Content-Type`r`n" +
               "Cache-Control: no-store`r`n" +
               "`r`n"
  $headerBytes = [System.Text.Encoding]::UTF8.GetBytes($headerTxt)
  $stream = $client.GetStream()
  $stream.Write($headerBytes, 0, $headerBytes.Length)
  if ($corpo -and $corpo.Length -gt 0) { $stream.Write($corpo, 0, $corpo.Length) }
  $stream.Flush()
}

function Get-Mime($ext) {
  switch ($ext) {
    ".html" { "text/html; charset=utf-8" }
    ".css"  { "text/css; charset=utf-8" }
    ".js"   { "application/javascript; charset=utf-8" }
    ".json" { "application/json; charset=utf-8" }
    ".webmanifest" { "application/manifest+json; charset=utf-8" }
    ".png"  { "image/png" }
    ".svg"  { "image/svg+xml" }
    ".jpg"  { "image/jpeg" }
    ".ico"  { "image/x-icon" }
    default { "application/octet-stream" }
  }
}

$listener = New-Object System.Net.Sockets.TcpListener([System.Net.IPAddress]::Any, $porta)
$listener.Start()
Write-Host "=============================================="
Write-Host "  Aguid@Help - http://localhost:$porta"
Write-Host "  Dados salvos em: $dataFile"
Write-Host "=============================================="

# Descobre os IPs locais (rede privada) para acesso pelo celular
# Ignora adaptadores de VPN (Tailscale, ZeroTier, WireGuard, etc.)
$alvoVpn = "tailscale|zerotier|wireguard|tunnel|vpn|virtual|wintun|cloudflare|hamachi|radmin|nord"
try {
  $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop | Where-Object {
    $_.IPAddress -notlike "127.*" -and
    $_.InterfaceAlias -notmatch $alvoVpn -and
    ($_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" -or $_.IPAddress -like "172.1[6-9].*" -or $_.IPAddress -like "172.2[0-9].*" -or $_.IPAddress -like "172.3[0-1].*")
  } | Sort-Object @{e={ if ($_.IPAddress -like "192.168.*") { 0 } else { 1 } }}, @{e={ $_.InterfaceAlias }}
  if ($ips) {
    Write-Host ""
    Write-Host "  No celular (mesma rede Wi-Fi) use um destes:"
    foreach ($ip in $ips) { Write-Host "    http://$($ip.IPAddress)`:$porta   (rede: $($ip.InterfaceAlias))" }
  }
} catch { }

Write-Host ""
Write-Host "Aguardando conexoes... (feche esta janela para encerrar)"
Write-Host ""

try {
  while ($true) {
    $client = $null
    try { $client = $listener.AcceptTcpClient() } catch { break }
    try {
      $stream = $client.GetStream()
      $stream.ReadTimeout = 15000
      # Le a requisicao inteira (cabecalhos + possivel corpo no mesmo pacote)
      $buffer = New-Object byte[] 65536
      $acum = New-Object System.Collections.Generic.List[byte]
      $hdrIdx = -1
      while ($true) {
        $n = $stream.Read($buffer, 0, $buffer.Length)
        if ($n -le 0) { break }
        for ($i = 0; $i -lt $n; $i++) { $acum.Add($buffer[$i]) }
        $txt = [System.Text.Encoding]::UTF8.GetString($acum.ToArray())
        $hdrIdx = $txt.IndexOf("`r`n`r`n")
        if ($hdrIdx -ge 0) { break }
        if ($acum.Count -gt 262144) { break }
      }
      if ($hdrIdx -lt 0) { $hdrIdx = $acum.Count }
      $reqTxt = [System.Text.Encoding]::UTF8.GetString($acum.ToArray(), 0, $hdrIdx)
      $linhas = $reqTxt -split "\r\n"
      if ($linhas.Count -lt 1 -or -not $linhas[0]) { continue }
      $pedido = $linhas[0] -split " "
      $metodo = $pedido[0]
      $path = ($pedido[1] -split "\?")[0]   # ignora query string
      if (-not $path) { continue }

      $contentLength = 0
      foreach ($h in $linhas | Select-Object -Skip 1) {
        if ($h -match "^Content-Length:\s*(\d+)") { $contentLength = [int]$Matches[1] }
      }

      # bytes do corpo que ja vieram junto com os cabecalhos
      $corpoIni = $hdrIdx + 4
      $corpoJaTemos = if ($corpoIni -lt $acum.Count) { $acum.Count - $corpoIni } else { 0 }

      if ($path -eq "/" ) { $path = "/index.html" }

      # ---------- API de dados ----------
      if ($path -match "^/api/dados$") {
        if ($metodo -eq "GET") {
          if (Test-Path $dataFile) {
            $bytes = [System.IO.File]::ReadAllBytes($dataFile)
            Write-Response $client 200 "application/json; charset=utf-8" $bytes
          } else {
            Write-Response $client 200 "application/json; charset=utf-8" ([System.Text.Encoding]::UTF8.GetBytes("{}"))
          }
        }
        elseif ($metodo -eq "PUT") {
          $body = New-Object byte[] $contentLength
          $lido = 0
          # copia o corpo que ja veio junto com os cabecalhos
          for ($i = 0; $i -lt $corpoJaTemos -and $lido -lt $contentLength; $i++) {
            $body[$lido] = $acum[$corpoIni + $i]
            $lido++
          }
          while ($lido -lt $contentLength) {
            $m = $stream.Read($body, $lido, $contentLength - $lido)
            if ($m -le 0) { break }
            $lido += $m
          }
          [System.IO.File]::WriteAllBytes("$dataFile.tmp", $body)
          Move-Item -Force "$dataFile.tmp" $dataFile
          Write-Response $client 200 "application/json; charset=utf-8" ([System.Text.Encoding]::UTF8.GetBytes('{"ok":true}'))
        }
        elseif ($metodo -eq "OPTIONS") {
          Write-Response $client 200 "text/plain" ([byte[]]@())
        }
        else {
          Write-Response $client 400 "text/plain" ([System.Text.Encoding]::UTF8.GetBytes("Metodo nao suportado"))
        }
        continue
      }

      # ---------- Arquivos estaticos ----------
      if ($metodo -eq "GET") {
        $decoded = [System.Uri]::UnescapeDataString($path)
        $full = [System.IO.Path]::GetFullPath((Join-Path $root ($decoded.TrimStart('/'))))
        if ($full.IndexOf("..") -lt 0 -and (Test-Path $full -PathType Leaf)) {
          $bytes = [System.IO.File]::ReadAllBytes($full)
          $ext = [System.IO.Path]::GetExtension($full).ToLower()
          Write-Response $client 200 (Get-Mime $ext) $bytes
        } else {
          Write-Response $client 404 "text/html; charset=utf-8" ([System.Text.Encoding]::UTF8.GetBytes("<h1>404 - Nao encontrado</h1>"))
        }
      } else {
        Write-Response $client 400 "text/plain" ([System.Text.Encoding]::UTF8.GetBytes("Metodo nao suportado"))
      }
    } catch {
      try {
        $err = "ERRO: " + $_.Exception.Message
        try { [System.IO.File]::AppendAllText((Join-Path $dataDir "server-error.log"), ("[" + (Get-Date) + "] " + $err + "`r`n")) } catch { }
        Write-Response $client 500 "text/plain" ([System.Text.Encoding]::UTF8.GetBytes($err))
      } catch { }
    } finally {
      if ($client) { $client.Close() }
    }
  }
} finally {
  $listener.Stop()
  Write-Host "Servidor encerrado."
}
````

### Arquivo: iniciar-servidor.ps1

````text
# ============================================================
#  Aguid@Help - Iniciador do servidor (executado no logon)
#  Roda a partir da COPIA LOCAL (fora do OneDrive) = rapido.
#  Escreve um arquivo de acesso com as URLs (notebook e celular).
#  ATENCAO: este arquivo DEVE ser ASCII (sem acentos) para
#  o PowerShell 5.1 ler corretamente.
# ============================================================
$ErrorActionPreference = "Continue"

$local = Join-Path $env:LOCALAPPDATA "AguidHelp\app"
$dataDir = Join-Path $env:LOCALAPPDATA "AguidHelp"
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
New-Item -ItemType Directory -Force -Path $local | Out-Null
$server = Join-Path $local "server.ps1"

# ---------- Grava arquivo de acesso (URLs) ----------
try {
  $linhas = New-Object System.Collections.Generic.List[string]
  $linhas.Add("Aguid@Help - acesso:")
  $linhas.Add("| Notebook : http://localhost:8933")
  $alvoVpn = "tailscale|zerotier|wireguard|tunnel|vpn|virtual|wintun|cloudflare|hamachi|radmin|nord"
  Get-NetIPAddress -AddressFamily IPv4 -ErrorAction Stop | Where-Object {
    $_.IPAddress -notlike "127.*" -and $_.InterfaceAlias -notmatch $alvoVpn -and
    ($_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" -or $_.IPAddress -like "172.1[6-9].*" -or $_.IPAddress -like "172.2[0-9].*" -or $_.IPAddress -like "172.3[0-1].*")
  } | ForEach-Object { $linhas.Add("| Celular : http://$($_.IPAddress):8933   (rede: $($_.InterfaceAlias))") }
  [System.IO.File]::WriteAllLines((Join-Path $dataDir "acesso.txt"), $linhas)
} catch { }

# ---------- Mantem o servidor no ar (reinicia se cair) ----------
if (-not (Test-Path $server)) {
  [System.IO.File]::WriteAllText((Join-Path $dataDir "servidor.log"), "ERRO: server.ps1 nao encontrado em $server`r`n", (New-Object System.Text.UTF8Encoding($true)))
  exit 1
}

# registra no log quando o servidor inicia (para confirmar o autorun)
try { [System.IO.File]::AppendAllText((Join-Path $dataDir "servidor.log"), "[" + (Get-Date -Format "yyyy-MM-dd HH:mm:ss") + "] Servidor iniciado.`r`n") } catch { }

while ($true) {
  try {
    & $server
  } catch {
    try { [System.IO.File]::AppendAllText((Join-Path $dataDir "servidor.log"), "[" + (Get-Date -Format "yyyy-MM-dd HH:mm:ss") + "] Falha: " + $_.Exception.Message + "`r`n") } catch { }
  }
  Start-Sleep -Seconds 5
}
````

### Arquivo: abrir-app.bat

````text
@echo off
setlocal
title Aguid@Help - Abrir aplicativo
set "SRC=C:\Users\micha\OneDrive\00-FACULDADE\PROJETO INTEGRADOR\5to Semestre\AguidHelp"
set "LOCAL=%LOCALAPPDATA%\AguidHelp\app"

echo ==============================================
echo    Aguid@Help - http://localhost:8933
echo ==============================================
echo.

rem ==== Sincroniza a copia local com a pasta do projeto (OneDrive) ====
echo Sincronizando a copia local do aplicativo...
robocopy "%SRC%" "%LOCAL%" /MIR /NFL /NDL /NJH /NJS /NP >nul
if not exist "%LOCAL%\server.ps1" (
    echo ERRO: nao foi possivel preparar a copia local. Confira o caminho da pasta AguidHelp.
    pause
    exit /b 1
)

rem ==== Garante a porta no firewall ====
netsh advfirewall firewall add rule name="AguidHelp" dir=in action=allow protocol=TCP localport=8933 profile=any >nul 2>&1

rem ==== Inicia o servidor se ainda nao estiver no ar (da copia LOCAL) ====
netstat -ano | findstr /c:":8933" | findstr /i "listening" >nul 2>&1
if errorlevel 1 (
    start "AguidHelp - Servidor" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%LOCAL%\iniciar-servidor.ps1"
    ping -n 3 127.0.0.1 >nul
)

rem ==== Abre o navegador ====
start "" "http://localhost:8933"

echo Aplicativo aberto.
echo Para o CELULAR, use o endereco deste arquivo: %LOCALAPPDATA%\AguidHelp\acesso.txt
echo.
pause
````

### Arquivo: instalar-auto-inicio.bat

````text
@echo off
setlocal
echo ======================================================
echo   Aguid@Help - Instalar inicio automatico no Windows
echo ======================================================
echo.

set "SRC=C:\Users\micha\OneDrive\00-FACULDADE\PROJETO INTEGRADOR\5to Semestre\AguidHelp"
set "LOCAL=%LOCALAPPDATA%\AguidHelp\app"

rem ===== 1) Copia o app para a pasta local (Fora do OneDrive) =====
echo [1/4] Copiando o aplicativo para a pasta local...
robocopy "%SRC%" "%LOCAL%" /MIR /NFL /NDL /NJH /NJS /NP >nul
robocopy "%SRC%" "%LOCAL%" /E /NFL /NDL /NJH /NJS /NP >nul
echo       OK - copia em: "%LOCAL%"

rem ===== 2) Registra o inicio automatico (no login do usuario) =====
echo [2/4] Registrando inicio automatico no Windows...
reg add "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v "Aguid@Help" /t REG_SZ /d "powershell.exe -NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File \"%LOCAL%\iniciar-servidor.ps1\"" /f >nul
echo       OK - o servidor subira sozinho a cada login

rem ===== 3) Garante a porta liberada no firewall =====
echo [3/4] Verificando firewall (porta 8933)...
netsh advfirewall firewall add rule name="AguidHelp" dir=in action=allow protocol=TCP localport=8933 profile=any >nul 2>&1
echo       OK

rem ===== 4) Inicia AGORA e abre o navegador =====
echo [4/4] Iniciando o servidor agora...
netstat -ano | findstr /c:":8933" | findstr /i "listening" >nul 2>&1
if errorlevel 1 (
    start "AguidHelp - Servidor" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%LOCAL%\iniciar-servidor.ps1"
    ping -n 3 127.0.0.1 >nul
)
start "" "http://localhost:8933"

echo.
echo ======================================================
echo   PRONTO! O servidor se inicia automaticamente
echo   sempre que voce ligar o notebook.
echo.
echo   URLs de acesso (tambem em %LOCALAPPDATA%\AguidHelp\acesso.txt):
echo     Notebook: http://localhost:8933
echo     Celular : veja o IPv4 (ex.: http://192.168.x.x:8933)
echo ======================================================
echo.
pause
````

### Arquivo: desinstalar-auto-inicio.bat

````text
@echo off
setlocal
echo Removendo o inicio automatico do Aguid@Help...
reg delete "HKCU\Software\Microsoft\Windows\CurrentVersion\Run" /v "Aguid@Help" /f >nul 2>&1
echo O servidor nao inicia mais automaticamente com o Windows.
echo (Os arquivos locais em %LOCALAPPDATA%\AguidHelp\app foram mantidos.)
pause
````

### Arquivo: tunel-celular.cmd

````text
@echo off
title Aguid@Help - Tunel HTTPS para instalar no celular
setlocal
set "CF=%LOCALAPPDATA%\AguidHelp\cloudflared.exe"

echo ==================================================================
echo   Aguid@Help - Tunel HTTPS gratuito (Cloudflare)
echo.
echo   Aguarde alguns segundos ate aparecer uma linha com:
echo        https://XXXXXXXXXXXXXXXX.trycloudflare.com
echo.
echo   Digite esse endereco HTTPS no CELULAR (qualquer rede com internet)
echo   e toque em INSTALAR - o app fica na tela inicial do celular.
echo.
echo   IMPORTANTE: mantenha esta janela aberta enquanto usar o tunel.
echo   Para encerrar, feche-a. O link muda a cada abertura.
echo ==================================================================
echo.

if not exist "%CF%" (
    echo ERRO: cloudflared.exe nao encontrado.
    echo Rode novamente "instalar-auto-inicio.bat" para baixar o tunel.
    pause
    exit /b 1
)

"%CF%" tunnel --url http://localhost:8933 2>&1 | findstr /i "trycloudflare"

echo.
echo O tunel foi encerrado.
pause
````

### Arquivo: publicar-github.bat

````text
@echo off
setlocal
cd /d "%~dp0"
set "REMOTE=https://github.com/michael-rivero/AguidHelp.git"

echo ============================================================
echo   Aguid@Help - Publicar no GitHub (Paginas)
echo ============================================================
echo.

where git >nul 2>&1
if errorlevel 1 (
    echo Git nao encontrado. Instale em: https://git-scm.com/download
    pause
    exit /b 1
)

rem --- identidade do git (so se faltar) ---
for /f "delims=" %%u in ('git config --global user.name 2^>nul') do set GNAME=%%u
if "%GNAME%"=="" git config --global user.name "michael-rivero"
for /f "delims=" %%u in ('git config --global user.email 2^>nul') do set GMAIL=%%u
if "%GMAIL%"=="" git config --global user.email "michael-rivero@users.noreply.github.com"

rem --- inicia o repositorio local se necessario ---
if not exist ".git" git init -b main

rem --- define o endereco do repositorio ---
git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin "%REMOTE%"

rem --- adiciona TODOS os arquivos (inclui js, css e icons) ---
git add -A
git commit -m "AguidHelp: app e documentacao" >nul 2>&1

echo.
echo Enviando para o GitHub... (se pedir, faca login no GitHub)
echo.
git push -u origin main --force

echo.
echo ============================================================
echo   Pronto! Aguarde de 30s a 2 min e abra:
echo     https://michael-rivero.github.io/AguidHelp/
echo.
echo   Se ainda aparecer em branco: no GitHub, va em
echo   Settings (Configuracoes) - Pages - Branch: main - Save.
echo ============================================================
echo.
pause
````
