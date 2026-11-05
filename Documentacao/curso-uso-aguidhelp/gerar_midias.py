from pathlib import Path
import imageio.v2 as imageio
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).parent
IMG = ROOT / "imagens"
VID = ROOT / "videos"
IMG.mkdir(parents=True, exist_ok=True)
VID.mkdir(parents=True, exist_ok=True)
W, H = 1280, 720
FONT = "C:/Windows/Fonts/arial.ttf"
BOLD = "C:/Windows/Fonts/arialbd.ttf"

def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)

def text(d, xy, value, size=24, fill="#0f172a", bold=False, anchor=None):
    d.text(xy, value, font=font(size, bold), fill=fill, anchor=anchor)

def rounded(d, box, radius=16, fill="#ffffff", outline=None, width=1):
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

def screen(title, subtitle, active, kind):
    img = Image.new("RGB", (W, H), "#f8fafc")
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, 286, H), fill="#061426")
    text(d, (36, 36), "aguid@help", 34, "#ffffff", True)
    text(d, (38, 80), "Limpeza profissional, vida leve.", 14, "#cbd5e1")
    menu = ["Meu Perfil", "Oportunidades", "Agendamentos", "Serviços", "Financeiro", "Educação", "Mensagens"]
    for i, label in enumerate(menu):
        y = 148 + i * 55
        if label == active:
            rounded(d, (16, y - 13, 266, y + 31), 10, "#2563eb")
        text(d, (44, y), label, 18, "#ffffff" if label == active else "#cbd5e1", True)
    text(d, (330, 52), title, 36, "#0f172a", True)
    text(d, (332, 96), subtitle, 20, "#475569")
    return img, d

def save_profile():
    img, d = screen("Meu Perfil", "Confira seus dados antes de aceitar oportunidades.", "Meu Perfil", "profile")
    rounded(d, (330, 155, 1200, 640), 22, "#ffffff", "#e2e8f0", 2)
    rounded(d, (365, 195, 600, 580), 18, "#eff6ff")
    d.ellipse((420, 245, 540, 365), fill="#2563eb")
    text(d, (480, 305), "CL", 36, "#ffffff", True, "mm")
    text(d, (480, 410), "Carlos Lima", 27, "#0f172a", True, "mm")
    text(d, (480, 452), "Profissional aprovado", 18, "#16a34a", True, "mm")
    rounded(d, (665, 205, 1145, 280), 12, "#f8fafc", "#e2e8f0")
    text(d, (690, 232), "Perfil completo", 18, "#334155", True)
    rounded(d, (690, 252, 1110, 262), 5, "#e2e8f0")
    rounded(d, (690, 252, 1035, 262), 5, "#2563eb")
    text(d, (1125, 258), "92%", 16, "#2563eb", True, "rm")
    text(d, (665, 330), "Competências", 22, "#0f172a", True)
    for i, label in enumerate(["Residencial", "Comercial", "Pós-obra"]):
        y = 375 + i * 55
        text(d, (665, y), label, 17, "#334155")
        rounded(d, (850, y - 8, 1110, y + 4), 6, "#e2e8f0")
        rounded(d, (850, y - 8, 1000 + i*35, y + 4), 6, "#2563eb")
    img.save(IMG / "01-meu-perfil.png")
    return img

def save_opportunity():
    img, d = screen("Oportunidades", "Veja os detalhes e escolha os serviços adequados.", "Oportunidades", "opportunity")
    rounded(d, (330, 155, 1200, 640), 22, "#ffffff", "#e2e8f0", 2)
    text(d, (365, 195), "Nova oportunidade", 24, "#0f172a", True)
    rounded(d, (365, 240, 1165, 390), 16, "#eff6ff")
    text(d, (395, 275), "Limpeza residencial", 24, "#0f172a", True)
    text(d, (395, 315), "Apartamento · 3 cômodos · São Paulo", 18, "#475569")
    text(d, (900, 270), "R$ 180,00", 25, "#2563eb", True)
    text(d, (900, 315), "15/11 · 09:00", 17, "#334155")
    rounded(d, (395, 430, 745, 500), 12, "#2563eb")
    text(d, (570, 465), "Aceitar oportunidade", 19, "#ffffff", True, "mm")
    rounded(d, (770, 430, 1120, 500), 12, "#ffffff", "#2563eb", 2)
    text(d, (945, 465), "Recusar", 19, "#2563eb", True, "mm")
    text(d, (365, 565), "Confira endereço, categoria, horário e valor antes de confirmar.", 17, "#64748b")
    img.save(IMG / "02-oportunidades.png")
    return img

