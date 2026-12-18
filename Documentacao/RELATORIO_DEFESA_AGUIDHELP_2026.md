# Aguid@Help — relatório do Projeto Integrador

**[NOME OFICIAL DA INSTITUIÇÃO]**  
Curso de Análise e Desenvolvimento de Sistemas · Projeto Integrador · 2026  
Michael Rivero Jauregui — RA 2024200503  
Maria Aguida da Silva Santana — RA 202501053  
Professor responsável: **[NOME COMPLETO]**  
**[CIDADE] — 2026**

> Documento acadêmico preparado segundo a estrutura e o desenho sóbrio do trabalho de referência `CCF_000055.pdf`. Descreve a versão 77 do protótipo e distingue as funções demonstráveis das integrações planejadas. Os dados institucionais entre colchetes aguardam confirmação.

## Agradecimentos

Agradecemos ao professor responsável pela orientação durante o Projeto Integrador e pelas contribuições que ajudaram a organizar a proposta, os requisitos e a apresentação do Aguid@Help. Agradecemos à instituição de ensino pela oportunidade de aplicar conhecimentos do curso de Análise e Desenvolvimento de Sistemas. Também agradecemos às pessoas que contribuíram com observações e testes do protótipo.

## Resumo

O Aguid@Help é um protótipo acadêmico de marketplace para limpeza residencial, comercial e pós-obra. O projeto organiza a jornada de clientes, profissionais e equipe administrativa em um aplicativo web responsivo e instalável como PWA em navegadores compatíveis. O cliente solicita o serviço, recebe um orçamento e confirma um pagamento simulado antes da publicação da oportunidade. O profissional aprovado aceita a proposta, registra a execução e apresenta evidências. Cliente e profissional avaliam a experiência; Operações confirma a conclusão após conferir os registros; só então o Financeiro pode liberar o repasse simulado. A equipe ainda dispõe de áreas de Cadastros, Atendimento e Administração. A solução foi construída com HTML, CSS e JavaScript e publicada para demonstração no GitHub Pages. Os testes automatizados cobrem as principais travas do fluxo financeiro e de aprovação. O trabalho demonstra a lógica e a experiência do processo; autenticação individual de produção, pagamentos reais, validação documental externa e sincronização entre aparelhos ainda exigem evolução.

**Palavras-chave:** marketplace; limpeza profissional; PWA; agendamento; execução; avaliação; repasse.

## Abstract

Aguid@Help is an academic prototype of a marketplace for residential, commercial and post-construction cleaning. It organizes the journeys of clients, cleaning professionals and administrative staff in a responsive web application that can be installed as a PWA in compatible browsers. A client requests a service, receives an estimate and confirms a simulated prepayment before the opportunity is published. An approved professional accepts the job and records its execution and photographic evidence. Both parties submit evaluations; Operations validates the completion; only then can Finance release a simulated payout. The platform also includes registration review, support and administration roles. The prototype uses HTML, CSS and JavaScript and is published on GitHub Pages for demonstration. Automated tests cover the main approval and payout gates. Real payment processing, production authentication, external document checks and full cross-device validation remain future work.

**Keywords:** marketplace; professional cleaning; PWA; scheduling; service execution; evaluation; payout.

## 1 Introdução

Contratar uma limpeza envolve combinar escopo, local, horário, preço e expectativas de qualidade. Para o profissional, é necessário conhecer a oportunidade, organizar a execução e ter clareza sobre a remuneração. Para a equipe que intermedeia o serviço, as decisões precisam estar registradas para que uma pendência não resulte em pagamento indevido. O Aguid@Help reúne essas etapas em um fluxo demonstrável.

O objetivo geral foi construir um protótipo responsivo que apresente a contratação e a prestação de serviços de limpeza de ponta a ponta. Os objetivos específicos foram: organizar três perfis de uso; mostrar o preço antes da contratação; controlar a publicação da oportunidade após o pagamento simulado; registrar execução, evidências e avaliações; separar o chat do serviço do suporte; e condicionar o repasse à confirmação por Operações.

O projeto é acadêmico. As pessoas, serviços e valores usados na apresentação são fictícios. O aplicativo permite experimentar regras de negócio e interface, mas não constitui uma empresa em funcionamento.

## 2 Análise de requisitos

### 2.1 Identificação dos usuários

O **Cliente** mantém perfil e endereços, solicita limpeza, acompanha o serviço, consulta evidências e avalia o profissional. O **Profissional** mantém perfil e documentos, acessa oportunidades após aprovação, aceita o serviço, realiza check-in e check-out, preenche checklist, anexa fotos e avalia o cliente. A **equipe administrativa** está dividida em Administração, Cadastros, Operações, Financeiro e Atendimento. O administrador demonstra o acesso a cada área por meio da tela Equipe; contas individuais de produção ainda não estão implementadas.

