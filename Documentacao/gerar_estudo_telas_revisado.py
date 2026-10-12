# -*- coding: utf-8 -*-
from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.oxml import OxmlElement
from docx.oxml.ns import qn


ROOT = Path(r"C:\Users\micha\OneDrive\00-FACULDADE\PROJETO INTEGRADOR\5to Semestre\04-Telas")
OUT = Path(r"C:\Users\micha\OneDrive\00-FACULDADE\PROJETO INTEGRADOR\5to Semestre\AguidHelp\Documentacao\AGUIDHELP_Estudo_Revisado_Processos_Telas_Requisitos.docx")


def set_cell_shading(cell, fill):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = tc_pr.find(qn('w:shd'))
    if shd is None:
        shd = OxmlElement('w:shd')
        tc_pr.append(shd)
    shd.set(qn('w:fill'), fill)


def set_cell_border(cell, **kwargs):
    tc = cell._tc
    tc_pr = tc.get_or_add_tcPr()
    borders = tc_pr.first_child_found_in('w:tcBorders')
    if borders is None:
        borders = OxmlElement('w:tcBorders')
        tc_pr.append(borders)
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        if edge in kwargs:
            edge_data = kwargs.get(edge)
            tag = 'w:{}'.format(edge)
            element = borders.find(qn(tag))
            if element is None:
                element = OxmlElement(tag)
                borders.append(element)
            for key in ['val', 'sz', 'space', 'color']:
                if key in edge_data:
                    element.set(qn('w:{}'.format(key)), str(edge_data[key]))


def set_cell_text(cell, text, bold=False, color=None, size=9.5):
    cell.text = ''
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(text)
    run.bold = bold
    run.font.name = 'Arial'
    run.font.size = Pt(size)
    if color:
        run.font.color.rgb = RGBColor(*color)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def style_table(table, header=True):
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.autofit = True
    for row_i, row in enumerate(table.rows):
        for cell in row.cells:
            set_cell_border(cell,
                            top={'val': 'single', 'sz': '4', 'color': 'B8C5D6'},
                            bottom={'val': 'single', 'sz': '4', 'color': 'B8C5D6'},
                            left={'val': 'single', 'sz': '4', 'color': 'B8C5D6'},
                            right={'val': 'single', 'sz': '4', 'color': 'B8C5D6'})
            if header and row_i == 0:
                set_cell_shading(cell, '17365D')
                for p in cell.paragraphs:
                    for r in p.runs:
                        r.font.color.rgb = RGBColor(255, 255, 255)


def add_heading(doc, text, level=1):
    p = doc.add_heading(text, level=level)
    p.paragraph_format.keep_with_next = True
    return p


