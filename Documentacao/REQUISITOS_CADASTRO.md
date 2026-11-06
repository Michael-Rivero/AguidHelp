# Campos de cadastro do Aguid@Help

## Campos obrigatórios no cadastro inicial

Estes campos precisam ser preenchidos para criar uma conta, independentemente do perfil:

| Campo | Regra | Motivo |
|---|---|---|
| Tipo de perfil | Obrigatório | Define se a conta será de cliente ou profissional. |
| Nome completo | Obrigatório | Identifica o usuário na plataforma. |
| E-mail | Obrigatório e único | Usado para login e comunicação. |
| Senha | Obrigatória, com pelo menos 4 caracteres no MVP | Protege o acesso demonstrativo à conta. |
| Telefone | Obrigatório | Permite comunicação relacionada ao serviço. |
| CPF | Obrigatório e validado pelos dígitos verificadores | Identifica o usuário e apoia a verificação cadastral. |
| Data de nascimento | Obrigatória | Faz parte da identificação cadastral. |

## Campos obrigatórios somente para profissionais

Ao escolher o perfil Profissional, estes campos são necessários para iniciar o cadastro profissional:

| Campo | Regra | Motivo |
|---|---|---|
| Área de atuação | Obrigatória | Define o tipo de oportunidade que poderá ser apresentado. |
| Serviço principal | Obrigatório | Define a primeira competência anunciada no perfil. |

## Campos opcionais no cadastro inicial

O MVP não solicita estes dados na criação da conta. Eles podem ser preenchidos depois:

- foto de perfil;
- biografia e apresentação profissional;
- experiência detalhada;
- competências adicionais;
- áreas de atuação adicionais;
- serviços adicionais;
- endereços adicionais do cliente;
- formas de pagamento do cliente.

## Campos condicionais para liberar funcionalidades

Esses dados não impedem a criação inicial da conta, mas são necessários para utilizar determinados recursos:

- **Documentos do profissional:** necessários para análise e aprovação da atuação profissional.
- **Endereço do cliente:** necessário para criar um agendamento.
- **Forma de pagamento do cliente:** necessária para confirmar um serviço quando o fluxo financeiro estiver habilitado.
- **Disponibilidade do profissional:** necessária para aceitar serviços sem conflito de horário quando essa regra estiver integrada.

## Comportamento esperado

- O formulário identifica campos obrigatórios com `*`.
- O CPF é formatado durante a digitação e validado antes do salvamento.
- Campos opcionais podem ser completados depois na área de perfil.
- O sistema informa qual campo precisa ser corrigido sem apagar os demais dados.
- A criação de conta não significa aprovação profissional; a aprovação depende da análise documental.