Cadastros aprova clientes e analisa os quatro documentos exigidos do profissional. Operações acompanha a solicitação até a conclusão sem pendências. Financeiro consulta os valores e libera repasses elegíveis. Atendimento recebe o suporte e pode transferir o histórico a outra área. Administração gerencia a equipe e suas permissões no cenário demonstrativo.

### 2.2 Solução proposta

O aplicativo usa um identificador visível para localizar o serviço entre as partes envolvidas. O cliente confirma um pagamento simulado antes de publicar a oportunidade. O profissional só pode aceitar serviços após sua aprovação. A conversa entre cliente e profissional é vinculada ao serviço: abre no aceite e fecha quando Operações confirma a finalização. O suporte usa um canal separado, acessível por botão flutuante e menu, para assuntos que dependem da plataforma.

### 2.3 Requisitos funcionais

A lista de requisitos V-01.03 do projeto reúne RF01 a RF25. No fluxo apresentado à banca, têm destaque: gestão de perfil e competências (RF01); verificação de segurança (RF02); central de oportunidades (RF04); registro de execução (RF05); painel financeiro (RF06); conta e localidades (RF08); agendamento (RF09); acompanhamento de status (RF11); pagamento digital, simulado nesta versão (RF12); avaliação das duas partes (RF13); orçamento instantâneo (RF14); monitoramento (RF18); gestão de repasses (RF20); checklist (RF21); chat interno (RF23); e conformidade de dados (RF25).

A regra financeira central é: **cliente pré-pago, profissional pós-pago**. O serviço só se torna oportunidade depois de confirmada a etapa de pagamento do cliente. O repasse ao profissional depende de check-in, checklist completo, foto, check-out, avaliações de ambas as partes e confirmação de Operações. Uma liberação já realizada não deve ser repetida.

### 2.4 Requisitos não funcionais

A interface deve adaptar-se a celular, tablet e computador, manter navegação legível e permitir identificação clara da tela atual. O PWA deve oferecer instalação em navegadores compatíveis. Os registros exibidos às partes pertinentes precisam permanecer associados ao mesmo identificador de serviço. A versão acadêmica distingue dados demonstrativos de dados reais e usa apenas dados fictícios na apresentação. Segurança de produção, controle de acesso por conta e retenção de arquivos exigem implementação adicional.

## 3 Análise de viabilidade

### 3.1 Viabilidade técnica

O protótipo usa tecnologias web padrão, sem etapa obrigatória de compilação. Pode ser aberto pelo link publicado em um navegador atualizado, e o projeto também possui servidor local de demonstração. Essa combinação facilita a apresentação em aparelhos diferentes. O armazenamento principal do cenário demonstrativo ocorre no navegador ou no servidor local; há sincronização acadêmica opcional pelo Supabase para serviços e fotos quando os aparelhos usam a mesma conta de sincronização. A conexão já foi observada no celular, mas a verificação integral de uma foto entre dois aparelhos permanece pendente.

### 3.2 Viabilidade financeira

As ferramentas usadas no protótipo permitem demonstração sem contratar um servidor pago. Isso não equivale a custo operacional zero: desenvolvimento, suporte, hospedagem, segurança, verificação documental e processamento financeiro exigiriam recursos em uma operação real. Não há receita real nem transações comerciais neste MVP; os valores exibidos servem para testar o fluxo.

### 3.3 Viabilidade social

A proposta pode organizar informações que hoje ficam dispersas entre mensagens, chamadas e comprovantes. O projeto procura dar transparência ao preço e à execução e oferecer ao profissional um registro claro da prestação do serviço. Esse benefício é uma hipótese do produto; uma validação social exigiria pesquisa com clientes e profissionais reais.

### 3.4 Riscos e limites

Os principais riscos de uma implantação comercial seriam identidade não verificada, pagamento incorreto, exposição indevida de dados e divergência sobre a qualidade do serviço. Por isso, o relatório não apresenta o protótipo como produto pronto para uso público. A demonstração preserva as regras principais, mas ainda depende de autenticação, autorização, integrações externas e auditoria mais completas.

## 4 Tecnologias utilizadas

O **frontend** utiliza HTML, CSS e JavaScript. O `index.html` carrega a aplicação; as pastas `css` e `js` contêm os estilos e a lógica das telas. O manifesto `manifest.webmanifest` e o service worker `sw.js` oferecem os recursos básicos de instalação PWA. O GitHub Pages hospeda a versão de demonstração. O projeto inclui scripts PowerShell para executar a alternativa local.