def add_para(doc, text='', bold_prefix=None, italic=False, align=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(5)
    p.paragraph_format.line_spacing = 1.08
    if align is not None:
        p.alignment = align
    if bold_prefix and text.startswith(bold_prefix):
        r1 = p.add_run(bold_prefix)
        r1.bold = True
        r1.font.name = 'Arial'
        r1.font.size = Pt(10.5)
        r2 = p.add_run(text[len(bold_prefix):])
        r2.font.name = 'Arial'
        r2.font.size = Pt(10.5)
        r2.italic = italic
    else:
        r = p.add_run(text)
        r.font.name = 'Arial'
        r.font.size = Pt(10.5)
        r.italic = italic
    return p


def add_bullets(doc, items, level=0):
    for item in items:
        p = doc.add_paragraph(style='List Bullet' if level == 0 else 'List Bullet 2')
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.line_spacing = 1.0
        r = p.add_run(item)
        r.font.name = 'Arial'
        r.font.size = Pt(10)


def add_simple_table(doc, headers, rows, widths=None):
    table = doc.add_table(rows=1, cols=len(headers))
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        set_cell_text(hdr[i], h, bold=True, color=(255, 255, 255), size=9.5)
    for row in rows:
        cells = table.add_row().cells
        for i, value in enumerate(row):
            set_cell_text(cells[i], str(value), size=9.3)
    style_table(table)
    if widths:
        for row in table.rows:
            for i, width in enumerate(widths):
                row.cells[i].width = Inches(width)
    doc.add_paragraph().paragraph_format.space_after = Pt(1)
    return table


def add_rf_table(doc, reqs):
    rows = [(rf, title, relation) for rf, title, relation in reqs]
    add_simple_table(doc, ['Requisito', 'Nome', 'Relação com a tela'], rows, widths=[0.9, 2.15, 3.6])


def add_picture(doc, path, caption, width=6.45):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(2)
    if Path(path).exists():
        run = p.add_run()
        run.add_picture(str(path), width=Inches(width))
    else:
        r = p.add_run('[Imagem não localizada: {}]'.format(path))
        r.italic = True
        r.font.color.rgb = RGBColor(180, 0, 0)
    c = doc.add_paragraph()
    c.alignment = WD_ALIGN_PARAGRAPH.CENTER
    c.paragraph_format.space_after = Pt(6)
    r = c.add_run(caption)
    r.italic = True
    r.font.name = 'Arial'
    r.font.size = Pt(9)


def add_page_break(doc):
    doc.add_page_break()


def configure_document(doc):
    sec = doc.sections[0]
    sec.top_margin = Inches(0.65)
    sec.bottom_margin = Inches(0.65)
    sec.left_margin = Inches(0.75)
    sec.right_margin = Inches(0.75)
    normal = doc.styles['Normal']
    normal.font.name = 'Arial'
    normal.font.size = Pt(10.5)
    normal.paragraph_format.space_after = Pt(5)
    normal.paragraph_format.line_spacing = 1.08
    for name, size, color in [('Heading 1', 16, '17365D'), ('Heading 2', 13, '1F4E79'), ('Heading 3', 11, '2F75B5')]:
        st = doc.styles[name]
        st.font.name = 'Arial'
        st.font.size = Pt(size)
        st.font.bold = True
        st.font.color.rgb = RGBColor.from_string(color)
        st.paragraph_format.space_before = Pt(8)
        st.paragraph_format.space_after = Pt(4)
    header = sec.header.paragraphs[0]
    header.text = 'AGUID@HELP | ESTUDO REVISADO DE PROCESSOS, TELAS E REQUISITOS'
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER
    for r in header.runs:
        r.font.name = 'Arial'
        r.font.size = Pt(8)
        r.font.color.rgb = RGBColor(90, 90, 90)
    footer = sec.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = footer.add_run('Projeto Integrador | Michael Rivero Jauregui e Maria Aguida da Silva Santana')
    run.font.name = 'Arial'
    run.font.size = Pt(8)
    run.font.color.rgb = RGBColor(90, 90, 90)


screens = {
    1: {
        'title': 'Gestão de Perfil e Competências',
        'process': 1,
        'description': 'Tela de entrada do profissional após o acesso à plataforma. Permite cadastrar dados pessoais, serviços oferecidos, competências e experiência profissional. O perfil completo alimenta a validação cadastral e a busca de oportunidades compatíveis.',
        'components': ['Menu lateral com perfil, oportunidades, agendamentos, financeiro, avaliações, educação e mensagens.', 'Barra de progresso do preenchimento do perfil.', 'Dados pessoais, endereço e contatos.', 'Serviços oferecidos, áreas de atuação e competências.', 'Experiência profissional e qualificações.', 'Resumo do perfil com verificação, status, avaliação e serviços realizados.', 'Documentos vinculados ao perfil.', 'Botão para salvar alterações.'],
        'reqs': [('RF01', 'Gestão de Perfil e Competências', 'Principal: cadastro e manutenção dos dados, experiências e especialidades.'), ('RF03', 'Status de Adesão', 'Parcial: os dados alimentam a análise do cadastro.'), ('RF24', 'Geolocalização Integrada', 'Parcial: endereço e área de atuação apoiam distância e compatibilidade.'), ('RF22', 'Autenticação Centralizada', 'Indireto: somente usuários autenticados acessam o perfil.')],
        'next': 'Após salvar o perfil, o profissional segue para o envio dos documentos da Tela 02.',
        'image': ROOT / 'Tela 01 - Gestão de Perfil e Competências.png',
        'source': 'Tela 01 - Gestão de Perfil e Competências.png',
    },
    2: {
        'title': 'Verificação de Segurança e Upload de Documentos',
        'process': 1,
        'description': 'Tela de envio e validação dos documentos obrigatórios e complementares do profissional. O fluxo informa o que falta, registra o estado de cada arquivo e orienta o usuário sobre privacidade e correções necessárias.',
        'components': ['Menu lateral de navegação.', 'Barra de progresso das etapas de validação.', 'Documentos obrigatórios: identidade, CPF, comprovante de residência e certidões.', 'Documentos complementares, certificados e comprovantes de experiência.', 'Status de cada documento e da análise.', 'Dicas para envio correto dos arquivos.', 'Avisos de privacidade, segurança e LGPD.', 'Área de suporte e botão para continuar.'],
        'reqs': [('RF02', 'Verificação de Segurança', 'Principal: envio e análise da documentação de identidade.'), ('RF03', 'Status de Adesão', 'Parcial: o resultado da análise altera o estado do cadastro.'), ('RF17', 'Curadoria Administrativa e Moderação', 'Indireto: os arquivos serão analisados pela administração.'), ('RF25', 'Conformidade com a LGPD', 'Parcial: documentos e dados pessoais devem ser protegidos.')],
        'next': 'Depois do envio, o profissional acompanha a decisão na Tela 03. Se houver pendência, o retorno deve levar de volta a esta tela.',
        'image': ROOT / 'Tela 02 - Verificação de Segurança e Upload de Documentos.png',
        'source': 'Tela 02 - Verificação de Segurança e Upload de Documentos.png',
    },
    3: {
        'title': 'Status de Aprovação do Cadastro',
        'process': 1,
        'description': 'Tela de acompanhamento da análise cadastral. Exibe o estado atual, as etapas concluídas, pendências, documentos enviados, previsão de conclusão e instruções para o próximo passo.',
        'components': ['Menu lateral de navegação.', 'Linha de progresso do cadastro.', 'Status: em análise, aprovado, pendente de correção ou reprovado.', 'Histórico de atualizações e datas.', 'Previsão de conclusão da análise.', 'Consulta aos documentos enviados.', 'Orientações para correção e próximos passos.', 'Notificações e suporte.'],
        'reqs': [('RF03', 'Status de Adesão', 'Principal: informa a decisão e as pendências do cadastro.'), ('RF02', 'Verificação de Segurança', 'Parcial: permite consultar os documentos analisados.'), ('RF17', 'Curadoria Administrativa e Moderação', 'Indireto: reflete a decisão da equipe administrativa.'), ('RF22', 'Autenticação Centralizada', 'Indireto: protege os dados do processo.')],
        'next': 'Quando aprovado, o profissional pode receber oportunidades. Quando pendente, corrige os documentos na Tela 02.',
        'image': ROOT / 'Tela 03 - Status de Aprovação do Cadastro.png',
        'source': 'Tela 03 - Status de Aprovação do Cadastro.png',
    },
    4: {
        'title': 'Central de Oportunidades',
        'process': 2,
        'description': 'Tela usada pelo profissional aprovado para localizar serviços compatíveis com seu perfil, disponibilidade e área de atuação. A tela reúne filtros, valores, distância e localização antes da manifestação de interesse.',
        'components': ['Menu lateral com oportunidades e serviços.', 'Busca por palavra-chave ou tipo de serviço.', 'Filtros por categoria, local, distância e data.', 'Lista com endereço, horário, valor estimado e situação.', 'Mapa das oportunidades.', 'Indicador de distância.', 'Alertas para novas oportunidades.', 'Suporte ao profissional.'],
        'reqs': [('RF04', 'Central de Oportunidades', 'Principal: lista e filtra oportunidades compatíveis.'), ('RF11', 'Acompanhamento de Status', 'Parcial: acompanha solicitações e oportunidades.'), ('RF24', 'Geolocalização Integrada', 'Parcial: calcula proximidade e deslocamento.'), ('RF22', 'Autenticação Centralizada', 'Indireto: acesso restrito a profissionais aprovados.')],
        'next': 'Ao aceitar uma oportunidade, o serviço passa para a Tela 05. A solicitação do cliente que originou a oportunidade está documentada na Tela 14.',
        'image': ROOT / 'Tela 04 - Oportunidades Disponíveis.png',
        'source': 'Tela 04 - Oportunidades Disponíveis.png',
    },
    5: {
        'title': 'Serviço em Andamento – Check-in e Check-out',
        'process': 3,
        'description': 'Tela usada durante a execução do atendimento. O profissional confirma a chegada, valida a localização, acompanha o checklist, registra evidências e encerra o serviço com check-out.',
        'components': ['Informações do serviço, cliente, endereço, data, horário e valor.', 'Mapa para validação da localização.', 'Botão de check-in.', 'Checklist de tarefas.', 'Linha do tempo do serviço.', 'Área para evidências e avisos.', 'Botão de check-out.'],
        'reqs': [('RF05', 'Registro de Execução', 'Principal: registra presença, início e encerramento.'), ('RF21', 'Check-list de Qualidade', 'Mantém as tarefas obrigatórias do atendimento.'), ('RF24', 'Geolocalização Integrada', 'Confirma a presença no endereço correto.'), ('RF11', 'Acompanhamento de Status', 'Atualiza o andamento para o cliente.'), ('RF18', 'Monitoramento em Tempo Real', 'Alimenta o acompanhamento administrativo.')],
        'next': 'Após o check-in, a Tela 06 informa o cliente sobre deslocamento, execução e conclusão. O check-out libera a etapa de avaliação.',
        'image': ROOT / 'Tela 05 – Serviço em Andamento.png',
        'source': 'Tela 05 – Serviço em Andamento.png',
    },
    6: {
        'title': 'Acompanhamento do Serviço e Notificações',
        'process': 3,
        'description': 'Tela voltada ao cliente para acompanhar o serviço em tempo real. Exibe o profissional, localização, etapa atual, notificações e acesso ao suporte ou chat relacionado ao atendimento.',
        'components': ['Dados do serviço contratado e do profissional.', 'Mapa com localização do prestador.', 'Linha do tempo: deslocamento, check-in, execução e conclusão.', 'Notificações automáticas.', 'Área de suporte e abertura do chat.', 'Resumo da execução e do encerramento.'],
        'reqs': [('RF11', 'Acompanhamento de Status', 'Principal: mostra o progresso e as atualizações.'), ('RF18', 'Monitoramento em Tempo Real', 'Parcial: compartilha o andamento com a operação.'), ('RF24', 'Geolocalização Integrada', 'Parcial: mostra a localização durante o atendimento.'), ('RF23', 'Chat Interno em Tempo Real', 'Parcial: abre comunicação segura sobre o serviço.')],
        'next': 'Quando o serviço é concluído, cliente e profissional seguem para a Tela 07. O suporte pode abrir a Tela 13 a qualquer momento.',
        'image': ROOT / 'Tela 06 – Acompanhamento do Serviço e Notificações.png',
        'source': 'Tela 06 – Acompanhamento do Serviço e Notificações.png',
    },
    7: {
        'title': 'Avaliação do Serviço',
        'process': 4,
        'description': 'Tela exibida após a conclusão do serviço. Cliente e profissional registram notas e comentários sobre a experiência, a qualidade, a pontualidade e o cumprimento das tarefas.',
        'components': ['Resumo do serviço realizado.', 'Dados do profissional e do cliente.', 'Notas por estrelas.', 'Critérios de qualidade, pontualidade, comunicação e cordialidade.', 'Campo de comentário.', 'Histórico das etapas do serviço.', 'Avaliação mútua e botão de envio.'],
        'reqs': [('RF13', 'Avaliação 360°', 'Principal: permite avaliação mútua por notas e comentários.'), ('RF21', 'Check-list de Qualidade', 'Parcial: avalia o cumprimento das tarefas.'), ('RF05', 'Registro de Execução', 'Parcial: usa o histórico do atendimento.'), ('RF11', 'Acompanhamento de Status', 'Parcial: apresenta o resumo do ciclo concluído.')],
        'next': 'Após o envio da avaliação, os valores do serviço são liberados para consulta no Painel Financeiro da Tela 08.',
        'image': ROOT / 'Tela 08 – Avaliação do Serviço.png',
        'source': 'Tela 08 – Avaliação do Serviço.png (variante visual do item 7)',
    },
    8: {
        'title': 'Painel Financeiro e Saques',
        'process': 4,
        'description': 'Tela usada pelo profissional para acompanhar ganhos, valores pendentes, repasses e solicitações de saque após a conclusão e avaliação dos serviços.',
        'components': ['Saldo disponível, saldo pendente e total recebido.', 'Quantidade de serviços realizados.', 'Gráfico de evolução dos ganhos.', 'Distribuição dos recebimentos.', 'Histórico de movimentações.', 'Solicitação de saque e método de recebimento.', 'Acesso ao suporte financeiro.'],
        'reqs': [('RF06', 'Gestão Financeira e Saques', 'Principal: consulta ganhos e solicita transferências.'), ('RF20', 'Repasses Financeiros', 'Controla liberação e repasse dos pagamentos.'), ('RF12', 'Processamento de Pagamentos', 'Parcial: os valores vêm dos pagamentos dos clientes.'), ('RF18', 'Monitoramento em Tempo Real', 'Parcial: atualiza movimentações conforme os serviços.'), ('RF22', 'Autenticação Centralizada', 'Indireto: protege os dados financeiros.')],
        'next': 'A capacitação profissional fica disponível na Tela 09. O painel também pode ser aberto diretamente pelo menu lateral.',
        'image': ROOT / 'Tela 07 – Painel Financeiro e Saques.png',
        'source': 'Tela 07 – Painel Financeiro e Saques.png (variante visual do item 8)',
    },
    9: {
        'title': 'Aguid@Educação',
        'process': 5,
        'description': 'Área de desenvolvimento profissional com cursos, trilhas, atividades, certificados e recomendações para melhorar a qualificação dos prestadores.',
        'components': ['Busca de cursos.', 'Painel de progresso.', 'Trilhas de aprendizagem.', 'Cursos em destaque e recomendados.', 'Atividades pendentes.', 'Histórico de conquistas e certificados.', 'Acesso ao suporte.'],
        'reqs': [('RF07', 'Aguid@Educação', 'Principal: disponibiliza cursos e certificações.'), ('RF13', 'Avaliação 360°', 'Parcial: qualificações apoiam reputação e desempenho.'), ('RF21', 'Check-list de Qualidade', 'Parcial: treinamento padroniza procedimentos.'), ('RF16', 'Dashboard Gerencial', 'Parcial: certificações alimentam indicadores administrativos.')],
        'next': 'A administração acompanha os indicadores na Tela 10 e as solicitações de aprovação na Tela 11. A educação também pode ser acessada diretamente pelo menu.',
        'image': ROOT / 'Tela 09 – Aguid@Educação.png',
        'source': 'Tela 09 – Aguid@Educação.png',
    },
    10: {
        'title': 'Dashboard Administrativo',
        'process': 6,
        'description': 'Painel da administração com visão consolidada dos profissionais, clientes, serviços, receitas, alertas e indicadores de desempenho da plataforma.',
        'components': ['Menu administrativo.', 'Indicadores de profissionais e clientes.', 'Serviços realizados e em andamento.', 'Receita e faturamento.', 'Gráficos de desempenho e evolução financeira.', 'Distribuição por status.', 'Feed de atividades em tempo real.', 'Alertas, notificações e exportação de relatórios.'],
        'reqs': [('RF16', 'Dashboard Gerencial', 'Principal: consolida indicadores estratégicos e operacionais.'), ('RF18', 'Monitoramento em Tempo Real', 'Mostra eventos e serviços em andamento.'), ('RF19', 'Configurações do Negócio', 'Acessa parâmetros administrativos.'), ('RF20', 'Repasses Financeiros', 'Parcial: acompanha receitas e repasses.'), ('RF21', 'Check-list de Qualidade', 'Parcial: usa avaliações e satisfação como indicadores.')],
        'next': 'O administrador pode abrir a Tela 11 para analisar cadastros e a Tela 13 para suporte. Este painel não é uma etapa obrigatória da jornada do cliente.',
        'image': ROOT / 'Nova pasta' / 'Tela 10.png',
        'source': 'Nova pasta/Tela 10.png',
    },
    11: {
        'title': 'Aprovação e Moderação de Prestadores',
        'process': 6,
        'description': 'Área administrativa para analisar cadastros, verificar documentos e decidir pela aprovação, rejeição ou solicitação de correções aos profissionais.',
        'components': ['Lista de solicitações.', 'Filtros por status.', 'Perfil detalhado do candidato.', 'Documentos enviados e verificação de segurança.', 'Histórico e avaliações.', 'Observações e motivo da decisão.', 'Ações de aprovar, rejeitar ou solicitar informações.', 'Indicadores de solicitações processadas.'],
        'reqs': [('RF17', 'Curadoria Administrativa e Moderação', 'Principal: decide a liberação dos profissionais.'), ('RF02', 'Verificação de Segurança', 'Parcial: analisa documentos enviados.'), ('RF03', 'Status de Adesão', 'Parcial: altera o estado do cadastro.'), ('RF25', 'Conformidade com a LGPD', 'Parcial: trata documentos e dados pessoais.'), ('RF16', 'Dashboard Gerencial', 'Parcial: alimenta indicadores de aprovação.')],
        'next': 'A decisão aprovada atualiza a Tela 03 do profissional. Pendências devem retornar à Tela 02 para correção.',
        'image': ROOT / 'Nova pasta' / 'Tela 11.png',
        'source': 'Nova pasta/Tela 11.png',
    },
    12: {
        'title': 'Login, Segurança e Privacidade',
        'process': 7,
        'description': 'Tela transversal de autenticação e proteção da conta. Concentra credenciais, autenticação em dois fatores, privacidade, dispositivos conectados, histórico de acesso e controles LGPD.',
        'components': ['Configuração de senha e autenticação.', 'Autenticação em dois fatores.', 'E-mail e telefone de recuperação.', 'Privacidade e compartilhamento de dados.', 'Download dos dados pessoais.', 'Dispositivos conectados e histórico de acessos.', 'Atividades suspeitas e suporte de segurança.'],
        'reqs': [('RF22', 'Autenticação Centralizada', 'Principal: login e gerenciamento de credenciais.'), ('RF25', 'Conformidade com a LGPD', 'Controla privacidade e tratamento de dados.'), ('RF24', 'Geolocalização Integrada', 'Parcial: controla o uso da localização.'), ('RF23', 'Chat Interno em Tempo Real', 'Parcial: protege o acesso às conversas.')],
        'next': 'A autenticação é pré-condição para todas as áreas protegidas. A partir do menu, o usuário acessa perfil, contratação, execução, financeiro, educação e suporte.',
        'image': ROOT / 'Nova pasta' / 'Tela 12.png',
        'source': 'Nova pasta/Tela 12.png',
    },
    13: {
        'title': 'Chat Interno e Suporte',
        'process': 7,
        'description': 'Canal de comunicação entre cliente, profissional e equipe de suporte. Pode ser aberto a partir do acompanhamento do serviço ou pelo menu da plataforma.',
        'components': ['Lista de conversas recentes.', 'Pesquisa de mensagens.', 'Área principal do chat.', 'Campo de envio.', 'Dados do contato e do serviço relacionado.', 'Histórico e atalhos.', 'Acesso ao suporte e registro de atendimento.'],
        'reqs': [('RF23', 'Chat Interno em Tempo Real', 'Principal: troca de mensagens com segurança.'), ('RF11', 'Acompanhamento de Status', 'Parcial: compartilha informações do serviço.'), ('RF13', 'Avaliação 360°', 'Parcial: registra a experiência da comunicação.'), ('RF22', 'Autenticação Centralizada', 'Parcial: restringe o acesso às conversas.'), ('RF25', 'Conformidade com a LGPD', 'Protege o conteúdo e os dados das conversas.')],
        'next': 'Pode ser acionado da Tela 06 durante um atendimento e permanece disponível para ocorrências, dúvidas e suporte.',
        'image': ROOT / 'Nova pasta' / 'Tela 13.png',
        'source': 'Nova pasta/Tela 13.png',
    },
    14: {
        'title': 'Agendamento e Contratação Inteligente',
        'process': 2,
        'description': 'Tela de início da contratação para o cliente. Reúne conta e endereço, seleção do serviço, orçamento instantâneo, data, horário, profissional, pagamento, cupons e planos recorrentes. A contratação aprovada gera a oportunidade que será exibida ao profissional na Tela 04.',
        'components': ['Etapas do agendamento.', 'Conta do cliente, endereço de atendimento e forma de pagamento.', 'Seleção do serviço, tipo de limpeza e adicionais.', 'Calculadora de orçamento conforme cômodos, área e adicionais.', 'Calendário e horários disponíveis.', 'Profissionais recomendados por localização, avaliação e disponibilidade.', 'Resumo do agendamento.', 'Planos, assinaturas e serviços recorrentes.', 'Botão de confirmação da contratação.'],
        'reqs': [('RF08', 'Gestão de Conta e Localidades', 'Permite escolher o endereço e a forma de pagamento do cliente.'), ('RF09', 'Agendamento Inteligente', 'Define tipo de serviço, data, horário e detalhes.'), ('RF10', 'Seleção de Profissionais', 'Recomenda profissionais adequados.'), ('RF12', 'Pagamento Seguro Digital', 'Conclui o pagamento da contratação.'), ('RF14', 'Orçamento Instantâneo', 'Calcula o valor conforme escopo, área, cômodos e adicionais.'), ('RF15', 'Sistema de Assinatura', 'Oferece recorrência e benefícios.'), ('RF24', 'Geolocalização Integrada', 'Considera a localização de cliente e prestador.'), ('RF13', 'Avaliação 360°', 'Usa avaliações como apoio à decisão.')],
        'next': 'Após a confirmação, o pedido aparece na Central de Oportunidades da Tela 04. O fluxo segue para a Tela 05 quando o profissional aceitar o serviço.',
        'image': ROOT / 'Nova pasta' / 'Tela 14.png',
        'source': 'Nova pasta/Tela 14.png',
    },
}


processes = [
    (1, 'Cadastro e Validação de Identidade', 'Permitir o ingresso seguro dos profissionais, reunindo dados, competências, documentos e acompanhamento da aprovação antes da liberação para receber serviços.', ['RF01', 'RF02', 'RF03', 'RF17', 'RF22', 'RF24', 'RF25'], [1, 2, 3], 'Ao final, o profissional aprovado pode utilizar as áreas protegidas e receber oportunidades. Pendências retornam para correção documental.'),
    (2, 'Solicitação, Contratação e Oportunidades', 'Conectar a necessidade do cliente à disponibilidade de um profissional. O cliente informa endereço, escopo, orçamento e agenda; o profissional visualiza a oportunidade compatível para aceitar ou recusar.', ['RF04', 'RF08', 'RF09', 'RF10', 'RF12', 'RF14', 'RF15', 'RF22', 'RF24'], [14, 4], 'A contratação fica confirmada com endereço, data, horário, profissional e pagamento definidos. A oportunidade aceita fica pronta para execução.'),
    (3, 'Execução e Acompanhamento do Serviço', 'Registrar a execução do serviço, validar presença, acompanhar tarefas e manter o cliente informado durante o atendimento.', ['RF05', 'RF11', 'RF18', 'RF21', 'RF23', 'RF24'], [5, 6], 'O serviço passa por check-in, execução e check-out. O cliente acompanha as etapas e pode acionar o suporte.'),
    (4, 'Pós-serviço, Avaliação e Financeiro', 'Encerrar o ciclo operacional, registrar avaliações e disponibilizar os valores do serviço para consulta e saque.', ['RF06', 'RF12', 'RF13', 'RF20'], [7, 8], 'As avaliações são registradas e os repasses ficam disponíveis conforme as regras financeiras da plataforma.'),
    (5, 'Capacitação Profissional', 'Oferecer cursos, trilhas e certificados para melhorar as competências dos prestadores e a qualidade dos serviços.', ['RF07', 'RF13', 'RF16', 'RF21'], [9], 'O profissional acompanha seu desenvolvimento e a administração utiliza os resultados como indicador de qualificação.'),
    (6, 'Administração e Moderação da Plataforma', 'Dar à equipe administrativa visão dos indicadores e ferramentas para aprovar profissionais, acompanhar operações e ajustar parâmetros do negócio.', ['RF02', 'RF03', 'RF16', 'RF17', 'RF18', 'RF19', 'RF20', 'RF21', 'RF25'], [10, 11], 'A administração monitora o sistema e controla a entrada de profissionais, mantendo os indicadores atualizados.'),
    (7, 'Segurança, Privacidade e Suporte', 'Proteger as contas e os dados dos usuários e oferecer comunicação segura para dúvidas, ocorrências e acompanhamento dos serviços.', ['RF22', 'RF23', 'RF24', 'RF25'], [12, 13], 'Todos os módulos protegidos exigem autenticação. O chat fica disponível a partir do atendimento e do menu de suporte.'),
]


def add_process(doc, process):
    number, title, objective, req_ids, screen_ids, result = process
    add_heading(doc, f'Processo {number} – {title}', 1)
    add_heading(doc, 'Objetivo do processo', 2)
    add_para(doc, objective)
    add_heading(doc, 'Requisitos funcionais contemplados', 2)
    add_bullets(doc, req_ids)
    add_heading(doc, 'Telas do processo', 2)
    rows = []
    for sid in screen_ids:
        s = screens[sid]
        actor = 'Cliente' if sid == 14 else 'Profissional' if sid in [1, 2, 3, 4, 5, 8, 9] else 'Cliente e profissional' if sid in [6, 7, 13] else 'Administrador' if sid in [10, 11] else 'Todos os usuários'
        rows.append((f'Tela {sid:02d}', s['title'], actor))
    add_simple_table(doc, ['Tela', 'Função', 'Usuário principal'], rows, widths=[0.8, 4.0, 1.7])
    add_heading(doc, 'Resultado esperado', 2)
    add_para(doc, result)
    for sid in screen_ids:
        add_screen(doc, sid)


def add_screen(doc, sid):
    s = screens[sid]
    add_heading(doc, f'Tela {sid:02d} – {s["title"]}', 2)
    add_heading(doc, 'Descrição da tela', 3)
    add_para(doc, s['description'])
    add_heading(doc, 'Principais componentes', 3)
    add_bullets(doc, s['components'])
    add_heading(doc, 'Requisitos funcionais contemplados', 3)
    add_rf_table(doc, s['reqs'])
    add_heading(doc, 'Continuidade do fluxo', 3)
    add_para(doc, s['next'])
    add_picture(doc, s['image'], f'Figura {sid}. {s["title"]}. Fonte visual: {s["source"]}.')
    add_page_break(doc)


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = Document()
    configure_document(doc)
    props = doc.core_properties
    props.title = 'Aguid@Help – Estudo Revisado de Processos, Telas e Requisitos'
    props.subject = 'Documentação do protótipo e coerência de navegação'
    props.author = 'Michael Rivero Jauregui e Maria Aguida da Silva Santana'
    props.comments = 'Documento consolidado a partir dos arquivos da pasta 04-Telas.'

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(45)
    r = p.add_run('AGUID@HELP')
    r.bold = True
    r.font.name = 'Arial'
    r.font.size = Pt(28)
    r.font.color.rgb = RGBColor(23, 54, 93)
    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p2.add_run('Estudo revisado de processos, telas e requisitos')
    r.bold = True
    r.font.name = 'Arial'
    r.font.size = Pt(20)
    p3 = doc.add_paragraph()
    p3.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p3.add_run('Documento consolidado para orientar a evolução do produto')
    r.font.name = 'Arial'
    r.font.size = Pt(12)
    r.font.italic = True
    doc.add_paragraph()
    add_simple_table(doc, ['Integrante', 'RA'], [('Michael Rivero Jauregui', '2024200503'), ('Maria Aguida da Silva Santana', '202501053')], widths=[4.7, 1.8])
    p4 = doc.add_paragraph()
    p4.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p4.add_run('09 de outubro de 2026')
    r.font.name = 'Arial'
    r.font.size = Pt(11)
    add_page_break(doc)

    add_heading(doc, '1. Finalidade do documento', 1)
    add_para(doc, 'Este documento consolida e corrige a documentação encontrada na pasta 04-Telas. A organização segue o padrão usado no estudo anterior: cada processo apresenta objetivo, requisitos funcionais, telas e resultado esperado; cada tela contém descrição, componentes, requisitos, continuidade do fluxo e uma imagem correspondente.')
    add_para(doc, 'A referência principal para a numeração e os nomes das telas é o documento Word mais completo. As imagens foram associadas pelo conteúdo visual e pelo título exibido na interface, porque alguns nomes de arquivo usam outra numeração ou representam estados diferentes da mesma etapa.')
    add_heading(doc, '2. Visão geral da navegação corrigida', 1)
    add_para(doc, 'A aplicação possui três jornadas que se relacionam. A jornada do cliente começa na contratação; a jornada do profissional começa no cadastro e passa pela oportunidade aceita; a jornada administrativa acompanha e valida as duas. Login, privacidade e suporte são serviços transversais e podem ser acessados pelo menu quando o usuário estiver autenticado.')
    add_simple_table(doc, ['Jornada', 'Sequência principal', 'Resultado'], [
        ('Cliente', 'Tela 12 → Tela 14 → Tela 06 → Tela 07 → Tela 13', 'Contrata, acompanha, avalia e pode solicitar suporte.'),
        ('Profissional', 'Tela 12 → Tela 01 → Tela 02 → Tela 03 → Tela 04 → Tela 05 → Tela 06 → Tela 07 → Tela 08 → Tela 09', 'É validado, aceita serviços, executa, recebe e se capacita.'),
        ('Administrador', 'Tela 12 → Tela 10 → Tela 11; acesso à Tela 13', 'Monitora indicadores, modera cadastros e atende ocorrências.'),
    ], widths=[1.2, 3.7, 1.6])
    add_para(doc, 'A Tela 14 aparece numericamente depois das telas administrativas nos arquivos, mas pertence ao início da jornada do cliente. Por isso, no fluxo lógico ela vem antes da Tela 04: a contratação do cliente gera a oportunidade que o profissional visualizará.')
    add_picture(doc, ROOT / 'Prototipo.png', 'Figura 0. Protótipo inicial de seleção de perfil, login e cadastro. Mantido como referência histórica, não como tela final.')
    add_picture(doc, ROOT / 'Copilot.png', 'Figura 0.1. Esboço conceitual da página pública. Deve ser tratado como referência visual anterior, pois usa a linguagem “voluntário” e não representa integralmente o marketplace profissional atual.')

    add_heading(doc, '3. Correções de consistência aplicadas', 1)
    add_simple_table(doc, ['Inconsistência encontrada', 'Decisão adotada no documento', 'Impacto na implementação'], [
        ('O PDF e o Word usam numerações diferentes para as mesmas telas.', 'Foi adotada a estrutura detalhada do Word atual e a associação visual foi feita pelo conteúdo.', 'Evita que uma tela de avaliação seja confundida com uma tela financeira.'),
        ('O Processo 2 chamava a Tela 05 de agendamento, mas a imagem e a descrição indicam execução.', 'Agendamento ficou na Tela 14; a Tela 05 ficou como Serviço em Andamento.', 'O fluxo passa a contratar antes de executar.'),
        ('O chat aparecia como etapa linear da execução em uma versão e como Processo 7 em outra.', 'O chat é tratado como suporte transversal, acionado pela Tela 06 ou pelo menu.', 'O usuário não precisa concluir uma etapa para abrir atendimento.'),
        ('Existem duas imagens com o número 14: execução e conclusão.', 'Foram tratadas como estados/variantes das Telas 05 e 06, não como duas telas novas.', 'Elimina duplicidade e preserva os materiais visuais.'),
        ('As imagens 07 e 08 possuem nomes trocados em relação ao fluxo descrito.', 'A avaliação foi vinculada ao conteúdo visual da imagem de avaliação; o financeiro, à imagem do painel financeiro.', 'A imagem passa a corresponder ao texto da seção.'),
        ('As imagens nomeadas 10 a 14 não correspondem ao módulo administrativo descrito no Word.', 'As telas 10 a 14 da pasta Nova pasta foram usadas para dashboard, moderação, segurança, chat e contratação.', 'O conjunto principal fica alinhado ao documento atual.'),
        ('A página conceitual usa “voluntários” e o protótipo atual usa profissionais remunerados.', 'Os dois arquivos foram preservados como referências anteriores e sinalizados para revisão de linguagem.', 'Antes da implementação, os rótulos do produto devem seguir “cliente”, “profissional” e “administrador”.'),
    ], widths=[2.2, 2.8, 1.6])

    add_heading(doc, '4. Processos e telas', 1)
    add_para(doc, 'As seções seguintes apresentam a documentação revisada dos sete processos. A numeração das telas foi preservada para facilitar a comparação com os arquivos existentes; a ordem de navegação é indicada no texto de continuidade de cada tela.')
    for process in processes:
        add_process(doc, process)

    add_heading(doc, '5. Matriz consolidada de requisitos funcionais', 1)
    add_para(doc, 'A matriz abaixo usa como referência a versão V-01.03 da lista de requisitos, que consolida RF01 a RF25. Essa versão deve ser tratada como fonte normativa para nomes e significados; versões antigas com até 56 itens ficam como histórico e não devem redefinir os mesmos identificadores.')
    rf_rows = [
        ('RF01', 'Gestão de Perfil e Competências', 'Tela 01'), ('RF02', 'Verificação de Segurança', 'Telas 02 e 11'), ('RF03', 'Status de Adesão', 'Tela 03 e Tela 11'), ('RF04', 'Central de Oportunidades', 'Tela 04'), ('RF05', 'Registro de Execução', 'Tela 05'), ('RF06', 'Painel Financeiro e Saques', 'Tela 08'), ('RF07', 'Aguid@Educação', 'Tela 09'), ('RF08', 'Gestão de Conta e Localidades', 'Tela 14'), ('RF09', 'Agendamento Inteligente', 'Tela 14'), ('RF10', 'Seleção de Profissionais', 'Tela 14'), ('RF11', 'Acompanhamento de Status', 'Telas 04, 05, 06 e 13'), ('RF12', 'Pagamento Seguro Digital', 'Telas 08 e 14'), ('RF13', 'Avaliação 360°', 'Tela 07 e Tela 14'), ('RF14', 'Orçamento Instantâneo', 'Tela 14'), ('RF15', 'Sistema de Assinatura', 'Tela 14'), ('RF16', 'Painel de Controle Gerencial', 'Tela 10 e Tela 09'), ('RF17', 'Curadoria e Moderação', 'Tela 11'), ('RF18', 'Monitoramento em Tempo Real', 'Telas 05, 06 e 10'), ('RF19', 'Configuração de Negócio', 'Tela 10'), ('RF20', 'Gestão de Repasses', 'Telas 08 e 10'), ('RF21', 'Check-list de Qualidade', 'Telas 05, 07 e 09'), ('RF22', 'Autenticação e Recuperação', 'Tela 12 e áreas protegidas'), ('RF23', 'Chat de Comunicação Interno', 'Tela 13 e atalho na Tela 06'), ('RF24', 'Geolocalização Integrada', 'Telas 01, 04, 05, 06 e 14'), ('RF25', 'Conformidade com a LGPD', 'Telas 02, 11, 12 e 13'),
    ]
    add_simple_table(doc, ['ID', 'Requisito', 'Tela/processo principal'], rf_rows, widths=[0.65, 3.7, 2.2])

    add_heading(doc, '6. Inventário visual e tratamento das variantes', 1)
    add_para(doc, 'Foram encontrados dois conjuntos numerados de telas, além de dois esboços conceituais. O conjunto “Nova pasta” contém uma sequência de 14 imagens que coincide com os módulos administrativos, de segurança, chat e contratação do Word atual. O conjunto com nomes descritivos contém versões mais detalhadas do perfil, validação, oportunidades, execução, avaliação, financeiro e educação. As variantes foram associadas pelo conteúdo, e não apenas pelo número do arquivo.')
    add_simple_table(doc, ['Conjunto', 'Uso no documento revisado', 'Observação'], [
        ('Nova pasta/Tela 01.png a Tela 14.png', 'Fonte principal das Telas 10, 11, 12, 13 e 14; referência alternativa para as demais.', 'Sequência visual coerente com o Word atual.'),
        ('Tela 01 – Gestão ... até Tela 09 – Aguid@Educação', 'Fonte principal das Telas 01 a 06, 07, 08 e 09.', 'Versões detalhadas com títulos e painéis completos.'),
        ('Tela 10 – Mensagens e Atendimento', 'Variante da Tela 13 – Chat Interno e Suporte.', 'Não é uma nova tela; é uma versão detalhada do atendimento.'),
        ('Tela 11 – Financeiro', 'Variante da Tela 08 – Painel Financeiro e Saques.', 'O número do arquivo não deve ser usado para definir o processo.'),
        ('Tela 12 – Avaliações e Feedbacks', 'Variante da Tela 07 – Avaliação do Serviço.', 'Mantém a mesma finalidade de avaliação.'),
        ('Tela 13 – Relatórios e Desempenho', 'Subvisão do Dashboard Administrativo da Tela 10.', 'Pode virar módulo próprio em versão futura.'),
        ('Tela 14 – Conclusão do Serviço', 'Estado final da execução e do acompanhamento das Telas 05 e 06.', 'Não deve ser contada como nova tela independente.'),
        ('Tela 14 – Execução e Acompanhamento do Serviço', 'Variante detalhada da Tela 05 – Serviço em Andamento.', 'O nome duplicado foi corrigido na organização.'),
        ('Copilot.png e Prototipo.png', 'Referências históricas de identidade e entrada.', 'Precisam de revisão de linguagem antes de serem usadas no produto final.'),
    ], widths=[2.3, 2.8, 1.5])

    add_heading(doc, '7. Pendências para levar à prática', 1)
    add_bullets(doc, [
        'Manter a definição do RF14 como Orçamento Instantâneo em todos os arquivos e telas.',
        'Manter a definição do RF08 como Gestão de Conta e Localidades; não reutilizar RF08 para Catálogo de Serviços.',
        'Escolher oficialmente a nomenclatura dos perfis: cliente, profissional e administrador.',
        'Confirmar se a contratação inicia no cliente e gera uma oportunidade para o profissional; essa é a lógica adotada neste documento.',
        'Definir os estados oficiais do serviço: solicitado, agendado, aceito, em deslocamento, check-in, em execução, check-out, concluído, avaliado e pago.',
        'Definir as permissões de cada perfil para evitar que telas administrativas apareçam na jornada do cliente ou do profissional.',
        'Revisar os nomes dos arquivos de imagem para eliminar os números duplicados e os nomes que não correspondem ao conteúdo.',
        'Confirmar quais telas serão implementadas na primeira versão e quais variantes ficarão para uma versão posterior.',
        'Implementar o retorno de pendências: Tela 03 deve levar o profissional à Tela 02 quando a documentação precisar de correção.',
    ])
    add_heading(doc, '8. Fontes analisadas', 1)
    add_bullets(doc, [
        'Como apresentar a banca.docx e Como apresentar a banca.pdf.',
        'Resumo das telas.docx e Resumo das telas.pdf.',
        'Imagens nomeadas das telas 01 a 14 e suas variantes na pasta principal.',
        'Imagens Tela 01.png a Tela 14.png da subpasta Nova pasta.',
        'Copilot.png e Prototipo.png como referências conceituais anteriores.',
    ])
    add_para(doc, 'Documento gerado sem alterar os arquivos originais da pasta 04-Telas.')
    doc.save(str(OUT))
    print(OUT)


if __name__ == '__main__':
    main()
