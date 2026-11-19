# Campos de cadastro do Aguid@Help

## Campos obrigatórios no cadastro inicial

Estes campos precisam ser preenchidos para criar uma conta, independentemente do perfil:

| Campo | Regra | Motivo |
|---|---|---|
| Tipo de perfil | Obrigatório | Define se a conta será de cliente ou profissional. |
| Nome completo | Obrigatório | Identifica o usuário na plataforma. |
| E-mail | Obrigatório, válido, único e confirmado por código | Usado para login e comunicação; a confirmação reduz cadastros automatizados e erros de digitação. |
| Senha | Obrigatória: mínimo de 8 caracteres, com maiúscula, minúscula, número e símbolo | Protege o acesso à conta e orienta o usuário sobre o padrão de segurança. |
| Telefone (WhatsApp) | Obrigatório, celular brasileiro com DDD, único e confirmado por código | Permite comunicação relacionada ao serviço e valida o canal preferencial do produto. |
| CPF | Obrigatório, único e validado pelos dígitos verificadores | Identifica o usuário e apoia a verificação cadastral. |
| Data de nascimento | Obrigatória; política do marketplace: idade mínima de 18 anos | Evita iniciar a jornada operacional com menores de idade. |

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
- O e-mail e o WhatsApp precisam ser confirmados com códigos de seis dígitos antes da criação da conta.
- No MVP local, os códigos são exibidos na própria janela para demonstração; em produção, devem ser enviados por provedor de e-mail e pela API oficial do WhatsApp.
- A idade mínima de 18 anos é uma política operacional deste marketplace. A legislação brasileira admite trabalho a partir de 16 anos (e aprendizagem a partir de 14), com restrições específicas para menores de 18; a política mais restritiva foi escolhida para esta operação.
- E-mail, telefone e CPF não podem ser reutilizados em outra conta.
- Campos opcionais podem ser completados depois na área de perfil.
- O sistema informa qual campo precisa ser corrigido sem apagar os demais dados.
- A criação de conta não significa aprovação profissional; a aprovação depende da análise documental.
