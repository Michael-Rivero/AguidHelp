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
- Exclusão dos dados pessoais de contas sem serviços associados.
- Apagamento dos dados pessoais e anonimização dos serviços relacionados, preservando somente o histórico operacional sem vínculo com o titular.
- Remoção direta de cadastros profissionais na tela de moderação, com a mesma confirmação e regra de preservação de histórico.
- O mesmo CPF, e-mail e telefone podem ser usados em um novo cadastro depois da exclusão dos dados pessoais.
- Cadastros que já estavam anonimizados possuem a ação **Limpar referências**, que remove cópias pessoais antigas dos serviços sem apagar seus indicadores operacionais.

## Regra de exclusão

Quando a conta não possui serviços relacionados, ela é removida da lista correspondente. Quando possui histórico, o painel apaga nome, e-mail, telefone, CPF, nascimento, senha, endereços, documentos, localização e demais dados pessoais; os serviços ficam sem vínculo com o titular, mantendo apenas informações operacionais necessárias ao histórico. A conta aparece como **Anonimizada** e pode ser refeita com o mesmo CPF.

Toda ação exige confirmação e gera um registro no feed administrativo. A exclusão não se aplica à conta administrativa.
