"""Rebuild KameDesk identity. Requires Python 3 and Pillow (python3 -m pip install Pillow).

SVG paths are the source of truth. The limited M/L/C/Z rasterizer samples those
same cubic curves at 4x resolution; no raster tracing or AI regeneration.
"""
import json
import re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "apps/web/public"
BRAND = PUBLIC / "brand"
DATA = json.loads((ROOT / "apps/web/src/components/brand/brandGeometry.json").read_text())
BLUE, PALE, WHITE = DATA["blue"], DATA["paleBlue"], DATA["white"]
# Design coordinates are translated into a normalized 100-unit square, then
# scaled about the centre so the mark keeps even padding inside the tile.
PATHS = DATA["paths"]
RADIUS = DATA["tile"]["radius"]
MARK_SCALE = DATA["mark"]["scale"]
MARK_X, MARK_Y = DATA["mark"]["translateX"], DATA["mark"]["translateY"]


def place(x, y, maskable=False):
    x, y = 50 + MARK_SCALE * (x + MARK_X - 50), 50 + MARK_SCALE * (y + MARK_Y - 50)
    if maskable:
        x, y = 50 + .7 * (x - 50), 50 + .7 * (y - 50)
    return x, y


def geometry(colors=(WHITE, PALE)):
    return '<g transform="translate(50 50) scale(%s) translate(-50 -50) translate(%s %s)">' % (
        MARK_SCALE, MARK_X, MARK_Y
    ) + ''.join(
        f'<path fill="{color}" d="{path}"/>' for color, path in zip(colors, PATHS)
    ) + '</g>'


def svg(body, width=100, height=100):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">{body}</svg>\n'


def tile(full=False, maskable=False):
    mask = ' transform="translate(50 50) scale(.7) translate(-50 -50)"' if maskable else ''
    return svg(f'<rect width="100" height="100" rx="{0 if full else RADIUS}" fill="{BLUE}"/><g{mask}>{geometry()}</g>')


def polygon(path):
    tokens = iter(re.findall(r'[MLCZ]|-?\d+(?:\.\d+)?', path))
    points, current = [], (0, 0)
    for token in tokens:
        if token in ('M', 'L'):
            current = (float(next(tokens)), float(next(tokens)))
            points.append(current)
        elif token == 'C':
            a = (float(next(tokens)), float(next(tokens)))
            b = (float(next(tokens)), float(next(tokens)))
            end = (float(next(tokens)), float(next(tokens)))
            start = current
            for step in range(1, 65):
                t = step / 64
                points.append(tuple((1-t)**3*start[i]+3*(1-t)**2*t*a[i]+3*(1-t)*t*t*b[i]+t**3*end[i] for i in (0, 1)))
            current = end
    return points


def raster(size, full=False, maskable=False, colors=(WHITE, PALE), mark=False):
    n = size * 4
    im = Image.new('RGBA', (n, n))
    draw = ImageDraw.Draw(im)
    if not mark:
        draw.rounded_rectangle((0, 0, n-1, n-1), radius=0 if full else n*RADIUS/100, fill=BLUE)
    for path, color in zip(PATHS, colors):
        points = [(x*n/100, y*n/100) for x, y in (place(px, py, maskable) for px, py in polygon(path))]
        draw.polygon(points, fill=color)
    return im.resize((size, size), Image.Resampling.LANCZOS)


def font(size):
    return ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf', size)


def board(width, height, dark=False):
    bg, ink = ('#17283D', '#FFFFFF') if dark else ('#F3F7FC', '#22344A')
    im = Image.new('RGB', (width, height), bg)
    icon = raster(180)
    im.paste(icon, (80, 75), icon)
    draw = ImageDraw.Draw(im)
    draw.text((80, 295), 'KameDesk', font=font(88), fill=ink)
    draw.text((84, 410), 'Your clinic. Simplified.', font=font(34), fill=ink)
    return im


