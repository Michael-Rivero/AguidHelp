# Atividade da banca — um serviço do cadastro ao repasse

**Objetivo:** executar uma limpeza residencial fictícia e verificar, na prática, a passagem de responsabilidades entre Cliente, Profissional, Cadastros, Operações, Atendimento e Financeiro. Use apenas dados inventados. O pagamento, o repasse e o saque são simulações do MVP.

**Antes de começar:** abra a versão indicada pelo apresentador no mesmo navegador. Escolha nomes e e-mails fictícios que ainda não existam no aplicativo. O cadastro exige CPF válido e WhatsApp com DDD; use dados fictícios de teste. Anote o ID do serviço que aparecer após o agendamento, pois ele identifica o caso para todas as áreas. A banca pode dividir os papéis entre seus integrantes e alternar pelo botão **Sair**.

| Etapa | Quem executa | Ação curta | O que a banca deve conferir |
|---|---|---|---|
| 1 | Profissional | Criar conta, selecionar **Residencial** e um serviço oferecido; entrar e enviar os quatro documentos no Perfil. | Oportunidades ainda bloqueadas. |
| 2 | Cliente | Criar conta e entrar; informar endereço e forma de pagamento fictícios. | Agendamento bloqueado enquanto Cadastros não aprovar. |
| 3 | Administrador → Equipe → Cadastros | Abrir Usuários/Aprovações, analisar os dois cadastros e os documentos; aprovar ambos. | Profissional só pode ser aprovado depois dos quatro documentos aprovados. |
| 4 | Cliente | Escolher limpeza residencial, data, horário e detalhes; conferir orçamento e confirmar o pagamento simulado. | Só depois da confirmação o serviço aparece como oportunidade. Guardar o ID. |
| 5 | Profissional | Abrir Oportunidades e aceitar o serviço identificado. | Serviço entra na agenda; chat entre as duas partes fica disponível. |
| 6 | Cliente e Profissional | Trocar uma mensagem breve **dentro do serviço** sobre a execução. | O histórico pertence ao serviço; o suporte é outro canal. |
| 7 | Profissional | Fazer check-in, preencher todo o checklist, anexar uma foto pela galeria ou câmera e fazer check-out. | Antes do checklist completo, o check-out fica bloqueado. A foto aparece para cliente e Operações. |
| 8 | Cliente e Profissional | Cada um registra sua avaliação: cliente avalia o serviço; profissional avalia o cliente. | Operações ainda não deve confirmar se faltar uma das duas avaliações ou uma foto. |
| 9 | Administrador → Equipe → Operações | Abrir Monitoramento, localizar o ID, conferir checklist, foto, avaliações e marcar a revisão; confirmar finalização. | O chat do serviço se encerra. |
| 10 | Administrador → Equipe → Financeiro | Abrir Repasses, localizar o mesmo ID e liberar o valor líquido. | Antes da etapa 9, o botão deve permanecer bloqueado. Depois do repasse, não pode liberar novamente. |
| 11 | Profissional | Abrir Financeiro. | O valor liberado aparece como saldo disponível e no extrato. O saque PIX continua simulado. |

## Ocorrência opcional para envolver Atendimento

Entre as etapas 6 e 9, o cliente informa pelo **Suporte** uma dúvida ou problema e cita o ID do serviço. Em **Equipe → Atendimento**, a banca lê a mensagem, responde e, se necessário, transfere a conversa com o histórico para Operações. Se a solução depender apenas da equipe, pode abrir um chamado interno e informar o protocolo ao usuário. Operações deve esperar a resolução antes de confirmar a finalização. O vínculo entre protocolo de suporte e bloqueio automático do serviço ainda é uma melhoria futura; nesta versão, essa espera é uma decisão manual de Operações.

## Critérios de sucesso

- Cliente e profissional novos não iniciam a contratação ou atuação antes das respectivas aprovações.
- A oportunidade só é publicada após o pagamento simulado do cliente.
- O profissional registra check-in, checklist, foto e check-out; as duas partes avaliam.
- Operações não confirma um serviço com etapas pendentes.
- Financeiro só libera o repasse de um serviço confirmado por Operações e não duplica o pagamento.
- As áreas administrativas trabalham no **mesmo cenário**, preservando as decisões ao trocar de área.

## Como simplificar se faltar tempo

Use as contas rápidas de demonstração para Cliente e Profissional e comece pela etapa 4. Mantenha obrigatórias as etapas 7 a 10, pois elas mostram a validação antes do repasse. O cadastro completo e a ocorrência de suporte podem ser mostrados separadamente se a banca tiver poucos minutos.

## Regra financeira e próxima versão

Para o **cliente, o serviço é pré-pago**: a oportunidade só é oferecida após a confirmação do pagamento. Para o **profissional, o pagamento é posterior**: o saldo só é liberado depois da execução, das avaliações e da conferência de Operações. Neste MVP, pagamentos e repasses são registrados de forma simulada.

**Adiantamento — requisito futuro, ainda não implementado:** após o primeiro check-in e uma hora de serviço, o profissional poderá solicitar até **50% da diária por dia iniciado**, inclusive em serviços de vários dias. Se precisar de adiantamento **antes do primeiro check-in**, deverá solicitá-lo ao Suporte, que analisará e aprovará a exceção. No último check-out, o sistema conciliará o valor total, descontando os adiantamentos já pagos e avaliando o saldo final. Essa regra exige definição de diárias, aprovação, histórico financeiro e tratamento de cancelamentos antes de entrar no aplicativo.

## Resultado da verificação técnica

O teste automatizado `tests/fluxo-integral.test.js` executou as travas principais: bloqueio do cliente pendente, exigência dos documentos do profissional, impossibilidade de repasse após só o check-out ou só as avaliações, liberação depois de Operações, proteção contra repasse duplicado e dados compartilhados entre as áreas. O teste de sincronização existente também passou. A navegação completa da banca no telefone ainda deve ser ensaiada no link publicado antes da apresentação.
