# Roteiro de testes das telas e processos — Aguid@Help

## 1. Objetivo

Validar se as telas, regras de negócio e transições entre cliente, profissional e administrador formam uma jornada coerente. Cada teste deve registrar o resultado observado, a evidência e a correção aplicada.

## 2. Regras antes de começar

1. Iniciar o servidor local e abrir a aplicação pelo endereço fornecido pelo servidor.
2. Confirmar que a versão carregada é a atual. Se a PWA estiver instalada, usar `Ctrl+F5` ou fechar e abrir novamente.
3. Fazer uma cópia do banco local antes de testes destrutivos. O banco pode estar no arquivo JSON da pasta de dados local ou no `localStorage` do navegador.
4. Não usar a conta pessoal para todos os testes. Criar contas de teste separadas e reutilizáveis.
5. Executar primeiro o teste sem corrigir nada no meio. Depois registrar o erro, corrigir e repetir o caso completo.
6. Após cada ação que altera dados, atualizar a tela e testar novamente. O resultado precisa sobreviver ao F5.

## 3. Dados de teste

| Perfil | Conta de demonstração | Objetivo |
|---|---|---|
| Cliente | Ana Souza | Agendamento, pedidos, pagamentos, mensagens e LGPD |
| Cliente | Pedro Martins | Segunda jornada de contratação e histórico |
| Profissional aprovado | Carlos Lima | Execução, financeiro, educação e mensagens |
| Profissional em análise | Maria Jesus | Documentos e bloqueio do mural |
| Profissional reprovado | Juliana Rocha | Reprovação, correção e novo envio |
| Administrador | Administrador | Gestão, moderação, monitoramento e repasses |
| Cadastro novo | Dados fictícios exclusivos | Validações, códigos e reuso após exclusão |

As credenciais exibidas na tela de login são apenas para demonstração. Não usar CPF real em documentação ou evidências compartilhadas.

## 4. Ficha para registrar cada teste

Preencher uma linha por caso:

| ID | Perfil | Tela/processo | Pré-condição | Passos executados | Resultado esperado | Resultado observado | Status | Evidência |
|---|---|---|---|---|---|---|---|---|
| T-000 | Cliente/Profissional/Admin | Nome da tela | Estado necessário | 1. … 2. … | O que deveria acontecer | O que ocorreu | Passou/Erro/Bloqueado | Captura ou descrição |

Classificação:

- **P0 — bloqueador:** impede login, cadastro, navegação principal ou conclusão do processo.
- **P1 — grave:** dado incorreto, perda de informação, regra de segurança quebrada ou ação que afeta outro perfil.
- **P2 — melhoria:** texto, alinhamento, acessibilidade ou comportamento que não impede a jornada.

## 5. Etapa A — inicialização e acesso

### A1. Servidor e PWA

- Abrir pelo servidor local.
- Confirmar carregamento sem erro visual.
- Confirmar que o service worker atualiza o cache.
- Fechar e reabrir a aplicação.
- Testar acesso em celular e desktop.
- Confirmar que o banco persiste após F5.

### A2. Login e proteção de rotas

- Entrar como cliente, profissional e administrador.
- Tentar senha incorreta.
- Tentar acessar rota de outro perfil pela URL.
- Sair e usar o botão voltar do navegador.
- Atualizar a página com sessão ativa.
- Fechar a aba e confirmar o comportamento da sessão.

## 6. Etapa B — cadastro e privacidade

### B1. Validações do cadastro

- Nome vazio e campos obrigatórios.
- E-mail inválido, domínio incompleto e e-mail repetido.
- Telefone fixo, celular sem DDD, número incompleto e telefone repetido.
- CPF com quantidade errada, dígitos inválidos e CPF repetido.
- Data futura, menor de 18 anos e data válida.
- Senha sem maiúscula, sem minúscula, sem número, sem símbolo e com menos de 8 caracteres.
- Perfil profissional com área e serviço principal.
- Confirmar que a mensagem de cada erro aponta o campo correto e não apaga os demais dados.

### B2. Verificação de contatos

- Confirmar que o cadastro não salva antes dos dois códigos.
- Informar código de e-mail incorreto.
- Informar código de WhatsApp incorreto.
- Confirmar com os dois códigos corretos.
- Cancelar a janela e verificar que nenhuma conta foi criada.
- Confirmar que o modo atual é demonstrativo: os códigos aparecem na tela e não são enviados por provedor externo.

### B3. Área LGPD

- Exportar os dados da conta.
- Solicitar exclusão da própria conta.
- Confirmar apagamento de CPF, e-mail, telefone, senha e dados de contato.
- Confirmar preservação somente do histórico operacional anonimizado.
- Fazer novo cadastro usando o mesmo CPF depois da exclusão.
- No administrador, testar **Limpar referências** para contas já anonimizadas.

## 7. Etapa C — jornada do cliente

### C1. Tela inicial

- Indicadores, próximos serviços, atalhos e menu.
- Links de navegação levam às rotas corretas.
- Estado vazio aparece quando não há serviços.

### C2. Agendamento

