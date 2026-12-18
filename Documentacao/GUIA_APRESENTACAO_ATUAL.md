# Aguid@Help — guia para a apresentação

**Projeto Integrador · Análise e Desenvolvimento de Sistemas · 2026**  
**Versão apresentada:** protótipo acadêmico responsivo (PWA), versão 75.  
**Acesso:** https://michael-rivero.github.io/AguidHelp/?v=75#/login

## 1. Resumo do projeto

O Aguid@Help é um protótipo de plataforma para contratar e prestar serviços de limpeza residencial, comercial e pós-obra. Ele reúne, em uma experiência acessível pelo celular ou computador, as etapas de solicitação, orçamento, aceite, execução, avaliação e acompanhamento administrativo. O objetivo da apresentação é demonstrar o fluxo de negócio e a interface, não afirmar que a empresa ou as transações financeiras já operam comercialmente.

## 2. Problema e proposta

Clientes precisam encontrar profissionais, conhecer o preço e acompanhar o serviço. Profissionais precisam receber oportunidades, organizar a agenda e registrar a execução. A equipe administrativa precisa verificar cadastros, acompanhar pendências, atender dúvidas e conferir a conclusão. O aplicativo concentra essas informações e registra cada etapa para facilitar a comunicação entre os envolvidos.

## 3. Perfis e responsabilidades

| Perfil | Jornada demonstrada |
|---|---|
| Cliente | Atualiza perfil e endereços, solicita limpeza, consulta orçamento, acompanha o serviço, vê evidências e avalia. |
| Profissional | Mantém perfil e documentos, acompanha oportunidades, aceita serviços, faz check-in e check-out, preenche checklist e anexa fotos. |
| Administrador | Acessa indicadores, usuários, equipe, chamados, suporte, monitoramento e repasses simulados. |

Dentro da demonstração administrativa, há cinco áreas: **Administração** gerencia a equipe e suas permissões; **Cadastros** analisa clientes e profissionais; **Operações** monitora serviços e confirma a finalização após conferir evidências; **Financeiro** acompanha valores e repasses; **Atendimento** recebe o suporte e encaminha casos a outras áreas quando necessário. O administrador pode iniciar o acesso de demonstração de cada área pela tela Equipe. Isso representa a divisão de trabalho proposta, ainda não contas individuais de produção.

## 4. Fluxo principal para explicar à banca

1. Cliente e profissional fazem o cadastro. A área de Cadastros aprova o cliente e confere os quatro documentos obrigatórios antes de aprovar o profissional.
2. O cliente informa local, data, tipo e detalhes da limpeza. O sistema apresenta o orçamento e registra o pagamento simulado antes de publicar a oportunidade.
3. O profissional aprovado encontra a oportunidade e a aceita. O serviço passa a constar na agenda.
4. A partir do aceite, cliente e profissional podem conversar **dentro do serviço**. Esse chat é para assuntos daquele atendimento.
5. Na execução, o profissional registra check-in, marca o checklist e pode anexar até cinco fotos pela galeria ou câmera. O cliente e Operações podem visualizar essas evidências.
6. Após o check-out, cliente e profissional registram suas avaliações. Operações confere checklist, foto e avaliações antes de confirmar a finalização. Nesse momento, o chat do serviço é encerrado.
7. O Financeiro só pode liberar o repasse do serviço validado por Operações. O suporte é separado do chat do serviço: cliente e profissional o encontram pelo botão flutuante e pelo menu. A conversa chega a Atendimento e pode ser transferida com o histórico.

**Regra de prazo modelada:** suporte e chamados têm meta de 48 horas úteis a partir da primeira mensagem ou abertura. Depois disso, tornam-se prioridade; o prazo máximo é de 72 horas úteis desde o mesmo início, ou seja, mais 24 horas úteis. A contagem considera dias úteis e o horário comercial das 8h às 17h. O protótipo exibe e organiza essa regra; sua operação real dependeria de uma equipe ativa.

## 5. Tecnologia e estado atual

O aplicativo foi construído com **HTML, CSS e JavaScript**, como página responsiva com rotas internas. O manifesto e o service worker permitem instalá-lo como PWA em dispositivos compatíveis. A publicação de demonstração está no **GitHub Pages**. As contas exibidas na tela de login são fictícias e servem para apresentar os perfis.