O Supabase foi conectado como opção de sincronização acadêmica, com tabela restrita por conta autenticada. Essa conta não substitui o login individual dos perfis da plataforma. Pagamento, repasse, mapas, aprovação documental e contas de demonstração não usam provedores comerciais reais nesta versão.

## 5 Protótipo

### 5.1 Plataformas e navegação

O mesmo aplicativo se adapta a telas verticais e horizontais. A barra inferior oferece acesso rápido às áreas principais. O menu lateral apresenta as opções pertinentes ao perfil, destaca a tela atual e pode ser recolhido no celular. Login e Cadastro exibem a marca em uma área fixa; a abertura visual funciona como introdução à experiência.

### 5.2 Estrutura das telas

O cliente dispõe de Perfil, Agendamentos, Serviços, Financeiro, Endereços, Suporte e Configurações. O profissional dispõe de Perfil, Oportunidades, Agendamentos, Financeiro, Educação, Suporte e Configurações. A administração dispõe de Dashboard, Equipe, Chamados, Suporte, Usuários, Aprovações, Monitoramento, Financeiro e Configurações, respeitando a área selecionada na demonstração.

### 5.3 Jornada de serviço

O fluxo parte do cadastro e aprovação das duas pessoas. O cliente cria um pedido, recebe orçamento e confirma o pagamento fictício. O serviço aparece nas oportunidades, é aceito pelo profissional e passa a ser acompanhado por ambos. Durante a execução, o profissional registra horário, checklist, fotos e observações. Depois do check-out, as duas partes avaliam. Operações confere os registros e confirma a finalização. Financeiro pode então liberar o repasse demonstrativo.

### 5.4 Atendimento e exceções

O suporte chega primeiro à área de Atendimento. Uma conversa pode ser transferida com seu histórico para outro setor. Um assunto interno pode originar chamado não visível ao cliente ou profissional; ao usuário é apresentado o protocolo pertinente. A regra de prazo especificada para suporte e chamados é de 48 horas úteis, com prioridade após esse limite e teto de 72 horas úteis desde a primeira mensagem, contando dias úteis entre 8h e 17h. O protótipo representa a organização da regra, não a operação de uma equipe de plantão.

## 6 Linguagem e estrutura do desenvolvimento

JavaScript implementa estado, navegação e regras do protótipo. A escolha permite executar a aplicação em navegadores comuns com uma única base para vários tamanhos de tela. CSS trata responsividade, hierarquia visual e estados de botões. O armazenamento demonstrativo mantém o cenário necessário à apresentação. Os testes em `tests` verificam funções críticas sem depender de um pagamento real.

Para evolução de produção, as verificações devem sair do navegador e passar a um serviço com autenticação individual, permissões por função e validação no servidor. Um banco persistente e um armazenamento de arquivos com políticas próprias serão necessários para dados reais de clientes, profissionais e evidências.

## 7 Usabilidade e navegação

O usuário identifica sua função e a tela atual pelo cabeçalho e pelo destaque da navegação. Os comandos de maior frequência aparecem na barra inferior, enquanto o menu reúne funções adicionais. A página de serviço usa cartões empilhados para manter as informações legíveis em telas estreitas. O botão flutuante com ícone de operador identifica o suporte e ocupa pouco espaço.

O cliente e o profissional encontram a conversa entre si somente no agendamento ou serviço correspondente. Essa localização reduz a confusão com o suporte da plataforma. A interface também apresenta estados como cadastro pendente, documentação aprovada, serviço aceito, execução e elegibilidade ao repasse.

Essas decisões foram verificadas durante o desenvolvimento por inspeção de telas e correções sucessivas. Uma pesquisa formal de satisfação ainda não foi realizada; percentuais de aceitação ou desempenho de usuários não são reivindicados neste relatório.

## 8 Resultados de testes

O teste automatizado `tests/fluxo-integral.test.js` passou na última verificação registrada. Ele cobre cliente pendente bloqueado, exigência de documentos para aprovação profissional, impedimento do repasse após apenas o check-out ou apenas as avaliações, liberação após a confirmação de Operações, impedimento de repasse duplicado e persistência do cenário ao trocar de área administrativa. O teste `tests/cloud-sync.test.js` também passou.

A publicação da versão 77 no GitHub Pages foi concluída e o painel financeiro foi aberto no navegador após a publicação. Essa verificação não substitui um ensaio completo em vários aparelhos. Em especial, a sincronização de fotos entre dois dispositivos e as permissões de câmera devem ser conferidas antes de apresentá-las como garantidas.

O resultado central é que as travas do processo financeiro estão representadas no protótipo. A associação automática entre uma ocorrência de suporte e o bloqueio do serviço ainda não está implementada: Operações deve respeitar manualmente a pendência antes de confirmar a finalização.

