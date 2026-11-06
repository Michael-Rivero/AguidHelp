# Gestão de usuários no painel administrativo

O painel administrativo possui a rota `/admin/usuarios`, acessível pelo menu **Gestão de usuários**.

## Recursos

- Lista completa de clientes e profissionais.
- Pesquisa por nome, e-mail, CPF ou telefone.
- Filtro por tipo de perfil.
- Visualização dos dados cadastrais e da quantidade de serviços relacionados.
- Exclusão de contas sem serviços associados.
- Anonimização de contas que possuem histórico de serviços, preservando os registros operacionais.

## Regra de exclusão

Quando a conta não possui serviços relacionados, ela é removida da lista correspondente. Quando possui histórico, o painel substitui os dados pessoais por informações anonimizadas, remove telefone, CPF, senha, biografia e foto, e mantém o registro para não quebrar o histórico financeiro, operacional ou de avaliações.

Toda ação exige confirmação e gera um registro no feed administrativo. A exclusão não se aplica à conta administrativa.