O funcionamento principal usa dados de demonstração guardados no navegador ou no servidor local do projeto. Há uma **sincronização acadêmica opcional pelo Supabase** para serviços e fotos entre aparelhos conectados à mesma conta de sincronização. A tabela com controle por conta foi criada e a conexão apareceu como ativa no celular; a conferência completa de uma foto entre dois aparelhos ainda deve ser apresentada como teste pendente. Essa conta de sincronização não equivale à autenticação individual de clientes, profissionais e equipe.

**Limites do MVP:** login dos perfis de demonstração, pagamento, saque/repasse, assinatura e mapa operacional não representam integrações comerciais reais. A verificação de documentos e a operação da equipe são fluxos demonstrativos. O adiantamento ao profissional é apenas um requisito documentado para uma versão futura. Para uso público seria necessário implementar autenticação individual, regras de acesso completas, processamento real de pagamento e validações operacionais e de segurança.

## 6. Demonstração sugerida (5 a 7 minutos)

1. **Abertura (40 s):** apresentar o problema, a proposta e os três perfis.
2. **Cliente (1 min):** entrar pelo acesso rápido, mostrar agendamento e orçamento. Se o tempo estiver curto, abrir um serviço já existente e mostrar status e evidências.
3. **Profissional (1 min e 30 s):** mostrar oportunidade ou serviço aceito, checklist e botão de anexar foto. Evitar depender da câmera ao vivo se a permissão do aparelho ainda não foi testada.
4. **Operações/Administração (1 min):** mostrar a conferência de evidências e a confirmação da finalização. Apontar a tela Equipe e as cinco áreas.
5. **Suporte (1 min):** diferenciar a conversa do serviço do atendimento da plataforma; mostrar transferência e chamados.
6. **Fechamento (40 s):** explicar tecnologias, o caráter acadêmico da simulação e os próximos passos.

### Fala de abertura pronta

“O Aguid@Help é um projeto integrador que simula uma plataforma de serviços de limpeza. Pensamos a jornada de três públicos: o cliente que solicita e acompanha a limpeza, o profissional que aceita e executa o serviço, e a equipe administrativa que verifica cadastros, acompanha a operação e presta suporte. Vou mostrar como essas etapas se conectam em um aplicativo que funciona no celular e no computador.”

### Fala de encerramento pronta

“O resultado desta etapa é um protótipo funcional para demonstrar o processo completo e testar a experiência de cada perfil. Pagamentos e acessos de demonstração ainda são simulados. A sincronização entre aparelhos é uma etapa acadêmica recente, e o próximo avanço é consolidar contas individuais, controle de acesso e integrações reais antes de qualquer uso comercial.”

## 7. Perguntas prováveis

**O aplicativo já funciona como empresa real?** Não. É um MVP acadêmico que demonstra os fluxos, com dados e transações simulados.

**Por que um PWA?** Uma base web responsiva pode ser acessada por link e instalada em aparelhos compatíveis, facilitando a apresentação e o teste em diferentes telas.

**As fotos são compartilhadas?** O protótipo permite anexar e mostrar fotos ao cliente e a Operações. A sincronização opcional dos serviços e fotos usa uma mesma conta acadêmica; a validação completa em dois aparelhos ainda está pendente.

**Como o atendimento é separado do serviço?** O chat do serviço é aberto após o aceite do profissional e fechado após confirmação por Operações. O suporte é um canal próprio da plataforma e pode continuar tratando uma questão fora desse período.

**Qual a próxima etapa mais importante?** Substituir os acessos e transações fictícios por autenticação individual, permissões e integrações adequadas a uma operação real.

## 8. Antes de apresentar

- Abra o link no celular e confira a conexão de internet e o carregamento da versão 74.
- Deixe escolhidos um serviço de exemplo, um perfil profissional e a tela administrativa que serão mostrados.
- Se uma função recente não carregar, siga o roteiro por dados já existentes e explique que a sincronização entre aparelhos está em validação.
- Não use dados pessoais reais na demonstração.

**Nota sobre os documentos anteriores:** `MODELO_ENTREGA_PI_PREENCHIDO.md` e o README descrevem etapas antigas do MVP em alguns trechos (por exemplo, armazenamento exclusivamente local e telas separadas de documentos). Este guia reflete a versão mais recente para a apresentação. O modelo formal pode ser atualizado depois, sem apressar afirmações sobre recursos ainda simulados.
