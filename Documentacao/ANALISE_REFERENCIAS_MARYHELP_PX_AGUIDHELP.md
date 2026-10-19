# Análise de referências: Mary Help, PX Motorista e Aguid@Help

Data da análise: 19 de outubro de 2026

## Escopo adotado

As referências externas serão usadas para orientar o produto e a navegação, sem copiar identidade visual, textos, imagens ou código. A evolução das telas será feita uma por vez. A Tela 09 — Aguid@Educação foi escolhida como primeiro ciclo de validação.

## O que foi encontrado nas telas do projeto

A pasta `04-Telas` contém dois conjuntos visuais:

- o conjunto principal, com telas detalhadas de perfil, documentos, aprovação, oportunidades, execução, acompanhamento, avaliação, financeiro e educação;
- a subpasta `Nova pasta`, com variantes que detalham administração, segurança, atendimento e contratação.

O documento `AGUIDHELP_Estudo_Revisado_Processos_Telas_Requisitos.docx` consolidou a associação entre conteúdo, processo e requisito. A sequência de negócio adotada é:

| Jornada | Fluxo principal |
|---|---|
| Cliente | Login → Agendamento e contratação → Acompanhamento → Avaliação → Suporte |
| Profissional | Login → Perfil → Documentos → Aprovação → Oportunidades → Execução → Financeiro → Educação |
| Administrador | Login → Dashboard → Aprovação/moderação → Suporte |

As imagens apresentam uma linguagem de painel profissional: menu lateral escuro, cartões brancos, azul como cor de ação, indicadores, mapas, tabelas, progresso e atalhos. A Tela 09 atualizada segue essa mesma linguagem.

## Referência de negócio: Mary Help

O site da Mary Help trabalha com catálogo de serviços, unidades regionais, contratação de diaristas, recrutamento, terceirização e limpeza empresarial. A localização por CEP, cidade ou localização atual é uma etapa central para encontrar a unidade que atende o cliente.

O aplicativo Mary Help publicado na Google Play reforça essa operação local: a descrição informa que o cliente encontra a unidade mais próxima digitando o CEP ou usando a localização. A página registra mais de 100 mil downloads e atualização em 3 de novembro de 2025.

### Elementos que servem como referência

- entrada orientada à localização;
- catálogo de serviços e modalidades;
- unidade responsável pelo atendimento;
- recrutamento, seleção e treinamento de profissionais;
- contratação residencial e empresarial;
- possibilidade de serviço pontual ou recorrente;
- comunicação institucional com benefícios de confiança, segurança e qualidade.

### Diferença em relação ao Aguid@Help

O Aguid@Help está desenhado como marketplace digital de ponta a ponta. O cliente cria a solicitação, vê orçamento, seleciona um profissional, paga, acompanha a execução e avalia. O profissional administra perfil, documentos, oportunidades, check-in/out, checklist, ganhos e capacitação.

Portanto, os dois projetos atuam no mesmo setor e compartilham a intermediação de serviços, mas a Mary Help é organizada em torno de unidades/franquias e o Aguid@Help em torno de uma plataforma central com escolha direta do profissional.

## Referência de negócio: PX Motorista

O Motorista PX conecta motoristas profissionais a oportunidades de transportadoras. O profissional faz cadastro e qualificação, visualiza contratos compatíveis, escolhe as oportunidades, executa o serviço, conclui a checklist e recebe o pagamento. A plataforma destaca autonomia, transparência do valor e liberdade para escolher contrato, data e rota.

### Elementos que podem ser aproveitados como referência funcional

- cadastro e qualificação antes da liberação;
- mural de oportunidades compatíveis com perfil e região;
- informações claras antes da candidatura: local, data, atividade, valor e exigências;
- autonomia do prestador para aceitar oportunidades;
- sequência operacional com início, execução, checklist, conclusão e pagamento;
- histórico financeiro e previsibilidade do repasse;
- separação clara entre usuário que publica a demanda e prestador que executa.

### Correspondência com o Aguid@Help

| Padrão PX | Correspondência no Aguid@Help |
|---|---|
| Cadastro e qualificação | Telas 01, 02, 03 e aprovação administrativa |
| Oportunidades disponíveis | Tela 04 — Central de Oportunidades |
| Aceite de contrato | Ação de aceitar oportunidade |
| Execução acompanhada | Tela 05 — check-in, checklist e check-out |
| Acompanhamento | Tela 06 — status, mapa e notificações |
| Avaliação | Tela 07 |
| Pagamento e repasse | Tela 08 — financeiro e saques |
| Capacitação | Tela 09 — Aguid@Educação |

O PX é uma referência funcional mais próxima do fluxo do Aguid@Help do que o site público da Mary Help. A diferença é o domínio de atuação: transporte de carga no PX e limpeza profissional no Aguid@Help.

## Diretriz visual para os próximos ciclos

O protótipo do Aguid@Help será a referência visual principal. Mary Help e PX Motorista serão referências de negócio e experiência:

1. preservar a identidade azul/navy e o sistema de cartões do protótipo;
2. usar a Mary Help como referência para localização, catálogo, unidades e comunicação de confiança;
3. usar o PX como referência para oportunidades, autonomia do prestador, checklist, clareza de valores e repasse;
4. revisar uma tela por vez, mantendo o restante intacto;
5. para cada tela, conferir texto, imagem, requisito funcional, perfil do usuário, entrada, saída e ligação com a próxima etapa;
6. só alterar o código depois que a tela escolhida for validada documentalmente.

## Primeiro ciclo concluído

A Tela 09 foi reorganizada com painel de progresso, cursos em andamento, trilhas, categorias, certificados, recomendações e suporte. Também recebeu um vídeo local de exemplo e questionário condicionado à conclusão do vídeo. Essa alteração está no commit `0720d1b`.

## Próximo ciclo sugerido

O próximo passo mais coerente é revisar a Tela 14 — Agendamento e Contratação Inteligente, porque ela é a entrada da jornada do cliente e gera a oportunidade que aparece na Tela 04. Nessa revisão devem ser observados localização, tipo de serviço, recorrência, orçamento, seleção do profissional e confirmação do pagamento.

## Fontes externas consultadas

- Mary Help: https://www.maryhelp.com.br/
- Mary Help na Google Play: https://play.google.com/store/apps/details?id=com.maryhelp.newmhelp&hl=pt_BR
- Motorista PX: https://motoristapx.com.br/
- Motorista PX na Google Play: https://play.google.com/store/apps/details?id=com.br_com_motoristapx_app&hl=pt_BR
- Termos da plataforma PX: https://motoristapx.com.br/termos-de-uso