- Escolher categoria e tipo de serviço.
- Informar cômodos ou área, adicionais, data, hora e frequência.
- Selecionar ou criar endereço.
- Conferir orçamento e comissão exibidos.
- Selecionar profissional compatível.
- Confirmar o serviço.
- Verificar criação de oportunidade no histórico.

### C3. Pedidos e detalhe do serviço

- Conferir status: oportunidade, aceito, em andamento, concluído e avaliado.
- Abrir o detalhe correto pelo ID.
- Conferir profissional, endereço, valor, timeline e mensagens.
- Cancelar quando permitido.
- Avaliar serviço concluído.

### C4. Endereços, pagamentos e mensagens

- Criar, editar, excluir e definir endereço principal.
- Criar, editar e selecionar forma de pagamento.
- Abrir chat, enviar mensagem e atualizar a tela.
- Confirmar que o cliente não vê dados de outro cliente.

## 8. Etapa D — jornada do profissional

### D1. Perfil e documentos

- Completar dados do perfil.
- Adicionar competências e serviços.
- Enviar documentos.
- Conferir status em análise, aprovado e reprovado.
- Confirmar que documentos não ficam disponíveis para outro perfil.

### D2. Mural e execução

- Profissional em análise não deve aceitar oportunidades.
- Profissional aprovado visualiza o mural.
- Aceitar uma oportunidade.
- Conferir alteração para serviço aceito.
- Fazer check-in, executar checklist e fazer check-out.
- Confirmar bloqueio do check-out quando o checklist estiver incompleto.
- Conferir evidências, horário, status e saldo.

### D3. Financeiro, mensagens e educação

- Conferir saldo disponível, saldo pendente, extrato e solicitação de saque.
- Abrir mensagens relacionadas aos serviços.
- Abrir Aguid@Educação.
- Reproduzir o vídeo do curso.
- Responder o questionário.
- Confirmar conclusão somente após vídeo e avaliação exigidos.

## 9. Etapa E — jornada do administrador

### E1. Dashboard

- Conferir contagem de clientes, profissionais e serviços.
- Conferir faturamento, comissão e serviços ativos.
- Abrir itens do feed.

### E2. Gestão de usuários

- Pesquisar por nome, e-mail, telefone e CPF.
- Conferir CPF válido ou inválido na coluna própria.
- Abrir os dados detalhados.
- Aprovar profissional.
- Reprovar profissional com motivo.
- Excluir dados pessoais.
- Confirmar que histórico relacionado fica desassociado e que o mesmo CPF pode ser cadastrado novamente.
- Limpar referências de uma conta já anonimizada.

### E3. Moderação, monitoramento, repasses e configuração

- Analisar documentos e aprovar/reprovar cadastro.
- Remover dados pessoais na mesma tela de moderação.
- Conferir serviços ativos e coordenadas.
- Atualizar o monitoramento.
- Processar repasse individual e em lote.
- Alterar preços, comissão, categorias e checklist.
- Atualizar uma configuração e confirmar efeito em nova operação.

## 10. Etapa F — processo ponta a ponta

Executar com contas separadas e registrar o mesmo ID do serviço:

1. Cliente cria uma solicitação.
2. Profissional aprovado encontra a oportunidade.
3. Profissional aceita.
4. Cliente acompanha a alteração de status.
5. Profissional faz check-in.
6. Profissional conclui checklist e check-out.
7. Cliente avalia.
8. Administrador confere o serviço e libera o repasse.
9. Profissional confere o saldo.
10. Cliente e profissional consultam o histórico e as mensagens.

Se uma etapa alterar outra conta apenas depois de recarregar, registrar como limitação de sincronização, não como sucesso em tempo real.

## 11. Etapa G — qualidade e segurança

- Nenhum erro no console do navegador durante cada jornada.
- Nenhum botão sem resposta ou que encerra a sessão indevidamente.
- Nenhum dado de um perfil aparece para outro.
- Campos de senha não exibem o valor digitado.
- Ações destrutivas sempre pedem confirmação.
- Repetir clique não duplica cadastro, serviço, mensagem ou repasse.
- Testar teclado, foco, leitura visual, contraste e telas estreitas.
- Testar com conexão interrompida e verificar mensagem compreensível.
- Conferir que dados de demonstração não são confundidos com integração real.

## 12. Ordem de correção

1. Corrigir P0: acesso, rotas, criação e conclusão de serviço.
2. Corrigir P1: dados, permissões, CPF, valores, status, histórico e privacidade.
3. Corrigir P2: textos, alinhamento, acessibilidade e consistência visual.
4. Reexecutar o processo ponta a ponta depois de cada correção que altere o banco ou a navegação.
5. Fechar a rodada somente quando todos os casos P0 estiverem aprovados e os P1 tiverem correção ou justificativa registrada.

## 13. Limitações conhecidas do MVP

- Os códigos de e-mail e WhatsApp são demonstrativos e aparecem na tela; não existe envio externo configurado.
- Pagamentos, PIX, saques e alguns mapas são simulados.
- O armazenamento local e o servidor PowerShell não representam uma arquitetura de produção.
- O login e a autorização ainda são demonstrações de frontend; antes de uso real, seriam necessários backend, hash de senha, controle de sessão e provedores externos.
