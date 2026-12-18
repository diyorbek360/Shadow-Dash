"""Build web/assets from the CC0 packs (Pixel Adventure 1 by Pixel Frog).
Usage: python3 -I prep_assets.py <pa1_root>/Free <out_dir>
Makes recoloured variants (snow / fire worlds, tinted bosses) offline, because the Android
WebView cannot read pixels back from file:// images at run time."""
import sys, os, shutil
import numpy as np
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)


def P(*a):
    return os.path.join(SRC, *a)


def O(name):
    return os.path.join(OUT, name)


def open_rgba(p):
    return Image.open(p).convert('RGBA')


def copy(src, name):
    shutil.copyfile(src, O(name))


def hsv_arr(im):
    rgb = im.convert('RGB').convert('HSV')
    return np.array(rgb).astype(np.float32), np.array(im)[..., 3]


def from_hsv(h, a):
    img = Image.fromarray(np.clip(h, 0, 255).astype(np.uint8), 'HSV').convert('RGB')
    out = img.convert('RGBA')
    arr = np.array(out)
    arr[..., 3] = a
    return Image.fromarray(arr, 'RGBA')


def hue_shift(im, deg, sat=1.0, val=1.0):
    h, a = hsv_arr(im)
    h[..., 0] = (h[..., 0] + deg / 360.0 * 256.0) % 256
    h[..., 1] *= sat
    h[..., 2] *= val
    return from_hsv(h, a)


def colorize(im, hue_deg, sat, val=1.0):
    """Force a hue/saturation (keeps shading); leaves white flash frames untouched."""
    h, a = hsv_arr(im)
    white = (h[..., 2] > 235) & (h[..., 1] < 30)
    h2 = h.copy()
    h2[..., 0] = hue_deg / 360.0 * 256.0
    h2[..., 1] = sat
    h2[..., 2] = h[..., 2] * val
    out = np.where(white[..., None], h, h2)
    return from_hsv(out, a)


# ---------------- hero + characters ----------------
for src, pre in (('Ninja Frog', 'hero'), ('Mask Dude', 'guard'), ('Virtual Guy', 'archer')):
    for f, n in (('Idle', 'idle'), ('Run', 'run'), ('Hit', 'hit'), ('Jump', 'jump'), ('Fall', 'fall'),
                 ('Double Jump', 'djump'), ('Wall Jump', 'wall')):
        if pre != 'hero' and n in ('jump', 'fall', 'djump', 'wall'):
            continue
        copy(P('Main Characters', src, f + ' (32x32).png'), f'{pre}_{n}.png')

# ---------------- bosses ----------------
def boss_set(prefix, folder, size_w, size_h, tint=None):
    for name, f in (('idle', 'Idle.png'), ('blink', None), ('hitL', None), ('hitR', None)):
        pass
    files = {
        'idle': 'Idle.png',
        'blink': f'Blink ({size_w}x{size_h}).png',
        'hitL': f'Left Hit ({size_w}x{size_h}).png',
        'hitR': f'Right Hit ({size_w}x{size_h}).png',
    }
    for k, fn in files.items():
        im = open_rgba(P('Traps', folder, fn))
        if tint:
            im = tint(im) if callable(tint) else hue_shift(im, *tint)
        im.save(O(f'{prefix}_{k}.png'))

boss_set('bossA', 'Spike Head', 54, 52)                 # brown spike head (world 1)
boss_set('bossB', 'Rock Head', 42, 42)                  # grey rock head (world 2)
boss_set('bossC', 'Spike Head', 54, 52, (190, 0.9, 1.0))  # icy blue spike head (world 3)
boss_set('bossD', 'Rock Head', 42, 42, lambda im: colorize(im, 6, 150, 0.9))   # lava red rock head (world 4)

# ---------------- terrain ----------------
terr = open_rgba(P('Terrain', 'Terrain (16x16).png'))

def block(col, row):
    return terr.crop((col * 16, row * 16, col * 16 + 48, row * 16 + 48))

def planks(col, row):
    return terr.crop((col * 16, row * 16, col * 16 + 48, row * 16 + 16))

def make_tileset(blk, plank, name):
    ts = Image.new('RGBA', (48, 64), (0, 0, 0, 0))
    ts.alpha_composite(blk, (0, 0))
    ts.alpha_composite(plank, (0, 48))
    ts.save(O(name))

grass, orange = block(6, 0), block(6, 4)
brown_plank, grey_plank = planks(17, 1), planks(17, 2)

