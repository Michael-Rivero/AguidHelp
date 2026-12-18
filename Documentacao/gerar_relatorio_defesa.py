"""Gera o PDF acadêmico a partir do relatório Markdown do Aguid@Help."""

from pathlib import Path
import html
import hashlib
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate, Frame, KeepTogether, PageBreak, PageTemplate,
    Paragraph, Spacer,
)
from reportlab.platypus.tableofcontents import TableOfContents


HERE = Path(__file__).resolve().parent
SOURCE = HERE / "RELATORIO_DEFESA_AGUIDHELP_2026.md"
OUTPUT = HERE / "RELATORIO_DEFESA_AGUIDHELP_2026.pdf"
pdfmetrics.registerFont(TTFont("Arial", "C:/Windows/Fonts/arial.ttf"))
pdfmetrics.registerFont(TTFont("Arial-Bold", "C:/Windows/Fonts/arialbd.ttf"))
pdfmetrics.registerFontFamily("Arial", normal="Arial", bold="Arial-Bold")


def style(name, size=10.5, bold=False, align=TA_LEFT, before=0, after=8, leading=None):
    return ParagraphStyle(
        name, fontName="Arial-Bold" if bold else "Arial", fontSize=size,
        leading=leading or size * 1.38, alignment=align,
        spaceBefore=before, spaceAfter=after, textColor=colors.black,
    )


STYLES = {
    "body": style("body", align=TA_JUSTIFY, after=9),
    "h1": style("h1", 12, True, before=15, after=10),
    "h2": style("h2", 11, True, before=12, after=7),
    "small": style("small", 9, align=TA_JUSTIFY),
    "reference": style("reference", 10, align=TA_LEFT, after=12),
    "center": style("center", 11, align=TA_CENTER),
    "toc1": style("toc1", 10, after=5),
    "toc2": style("toc2", 9, after=3),
}


def inline(value):
    value = html.escape(value)
    value = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", value)
    value = re.sub(r"`(.+?)`", r"<font name='Arial'>\1</font>", value)
    return value


class Report(BaseDocTemplate):
    def __init__(self, filename):
        super().__init__(str(filename), pagesize=A4, leftMargin=3.1 * cm,
                         rightMargin=2.4 * cm, topMargin=2.7 * cm,
                         bottomMargin=2.3 * cm)
        frame = Frame(self.leftMargin, self.bottomMargin, self.width, self.height,
                      leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        self.addPageTemplates(PageTemplate(id="report", frames=frame, onPage=self.footer))

    def footer(self, canvas, doc):
        if doc.page > 1:
            canvas.setFont("Arial", 9)
            canvas.drawRightString(A4[0] - 2.4 * cm, 1.4 * cm, str(doc.page))

    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph) and hasattr(flowable, "outline_level"):
            key = flowable.heading_key
            self.canv.bookmarkPage(key)
            self.notify("TOCEntry", (flowable.outline_level, flowable.getPlainText(), self.page, key))


def heading(text, level=1, toc=True):
    item = Paragraph(inline(text), STYLES["h1" if level == 1 else "h2"])
    if toc:
        item.outline_level = level - 1
        item.heading_key = "sec-" + hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]
    return item


lines = SOURCE.read_text(encoding="utf-8").splitlines()
story = []

# Capa no mesmo esquema centralizado e sem decoração do trabalho de referência.
story.extend([
    Paragraph("[NOME OFICIAL DA INSTITUIÇÃO]", style("inst", 12, True, TA_CENTER)),
    Spacer(1, 11),
    Paragraph("CURSO DE ANÁLISE E DESENVOLVIMENTO DE SISTEMAS", STYLES["center"]),
    Spacer(1, 8),
    Paragraph("PROJETO INTEGRADOR", STYLES["center"]),
    Spacer(1, 49),
    Paragraph("AGUID@HELP", style("title", 16, True, TA_CENTER)),
    Paragraph("Marketplace de serviços de limpeza profissional", STYLES["center"]),
    Spacer(1, 45),
    Paragraph("Michael Rivero Jauregui — RA 2024200503", STYLES["center"]),
    Paragraph("Maria Aguida da Silva Santana — RA 202501053", STYLES["center"]),
    Spacer(1, 150),
    Paragraph("Professor responsável: [NOME COMPLETO]", style("teacher", 10, align=TA_CENTER)),
    Spacer(1, 24),
    Paragraph("[CIDADE] — 2026", style("city", 10, align=TA_CENTER)),
    PageBreak(),
])

content = "\n".join(lines)
start = content.index("## Agradecimentos")
end = content.index("## Resumo")
ack = content[start:end].splitlines()
story.append(Spacer(1, 78))
story.append(Paragraph("AGRADECIMENTOS", style("ack", 12, True, TA_CENTER, after=30)))
for line in ack[1:]:
    if line.strip():
        story.append(Paragraph(inline(line.strip()), STYLES["body"]))
story.append(PageBreak())

story.append(Paragraph("SUMÁRIO", style("sum", 12, True, TA_CENTER, after=26)))
toc = TableOfContents()
toc.levelStyles = [STYLES["toc1"], STYLES["toc2"]]
story.append(toc)
story.append(PageBreak())

body = content[end:].splitlines()
paragraph = []
in_references = False


def flush():
    if paragraph:
        joined = " ".join(paragraph).strip()
        if joined:
            story.append(Paragraph(inline(joined), STYLES["reference" if in_references else "body"]))
        paragraph.clear()


for raw in body:
    line = raw.strip()
    if not line:
        flush()
        continue
    if line.startswith("## "):
        flush()
        title = line[3:]
        if title in ("Abstract", "1 Introdução"):
            story.append(PageBreak())
        in_references = title == "12 Referências"
        if title in ("Resumo", "Abstract"):
            story.append(heading(title.upper(), toc=False))
        else:
            story.append(heading(title.upper(), 1))
    elif line.startswith("### "):
        flush()
        story.append(heading(line[4:], 2))
    elif line.startswith("> "):
        flush()
        story.append(Paragraph(inline(line[2:]), STYLES["small"]))
    elif line.startswith("- "):
        flush()
        story.append(Paragraph("•  " + inline(line[2:]), STYLES["body"]))
    else:
        paragraph.append(line)
flush()

Report(OUTPUT).multiBuild(story)
print(OUTPUT)
