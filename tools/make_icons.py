#!/usr/bin/env python3
"""Generates launcher icons + store graphics from the pixel art. Usage: python3 -I tools/make_icons.py"""
import os, math
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'web', 'assets')
RES = os.path.join(ROOT, 'android', 'app', 'src', 'main', 'res')
STORE = os.path.join(ROOT, 'store')
os.makedirs(STORE, exist_ok=True)

G0 = 36
G = 54  # art grid for the 108dp adaptive canvas (x8 = 432px)
def lerp(a, b, t): return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))

def background():
    G = G0
    im = Image.new('RGBA', (G, G))
    px = im.load()
    top, bot = (14, 12, 43), (74, 44, 110)
    for y in range(G):
        t = min(1, y / 26)
        t = round(t * 6) / 6  # banding = pixel look
        for x in range(G): px[x, y] = lerp(top, bot, t) + (255,)
    d = ImageDraw.Draw(im)
    # moon
    for y in range(G):
        for x in range(G):
            if (x - 26) ** 2 + (y - 9) ** 2 <= 20: px[x, y] = (246, 236, 190, 255)
    for (x, y) in [(25, 8), (27, 10), (26, 11)]: px[x, y] = (214, 204, 160, 255)
    # bamboo
    for bx, h in [(4, 22), (8, 26), (30, 24), (33, 20)]:
        for y in range(G - h, G):
            px[bx, y] = (22, 40, 56, 255); px[bx + 1, y] = (30, 58, 70, 255)
            if (y - (G - h)) % 6 == 0: px[bx, y] = (12, 22, 34, 255); px[bx + 1, y] = (12, 22, 34, 255)
    # grass + dirt
    gy = 28
    for y in range(gy, G):
        for x in range(G):
            if y == gy: c = (122, 190, 60, 255)
            elif y == gy + 1: c = (84, 150, 44, 255) if (x % 3) else (60, 118, 40, 255)
            else: c = (126, 78, 62, 255) if (x + y) % 4 else (108, 64, 52, 255)
            px[x, y] = c
    # stars
    for (x, y) in [(3, 3), (12, 5), (18, 2), (9, 11), (21, 14)]: px[x, y] = (255, 255, 255, 255)
    return im.resize((54, 54), Image.NEAREST)

def frog():
    sheet = Image.open(os.path.join(A, 'hero_idle.png')).convert('RGBA')
    f = sheet.crop((0, 0, 32, 32))
    bb = f.getbbox()
    f = f.crop(bb)
    fg = Image.new('RGBA', (G, G), (0, 0, 0, 0))
    # feet on grass line (y=28)
    fg.alpha_composite(f, ((G - f.width) // 2, 42 - f.height))
    return fg

def up(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)

bg, fg = background(), frog()
BG, FG = up(bg, 8), up(fg, 8)
os.makedirs(os.path.join(RES, 'mipmap-nodpi'), exist_ok=True)
BG.save(os.path.join(RES, 'mipmap-nodpi', 'ic_launcher_background.png'))
FG.save(os.path.join(RES, 'mipmap-nodpi', 'ic_launcher_foreground.png'))

full = BG.copy(); full.alpha_composite(FG)   # 432x432 composite

def rounded(im, r):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, im.width - 1, im.height - 1), r, fill=255)
    o = im.copy(); o.putalpha(m); return o
def circle(im):
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).ellipse((0, 0, im.width - 1, im.height - 1), fill=255)
    o = im.copy(); o.putalpha(m); return o

# legacy icons: crop the safe-ish centre (adaptive canvas has 18dp padding on each side of 108)
core = full.crop((36, 36, 396, 396))  # 360px = 72dp
for dens, size in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    d = os.path.join(RES, 'mipmap-' + dens); os.makedirs(d, exist_ok=True)
    s = core.resize((size, size), Image.NEAREST)
    rounded(s, size // 5).save(os.path.join(d, 'ic_launcher.png'))
    circle(s).save(os.path.join(d, 'ic_launcher_round.png'))

# Play Store icon 512x512 (square, no transparency, store applies its own mask)
store = core.resize((512, 512), Image.NEAREST).convert('RGB')
store.save(os.path.join(STORE, 'icon-512.png'))
print('icons ok')