def recolor_snow(im):
    h, a = hsv_arr(im)
    hue = h[..., 0] / 256.0 * 360.0
    yy = np.arange(im.height)[:, None] * np.ones((1, im.width))
    greenish = (hue > 50) & (hue < 180) & (yy < 24)
    # grass -> snow: very light, slightly blue
    h[..., 0] = np.where(greenish, 210.0 / 360 * 256, h[..., 0])
    h[..., 1] = np.where(greenish, h[..., 1] * 0.22, h[..., 1])
    h[..., 2] = np.where(greenish, np.clip(h[..., 2] * 0.55 + 140, 0, 255), h[..., 2])
    # dirt -> frozen blue rock
    dirt = ~greenish
    h[..., 0] = np.where(dirt, 214.0 / 360 * 256, h[..., 0])
    h[..., 1] = np.where(dirt, np.clip(h[..., 1] * 0.75, 0, 255), h[..., 1])
    h[..., 2] = np.where(dirt, h[..., 2] * 0.85, h[..., 2])
    return from_hsv(h, a)

def recolor_fire(im):
    h, a = hsv_arr(im)
    hue = h[..., 0] / 256.0 * 360.0
    top = (hue > 14) & (hue < 70) & (h[..., 1] > 100)
    h[..., 0] = np.where(top, 34.0 / 360 * 256, 8.0 / 360 * 256)
    h[..., 1] = np.where(top, np.clip(h[..., 1] * 1.05, 0, 255), h[..., 1] * 0.7)
    h[..., 2] = np.where(top, np.clip(h[..., 2] * 1.05 + 10, 0, 255), h[..., 2] * 0.52)
    return from_hsv(h, a)

make_tileset(grass, brown_plank, 'tiles_w1.png')
make_tileset(orange, brown_plank, 'tiles_w2.png')
make_tileset(recolor_snow(grass), grey_plank, 'tiles_w3.png')
make_tileset(recolor_fire(orange), brown_plank, 'tiles_w4.png')

copy(P('Traps', 'Spikes', 'Idle.png'), 'spikes.png')

# ---------------- saw (downscale 2:1, keep it pixel crisp) ----------------
saw = open_rgba(P('Traps', 'Saw', 'On (38x38).png'))
frames = []
for i in range(saw.width // 38):
    f = saw.crop((i * 38, 0, i * 38 + 38, 38))
    f = f.resize((19, 19), Image.BOX)
    arr = np.array(f)
    arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0)
    frames.append(Image.fromarray(arr, 'RGBA'))
sheet = Image.new('RGBA', (19 * len(frames), 19), (0, 0, 0, 0))
for i, f in enumerate(frames):
    sheet.alpha_composite(f, (i * 19, 0))
sheet.save(O('saw.png'))

# ---------------- fruits (coins) ----------------
names = ['Apple', 'Bananas', 'Cherries', 'Kiwi', 'Melon', 'Orange', 'Pineapple', 'Strawberry']
fs = Image.new('RGBA', (544, 32 * len(names)), (0, 0, 0, 0))
for i, n in enumerate(names):
    fs.alpha_composite(open_rgba(P('Items', 'Fruits', n + '.png')), (0, i * 32))
fs.save(O('fruits.png'))
copy(P('Items', 'Fruits', 'Collected.png'), 'collected.png')

# ---------------- checkpoints / end / start ----------------
copy(P('Items', 'Checkpoints', 'Checkpoint', 'Checkpoint (No Flag).png'), 'cp_off.png')
copy(P('Items', 'Checkpoints', 'Checkpoint', 'Checkpoint (Flag Out) (64x64).png'), 'cp_out.png')
copy(P('Items', 'Checkpoints', 'Checkpoint', 'Checkpoint (Flag Idle)(64x64).png'), 'cp_idle.png')
copy(P('Items', 'Checkpoints', 'End', 'End (Idle).png'), 'end_idle.png')
copy(P('Items', 'Checkpoints', 'End', 'End (Pressed) (64x64).png'), 'end_pressed.png')
copy(P('Items', 'Checkpoints', 'Start', 'Start (Idle).png'), 'start_idle.png')

# ---------------- UI ----------------
os.makedirs(O('ui'), exist_ok=True)
for n in ('Play', 'Levels', 'Settings', 'Restart', 'Next', 'Back', 'Volume', 'Previous', 'Close'):
    shutil.copyfile(P('Menu', 'Buttons', n + '.png'), os.path.join(OUT, 'ui', n.lower() + '.png'))
for i in range(1, 13):
    shutil.copyfile(P('Menu', 'Levels', f'{i:02d}.png'), os.path.join(OUT, 'ui', f'lvl{i:02d}.png'))

print('assets:', len(os.listdir(OUT)), 'files + ui', len(os.listdir(O('ui'))))