## 9 Testes de performance e plataformas

A aplicação foi publicada para acesso por link e concebida para celular e computador. Não há medição formal de tempo de carregamento, consumo de memória ou teste com amostra de dispositivos suficiente para apresentar métricas de performance. A demonstração deve ser ensaiada no aparelho e na conexão utilizados pela banca. O primeiro carregamento pode depender da rede; após isso, o PWA oferece os recursos previstos pelo navegador compatível.

## 10 Manuais de uso

### 10.1 Cliente

Abra o link do aplicativo e escolha o acesso rápido de Cliente ou faça um novo cadastro. Para um cadastro novo, aguarde a aprovação de Cadastros. Complete perfil e endereços. Em Agendamentos, escolha categoria, local, data, horário e detalhes. Leia o orçamento e confirme o pagamento **simulado**. Em Serviços, acompanhe o identificador, o status e as evidências. Após o check-out, registre a avaliação. Para dúvidas sobre a plataforma, abra Suporte pelo botão flutuante ou menu.

### 10.2 Profissional

Entre com a conta de demonstração ou cadastre-se. Em Perfil, informe competências e envie os documentos exigidos; aguarde a aprovação. Em Oportunidades, abra uma proposta e aceite-a. No agendamento, converse com o cliente somente sobre aquele serviço. Faça check-in no início, marque as tarefas concluídas, anexe ao menos uma foto e faça check-out. Avalie o cliente. Depois da confirmação de Operações e do repasse demonstrativo, consulte o saldo em Financeiro.

### 10.3 Equipe administrativa

Entre pelo acesso de Administrador. Em Equipe, use **Iniciar** para demonstrar cada área. Cadastros analisa usuários e documentos. Atendimento responde ao suporte, transfere a conversa ou abre chamado interno. Operações localiza o serviço pelo ID, confere checklist, foto, check-in, check-out e avaliações e confirma a finalização se não houver pendências. Financeiro localiza o mesmo ID e libera apenas o repasse elegível. Administração acompanha o conjunto e as permissões da equipe demonstrativa.

### 10.4 Acesso e limites da demonstração

Link: `https://michael-rivero.github.io/AguidHelp/?v=77#/login`. As contas rápidas de Ana Souza, Carlos Lima, Maria Jesus e Marcos Oliveira são fictícias. Para uma atividade completa, use nomes e dados inventados e siga `TAREFA_BANCA_FLUXO_COMPLETO.md`. O pagamento e o saque não transferem dinheiro.

## 11 Conclusões

O Aguid@Help apresenta um ciclo coerente de contratação, execução, avaliação e repasse de limpeza profissional. A revisão do fluxo identificou uma lacuna importante: antes, o Financeiro podia agir sem todas as confirmações necessárias. A versão atual condiciona a liberação à conferência de Operações, baseada em registros das duas partes e em evidência fotográfica.

As próximas etapas são validar o uso em aparelhos reais, consolidar a sincronização, implementar contas individuais e permissões no servidor, integrar pagamentos reais apenas com tratamento adequado de segurança e formalizar a relação entre suporte, pendências e bloqueios operacionais. Também permanece planejado o adiantamento ao profissional: após uma hora do primeiro check-in, até 50% da diária por dia iniciado; antes desse check-in, apenas mediante solicitação e aprovação pelo Suporte. A conciliação seria feita no último check-out. **Essa função ainda não existe no aplicativo.**

O protótipo é suficiente para demonstrar o processo acadêmico e levantar requisitos de evolução. A banca pode percorrer a atividade prática com o mesmo ID de serviço em todos os perfis pertinentes.

## 12 Referências

AGUID@HELP. **Lista de Requisitos Funcionais V-01.03**. Documento interno do Projeto Integrador, 2026.

AGUID@HELP. **Mapa unificado do Aguid@Help**. `Documentacao/MAPA_UNIFICADO_AGUIDHELP.md`, 2026.

AGUID@HELP. **Atividade da banca — um serviço do cadastro ao repasse**. `Documentacao/TAREFA_BANCA_FLUXO_COMPLETO.md`, 2026.

AGUID@HELP. **Guia para a apresentação**. `Documentacao/GUIA_APRESENTACAO_ATUAL.md`, 2026.

AGUID@HELP. **Aplicativo de demonstração, versão 77**. Disponível em: https://michael-rivero.github.io/AguidHelp/?v=77#/login. Acesso para apresentação em 2026.

PROFESSOR. **Trabalho acadêmico de referência entregue como modelo de defesa**. `CCF_000055.pdf`, 41 páginas. Material fornecido à equipe, consultado para a organização e o desenho deste relatório.
