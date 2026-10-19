from pathlib import Path
import sys
import math
import imageio.v2 as imageio
from PIL import Image, ImageDraw, ImageFont

out = Path(sys.argv[1])
out.parent.mkdir(parents=True, exist_ok=True)
W, H = 1280, 720
font_path = 'C:/Windows/Fonts/arial.ttf'
bold_path = 'C:/Windows/Fonts/arialbd.ttf'
def font(size, bold=False):
    return ImageFont.truetype(bold_path if bold else font_path, size)

def text(draw, xy, value, size=28, fill='#0f172a', bold=False, anchor=None):
    draw.text(xy, value, font=font(size, bold), fill=fill, anchor=anchor)

def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

def icon_cleaning(draw, cx, cy, scale=1.0):
    # Simple illustration of spray bottle, cloth and bubbles.
    x, y = cx, cy
    draw.ellipse((x-150*scale, y-110*scale, x+150*scale, y+110*scale), fill='#dbeafe')
    rounded(draw, (x-34*scale, y-34*scale, x+38*scale, y+75*scale), 14*scale, '#2563eb')
    rounded(draw, (x-16*scale, y-70*scale, x+26*scale, y-32*scale), 9*scale, '#1d4ed8')
    draw.rectangle((x+10*scale, y-78*scale, x+76*scale, y-62*scale), fill='#1d4ed8')
    draw.line((x+64*scale, y-70*scale, x+104*scale, y-96*scale), fill='#60a5fa', width=max(2, int(7*scale)))
    draw.arc((x+88*scale, y-116*scale, x+126*scale, y-78*scale), 190, 350, fill='#60a5fa', width=max(2, int(5*scale)))
    rounded(draw, (x-110*scale, y+45*scale, x+115*scale, y+102*scale), 14*scale, '#f8fafc', '#93c5fd', max(2, int(3*scale)))
    draw.line((x-68*scale, y+59*scale, x+70*scale, y+86*scale), fill='#38bdf8', width=max(2, int(6*scale)))

def frame(t):
    img = Image.new('RGB', (W, H), '#f8fafc')
    d = ImageDraw.Draw(img)
    d.rectangle((0, 0, 300, H), fill='#061426')
    # brand
    text(d, (38, 40), 'aguid@help', 34, '#ffffff', True)
    text(d, (40, 84), 'Limpeza profissional, vida leve.', 15, '#cbd5e1')
    for i, label in enumerate(['Meu Perfil', 'Oportunidades', 'Agendamentos', 'Serviços', 'Educação']):
        yy = 180 + i*54
        if label == 'Educação': rounded(d, (18, yy-11, 278, yy+34), 10, '#2563eb')
        text(d, (46, yy), label, 19, '#ffffff' if label == 'Educação' else '#cbd5e1', True)
    text(d, (344, 46), 'Aguid@Educação', 38, '#0f172a', True)
    text(d, (346, 98), 'Aprenda técnicas profissionais e evolua sua carreira.', 22, '#475569')
    rounded(d, (344, 150, 1225, 650), 24, '#ffffff', '#e2e8f0', 2)
    # timeline marker
    progress = min(1, max(0, t / 8.0))
    d.rectangle((344, 150, 344 + int(881*progress), 160), fill='#2563eb')
    if t < 2:
        rounded(d, (395, 218, 1172, 584), 24, '#eff6ff')
        icon_cleaning(d, 786, 340, 1.25)
        text(d, (786, 505), 'Curso 01 • Técnicas avançadas de limpeza', 28, '#0f172a', True, 'mm')
        text(d, (786, 548), 'Vídeo demonstrativo • 04:20', 20, '#2563eb', False, 'mm')
    elif t < 6:
        rounded(d, (392, 205, 800, 596), 20, '#0f172a')
        icon_cleaning(d, 596, 350, .85)
        d.ellipse((560, 314, 632, 386), fill='#ffffff')
        d.polygon([(590, 335), (590, 365), (616, 350)], fill='#2563eb')
        text(d, (846, 240), 'O que você vai aprender', 29, '#0f172a', True)
        steps = ['Leia o rótulo e respeite a diluição', 'Use luvas e calçado fechado', 'Limpe de cima para baixo']
        for i, step in enumerate(steps):
            yy = 310 + i*74
            d.ellipse((850, yy, 886, yy+36), fill='#dbeafe')
            text(d, (868, yy+18), '✓', 22, '#2563eb', True, 'mm')
            text(d, (910, yy+4), step, 18, '#334155')
        text(d, (846, 530), 'Assista ao vídeo e responda ao questionário.', 18, '#64748b')
    else:
        rounded(d, (430, 224, 1140, 560), 22, '#f0fdf4')
        d.ellipse((554, 285, 716, 447), fill='#dcfce7')
        text(d, (635, 365), '✓', 90, '#16a34a', True, 'mm')
        text(d, (800, 302), 'Módulo concluído', 32, '#166534', True)
        text(d, (800, 358), 'Você avançou 65% nesta trilha.', 22, '#166534')
        rounded(d, (800, 430, 1070, 464), 17, '#bbf7d0')
        rounded(d, (800, 430, 975, 464), 17, '#16a34a')
        text(d, (800, 505), 'Próximo passo: questionário rápido', 20, '#166534', True)
    return img

writer = imageio.get_writer(str(out), fps=24, codec='libx264', quality=8, macro_block_size=1)
for n in range(8 * 24):
    writer.append_data(__import__('numpy').asarray(frame(n / 24)))
writer.close()
print(out)