def save_service():
    img, d = screen("Serviço em andamento", "Registre cada etapa para manter o cliente informado.", "Serviços", "service")
    rounded(d, (330, 155, 1200, 640), 22, "#ffffff", "#e2e8f0", 2)
    text(d, (365, 195), "Checklist de qualidade", 24, "#0f172a", True)
    items = ["Materiais conferidos", "Sala e quartos concluídos", "Cozinha higienizada", "Banheiro revisado", "Inspeção final"]
    for i, item in enumerate(items):
        y = 255 + i * 55
        d.ellipse((375, y, 407, y + 32), fill="#dcfce7" if i < 3 else "#e2e8f0")
        if i < 3: text(d, (391, y + 16), "✓", 20, "#16a34a", True, "mm")
        text(d, (430, y + 16), item, 18, "#334155", False, "lm")
    rounded(d, (830, 260, 1120, 335), 12, "#2563eb")
    text(d, (975, 297), "Registrar check-in", 18, "#ffffff", True, "mm")
    rounded(d, (830, 365, 1120, 440), 12, "#ffffff", "#2563eb", 2)
    text(d, (975, 402), "Finalizar serviço", 18, "#2563eb", True, "mm")
    text(d, (365, 565), "Use o checklist para reduzir esquecimentos e retrabalho.", 17, "#64748b")
    img.save(IMG / "03-servico-checklist.png")
    return img

def save_finance():
    img, d = screen("Financeiro", "Acompanhe valores pendentes, disponíveis e seu extrato.", "Financeiro", "finance")
    rounded(d, (330, 155, 1200, 640), 22, "#ffffff", "#e2e8f0", 2)
    for i, (label, value, color) in enumerate([("Disponível", "R$ 486,50", "#16a34a"), ("Pendente", "R$ 231,20", "#d97706"), ("Serviços", "37", "#2563eb")]):
        x = 365 + i * 260
        rounded(d, (x, 205, x + 225, 300), 14, "#f8fafc", "#e2e8f0")
        text(d, (x + 18, 230), label, 16, "#64748b")
        text(d, (x + 18, 270), value, 25, color, True)
    text(d, (365, 365), "Extrato recente", 22, "#0f172a", True)
    for i, label in enumerate(["Faxina residencial — R$ 382,50", "Limpeza comercial — R$ 544,00", "Saque via PIX — R$ 500,00"]):
        y = 415 + i * 48
        text(d, (380, y), label, 17, "#334155")
        d.line((365, y + 25, 1145, y + 25), fill="#e2e8f0", width=1)
    img.save(IMG / "04-financeiro.png")
    return img

def save_education():
    img, d = screen("Aguid@Educação", "Aprenda a usar o aplicativo e desenvolva suas habilidades.", "Educação", "education")
    rounded(d, (330, 155, 1200, 640), 22, "#ffffff", "#e2e8f0", 2)
    text(d, (365, 198), "Como usar o Aguid@Help", 25, "#0f172a", True)
    steps = [("1", "Acesse seu perfil", "Confira seus dados e competências."), ("2", "Aceite oportunidades", "Leia os detalhes antes de confirmar."), ("3", "Registre o serviço", "Use check-in, checklist e check-out."), ("4", "Acompanhe seu financeiro", "Consulte saldo, extrato e repasses.")]
    for i, (n, title, desc) in enumerate(steps):
        y = 260 + i * 75
        d.ellipse((380, y, 424, y + 44), fill="#dbeafe")
        text(d, (402, y + 22), n, 19, "#2563eb", True, "mm")
        text(d, (455, y + 3), title, 19, "#0f172a", True)
        text(d, (455, y + 32), desc, 15, "#64748b")
    rounded(d, (930, 270, 1120, 340), 12, "#2563eb")
    text(d, (1025, 305), "Iniciar curso", 18, "#ffffff", True, "mm")
    text(d, (365, 565), "Assista aos vídeos e responda ao questionário para concluir.", 17, "#64748b")
    img.save(IMG / "05-educacao-curso-app.png")
    return img

frames = [save_profile(), save_opportunity(), save_service(), save_finance(), save_education()]
writer = imageio.get_writer(str(VID / "curso-uso-aguidhelp.mp4"), fps=24, codec="libx264", quality=8, macro_block_size=1)
for idx, frame in enumerate(frames):
    for _ in range(24 * 3):
        writer.append_data(np.asarray(frame))
writer.close()
print(VID / "curso-uso-aguidhelp.mp4")
