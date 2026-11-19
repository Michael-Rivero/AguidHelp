# Gestão de usuários no painel administrativo

O painel administrativo possui a rota `/admin/usuarios`, acessível pelo menu **Gestão de usuários**.
Na rota `/admin/moderacao`, a tabela de curadoria também oferece o botão **Remover** ao lado de **Aprovar** e **Reprovar**, para que a decisão de exclusão possa ser tomada durante a análise documental.

## Recursos

- Lista completa de clientes e profissionais.
- Pesquisa por nome, e-mail, CPF ou telefone.
- Filtro por tipo de perfil.
- Coluna própria de CPF, com indicação de CPF válido ou inválido para apoiar a conferência administrativa.
- Visualização dos dados cadastrais e da quantidade de serviços relacionados.
- Aprovação e reprovação de profissionais diretamente na lista, além da remoção.
- Exclusão de contas sem serviços associados.
- Anonimização de contas que possuem histórico de serviços, preservando os registros operacionais.
- Remoção direta de cadastros profissionais na tela de moderação, com a mesma confirmação e regra de preservação de histórico.

## Regra de exclusão

Quando a conta não possui serviços relacionados, ela é removida da lista correspondente. Quando possui histórico, o painel substitui os dados pessoais por informações anonimizadas, remove telefone, CPF, senha, biografia e foto, e mantém o registro para não quebrar o histórico financeiro, operacional ou de avaliações.

Toda ação exige confirmação e gera um registro no feed administrativo. A exclusão não se aplica à conta administrativa.
