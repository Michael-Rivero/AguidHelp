# Mapa unificado do Aguid@Help

Documento de controle para manter produto, documento acadêmico, telas e requisitos com os mesmos nomes, números e regras.

## Fonte normativa adotada

1. `01-Versão para Apressentar/V-01.03-Lista de Requisitos Funcionais.docx`: fonte principal dos identificadores RF01–RF25.
2. `05-Modelo/MODELO_ENTREGA_PI_NOVO_PREENCHIDO.docx`: documento acadêmico preenchido e validado contra o modelo novo.
3. `04-Telas/AGUIDHELP_Estudo_Revisado_Processos_Telas_Requisitos.docx`: documentação revisada das telas e processos, alinhada à V-01.03.
4. `01-Versão para Apressentar/V-01.01-Lista de Requisitos Funcionais.docx`, `V-01.02` e `02-Professor/Lista de Requisitos Funcionais para o Aplicativo Aguid.docx`: versões históricas para consulta, sem autoridade para renomear RFs atuais.

## Resumo das mudanças do modelo de entrega

Na comparação com 19 temas, incluindo identificação, cabeçalho e organização do documento:

| Status | Quantidade |
|---|---:|
| Novo | 2 |
| Modificado | 10 |
| Mantido do anterior | 7 |
| Cancelado | 0 |
| Total | 19 |

Considerando somente os 17 temas de conteúdo, sem identificação, cabeçalho e organização geral, o resultado é: 2 novos, 9 modificados, 6 mantidos e 0 cancelados.

O modelo novo procura transformar um relatório genérico em um plano de produto: exige viabilidade, público e mercado, análise de cenários, plano operacional, protótipo, critérios de UX, plano de testes, resultados, manual e referências. O documento preenchido atende esses blocos, corrige a numeração duplicada do modelo e deixa claro o que é demonstrativo no MVP.

## Histórico dos requisitos

| Versão | Situação | Leitura recomendada |
|---|---|---|
| `02-Professor/Lista de Requisitos Funcionais para o Aplicativo Aguid.docx` | 56 requisitos amplos, com foco inicial em módulos de prestador, cliente e administrador. | Base histórica. Os números têm significados diferentes dos atuais. |
| `V-01.01` | Primeira consolidação em 25 requisitos. Declara 19 mantidos, 20 excluídos, 17 modificados e 5 agregados. | A tabela editorial é útil para entender a evolução, mas as categorias se sobrepõem: 19+20+17+5=61. Não usar como contagem matemática única. |
| `V-01.02` | Mantém RF01–RF25 e adiciona detalhamento técnico dos requisitos. | Intermediária; contém repetições e descrições duplicadas. |
| `V-01.03` | Mantém RF01–RF25 com nomes estáveis e detalhamento técnico. | Fonte normativa atual. |

## Dicionário canônico RF01–RF25

| ID | Nome canônico | Área principal |
|---|---|---|
| RF01 | Gestão de Perfil e Competências | Profissional |
| RF02 | Verificação de Segurança | Profissional/Administração |
| RF03 | Status de Adesão | Profissional/Administração |
| RF04 | Central de Oportunidades | Profissional |
| RF05 | Registro de Execução | Profissional |
| RF06 | Painel Financeiro e Saques | Profissional |
| RF07 | Aguid@Educação | Profissional |
| RF08 | Gestão de Conta e Localidades | Cliente |
| RF09 | Agendamento Inteligente | Cliente |
| RF10 | Seleção de Profissionais | Cliente |
| RF11 | Acompanhamento de Status | Cliente/Transversal |
| RF12 | Pagamento Seguro Digital | Cliente |
| RF13 | Avaliação 360° | Cliente/Profissional |
| RF14 | Orçamento Instantâneo | Cliente |
| RF15 | Sistema de Assinatura | Cliente |
| RF16 | Painel de Controle Gerencial | Administração |
| RF17 | Curadoria e Moderação | Administração |
| RF18 | Monitoramento em Tempo Real | Administração |
| RF19 | Configuração de Negócio | Administração |
| RF20 | Gestão de Repasses | Administração |
| RF21 | Check-list de Qualidade | Administração/Profissional |
| RF22 | Autenticação e Recuperação | Transversal |
| RF23 | Chat de Comunicação Interno | Transversal |
| RF24 | Geolocalização Integrada | Transversal |
| RF25 | Conformidade LGPD | Transversal |

## Conferência do documento preenchido

O arquivo `MODELO_ENTREGA_PI_NOVO_PREENCHIDO.docx` atende à estrutura do modelo novo:

- contém identificação dos dois integrantes;
- apresenta resumo, Abstract e palavras-chave;
- possui os capítulos 1 a 16;
- inclui viabilidade, mercado, proposta de valor, custos e SWOT;
- inclui análise de cenários e plano operacional;
- documenta tecnologias, PWA, persistência, protótipo e linguagem;
- cobre os sete critérios de UX;
- contém plano de testes e resultados separados;
- inclui manual de instalação, QR Code e contas demonstrativas;
- registra limites do MVP, como pagamentos, documentos e repasses simulados;
- usa RF01–RF25 na análise de requisitos.

O preenchido está, portanto, compatível com o modelo novo. A validação de requisitos deve seguir o dicionário V-01.03, porque ele é mais específico que os exemplos genéricos do modelo.

## Relação com as telas

O documento revisado de telas foi ajustado para usar a mesma nomenclatura. As correções principais foram:

- RF08 passou a ser **Gestão de Conta e Localidades**;
- RF14 passou a ser **Orçamento Instantâneo**;
- RF15 passou a ser **Sistema de Assinatura**;
- a Tela 14 representa a contratação do cliente e antecede a Tela 04, que mostra a oportunidade para o profissional;
- as imagens de avaliação e financeiro foram associadas pelo conteúdo visual, mesmo quando o número no nome do arquivo estava trocado;
- as duas imagens numeradas como Tela 14 foram tratadas como estados da execução e da conclusão, e não como telas distintas;
- login, privacidade e chat são recursos transversais e não etapas obrigatórias de uma única jornada linear.

## Estado atual da unificação

| Peça | Estado |
|---|---|
| Produto no repositório AguidHelp | Alinhado aos sete processos e ao MVP demonstrativo; ainda possui pendências técnicas registradas no documento preenchido. |
| Documento de entrega preenchido | Alinhado ao modelo novo e aos RF01–RF25. |
| Documento revisado de telas | Alinhado à V-01.03 após correção de RF08, RF14 e RF15. |
| Requisitos funcionais | V-01.03 definida como fonte normativa. |
| Imagens | Organizadas por conteúdo, com variantes históricas preservadas. |

## Próximas decisões que precisam ser mantidas iguais em todos os arquivos

1. Usar somente os nomes canônicos RF01–RF25.
2. Manter a contratação como origem da oportunidade profissional.
3. Definir os estados oficiais do serviço: solicitado, agendado, aceito, em deslocamento, check-in, em execução, check-out, concluído, avaliado e pago.
4. Separar claramente Cliente, Profissional e Administrador nas permissões.
5. Marcar pagamentos, documentos, mapas, notificações e repasses como simulados até que existam integrações reais.
6. Atualizar qualquer documento antigo apenas por referência ao dicionário canônico, sem reaproveitar o significado antigo do mesmo número RF.