def main():
    BRAND.mkdir(parents=True, exist_ok=True)
    for name, source in {
        'favicon.svg': tile(), 'brand/kame-desk-icon.svg': tile(),
        'safari-pinned-tab.svg': svg(geometry(('#000000', '#000000'))),
        'brand/kame-desk-mark.svg': svg(geometry((BLUE, PALE))),
        'brand/kame-desk-mark-white.svg': svg(geometry(('#FFFFFF', '#FFFFFF'))),
        'brand/kame-desk-mark-dark.svg': svg(geometry(('#22344A', '#22344A'))),
    }.items():
        (PUBLIC / name).write_text(source)
    for size in (16, 32, 48):
        raster(size).save(PUBLIC / f'favicon-{size}.png')
    raster(256).save(PUBLIC / 'favicon.ico', sizes=[(s,s) for s in (16,32,48,64,128,256)])
    for size in (96, 192, 512):
        raster(size).save(PUBLIC / f'icon-{size}.png')
    for size in (192, 512):
        raster(size, full=True, maskable=True).save(PUBLIC / f'icon-maskable-{size}.png')
    for size in (120, 152, 167, 180):
        raster(size, full=True).save(BRAND / f'apple-touch-icon-{size}.png')
    raster(180, full=True).save(PUBLIC / 'apple-touch-icon.png')
    for size in (512, 1024, 2048):
        raster(size).save(BRAND / f'kame-desk-icon-{size}.png')
    raster(1024, full=True).save(BRAND / 'kame-desk-app-store-1024.png')
    for label, colors in [('blue', (BLUE, PALE)), ('white', ('#FFFFFF', '#FFFFFF')), ('dark', ('#22344A', '#22344A'))]:
        raster(1024, mark=True, colors=colors).save(BRAND / f'kame-desk-mark-{label}-1024.png')
    raster(96, mark=True, colors=('#FFFFFF', '#FFFFFF')).save(BRAND / 'notification-icon.png')
    for size in (70, 150, 310):
        raster(size, full=True, maskable=True).save(BRAND / f'mstile-{size}.png')
    (PUBLIC / 'browserconfig.xml').write_text(f'<?xml version="1.0"?><browserconfig><msapplication><tile><square70x70logo src="/brand/mstile-70.png"/><square150x150logo src="/brand/mstile-150.png"/><square310x310logo src="/brand/mstile-310.png"/><TileColor>{BLUE}</TileColor></tile></msapplication></browserconfig>\n')
    for dark in (False, True):
        label = 'dark' if dark else 'light'
        ink = '#FFFFFF' if dark else '#22344A'
        body = f'<g transform="translate(10 10) scale(1.6)">{tile().split(">",1)[1].rsplit("</svg>",1)[0]}</g><text x="205" y="120" font-family="Arial,Helvetica,sans-serif" font-size="80" font-weight="600" fill="{ink}">KameDesk</text>'
        (BRAND / f'kame-desk-lockup-{label}.svg').write_text(svg(body, 640, 180))
        lockup = Image.new('RGBA', (1280, 360))
        icon = raster(320)
        lockup.paste(icon, (20, 20), icon)
        ImageDraw.Draw(lockup).text((410, 95), 'KameDesk', font=font(160), fill=ink)
        lockup.save(BRAND / f'kame-desk-lockup-{label}.png')
    board(1200, 630).save(PUBLIC / 'og-image.png')
    board(1200, 630, True).save(BRAND / 'og-image-dark.png')
    board(1200, 600).save(BRAND / 'twitter-card.png')
    board(1200, 1200).save(BRAND / 'social-square.png')
    preview = Image.new('RGB', (1600, 1050), '#F3F7FC')
    draw = ImageDraw.Draw(preview)
    draw.text((70, 50), 'KameDesk', font=font(62), fill='#22344A')
    draw.text((72, 132), 'Approved identity / two-piece care cross', font=font(26), fill='#58718C')
    icon = raster(360)
    preview.paste(icon, (90, 240), icon)
    for x, name, colors in [(560,'Two-tone',(BLUE,PALE)), (880,'White',('#FFFFFF','#FFFFFF')), (1200,'Monochrome',('#22344A','#22344A'))]:
        draw.rounded_rectangle((x,240,x+260,550), radius=24, fill='#22344A' if name=='White' else '#FFFFFF')
        mark = raster(230, mark=True, colors=colors)
        preview.paste(mark,(x+15,260),mark)
        draw.text((x+25,505),name,font=font(25),fill='#FFFFFF' if name=='White' else '#22344A')
    draw.text((90, 680), 'Browser sizes', font=font(28), fill='#22344A')
    x = 90
    for size in (16,32,48,96,180):
        icon=raster(size)
        preview.paste(icon,(x,750),icon)
        draw.text((x,950),str(size)+' px',font=font(20),fill='#58718C')
        x += size+65
    draw.text((1000,680),'Android maskable / iOS',font=font(28),fill='#22344A')
    for x, masked in [(1020, True),(1280, False)]:
        icon=raster(200,full=True,maskable=masked)
        if masked:
            mask=Image.new('L',(200,200)); ImageDraw.Draw(mask).ellipse((0,0,199,199),fill=255)
            preview.paste(icon,(x,750),mask)
        else:
            preview.paste(icon,(x,750))
    preview.save(BRAND / 'brand-preview.png')
    print('Generated KameDesk vectors, browser/device icons, social assets and preview.')


if __name__ == '__main__':
    main()
