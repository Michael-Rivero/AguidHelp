# Pacote de contexto do projeto Aguid@Help

Este diretório reúne os arquivos produzidos, revisados ou usados na consolidação do projeto até 09 de outubro de 2026. Ele foi preparado para que outra IA consiga entender o produto, a documentação, os requisitos e as telas sem depender do histórico de uma conversa.

## Ordem recomendada de leitura

1. `Projeto/Documentacao/CONTEXTO_PARA_IA.md` — visão geral técnica do aplicativo.
2. `Projeto/Documentacao/MAPA_UNIFICADO_AGUIDHELP.md` — fonte de organização entre produto, documento, telas e requisitos.
3. `Fontes/01-Versão para Apressentar/V-01.03-Lista de Requisitos Funcionais.docx` — fonte normativa dos RF01–RF25.
4. `Projeto/Documentacao/AGUIDHELP_Estudo_Revisado_Processos_Telas_Requisitos.docx` — processos, telas, imagens e fluxo corrigidos.
5. `Fontes/05-Modelo/MODELO_ENTREGA_PI_NOVO_PREENCHIDO.docx` — documento acadêmico preenchido.
6. `Projeto/README.md` — instruções e visão do repositório do aplicativo.
7. `Projeto/Documentacao/ANALISE_REFERENCIAS_MARYHELP_PX_AGUIDHELP.md` — comparação de negócio, navegação e diretrizes visuais para evoluir uma tela por vez.

## Conteúdo das pastas

### `Projeto`

Cópia do projeto Aguid@Help existente no repositório, incluindo código, documentação criada, QR Code e arquivos de apoio. O histórico interno do Git e diretórios temporários foram excluídos desta cópia.

### `Fontes/04-Telas`

Documentos, PDFs, protótipos e imagens originais das telas. Há dois conjuntos de imagens e variantes criadas em momentos diferentes. O documento revisado associa as imagens pelo conteúdo visual e registra as duplicidades.

### `Fontes/05-Modelo`

Modelo antigo, modelo novo e documentos preenchidos da entrega acadêmica.

### `Fontes/01-Versão para Apressentar`

Versões V-01.01, V-01.02 e V-01.03 da lista consolidada de requisitos funcionais.

### `Fontes/02-Professor`

Lista histórica com 56 requisitos funcionais e sua versão em PDF.

### `Fontes/03-Maria` e `Fontes/06-Outros`

Materiais complementares usados como referência no projeto integrador.

## Fonte normativa atual

Use a V-01.03 como referência dos nomes e significados de RF01 a RF25. As listas antigas podem conter os mesmos números com significados diferentes. O dicionário atual é:

- RF01–RF07: perfil, segurança, adesão, oportunidades, execução, financeiro e educação do profissional.
- RF08–RF15: conta e localidades, agendamento, seleção, acompanhamento, pagamento, avaliação, orçamento instantâneo e assinatura do cliente.
- RF16–RF21: dashboard, moderação, monitoramento, configuração, repasses e checklist administrativo.
- RF22–RF25: autenticação, chat, geolocalização e LGPD.

## Estado do produto

O MVP acadêmico apresenta uma aplicação web responsiva e instalável como PWA. Pagamentos, documentos, repasses, mapas e autenticação de produção são demonstrativos ou ainda dependem de integração real. As limitações e pendências estão descritas no documento preenchido e no mapa unificado.

## Referências de negócio e evolução visual

Mary Help e Motorista PX foram analisados como referências externas. O protótipo do Aguid@Help continua sendo a referência visual principal; as referências externas orientam localização, catálogo, unidades, qualificação, oportunidades, checklist, autonomia e repasses. A implementação será revisada uma tela por vez, começando pela Tela 09 — Aguid@Educação.

## Atualização da Tela 09

A área Aguid@Educação foi reorganizada para seguir o protótipo: indicadores de progresso, cursos em andamento, trilhas, categorias, certificados, recomendações e suporte. O curso c1 agora possui player para o vídeo local `Projeto/assets/educacao-tecnicas-limpeza.mp4` e exige assistir ao vídeo e acertar o questionário para concluir.

## Integrantes

- Michael Rivero Jauregui — RA 2024200503
- Maria Aguida da Silva Santana — RA 202501053

## Observação sobre conversas

Este pacote contém os arquivos salvos e os documentos consolidados. Históricos de conversas de outras sessões ou de outras contas não são incluídos automaticamente; as decisões importantes foram registradas nos arquivos acima.

## Áudio do modelo de entrega

- `Fontes/05-Modelo/MODELO_ENTREGA_PI_NOVO_PREENCHIDO_PTBR.wav`: leitura integral com voz brasileira local Piper `pt_BR-faber-medium`, na ordem original, incluindo tabela, capítulos e referências. Duração aproximada: 26 min 47 s.
- `Fontes/05-Modelo/MODELO_ENTREGA_PI_NOVO_PREENCHIDO.wav`: leitura integral do texto do documento preenchido, na ordem original, incluindo tabela, capítulos e referências. Duração aproximada: 45 min 21 s.
- O arquivo com sufixo `_PTBR` é a versão recomendada, pois usa pronúncia brasileira. O WAV sem sufixo é a versão anterior com a voz Microsoft Zira Desktop (en-US).
