# Tu moodboard 2027 · Cardan School · MIT
# Hace las cuatro imágenes del moodboard con las fotos que la persona ha adjuntado al chat.
# Solo hace falta Python 3 y Pillow. No usa internet. Cambia el bloque MOODBOARD y ejecútalo entero.

MOODBOARD = {
    'titulo': 'Mi 2027',
    'palabra': 'Constancia',  # la palabra de su año
    'metas': ['Correr una media maratón', 'Un libro al mes', 'Lanzar mi primer producto'],  # hasta tres, cortas
    'fotos': [],  # rutas de las imágenes adjuntas, hasta doce; la primera sale más grande
    'composicion': 'collage',  # 'collage' o 'cuadricula'
    'salida': '.',  # carpeta donde se guardan las cuatro imágenes
}

import glob, math, os
from PIL import Image, ImageDraw, ImageFont, ImageOps

FORMATOS = {'fondo-movil': (1080, 1920), 'fondo-escritorio': (1920, 1080), 'moodboard-a4': (2480, 3508), 'etiqueta-mesa': (1200, 1800)}
CREDITO = 'Hecho con Tu moodboard · Cardan School · www.cardanschool.com'
BASE = ['#2B4C7E', '#C4693A', '#5E7D5A', '#D9B44A', '#7A5C8E', '#3E7C7B']  # sin imágenes
FONDO, TINTA, SUAVE = '#F7F5F1', '#1A1714', '#6B6560'
MAX, LADO = 12, 1600  # imágenes como mucho y su lado mayor al cargarlas
FUENTES = {  # la primera que exista en el sistema
    'serif': ['DejaVuSerif-Bold.ttf', 'LiberationSerif-Bold.ttf', 'NotoSerif-Bold.ttf', 'Georgia Bold.ttf', 'georgiab.ttf'],
    'sans': ['DejaVuSans.ttf', 'LiberationSans-Regular.ttf', 'NotoSans-Regular.ttf', 'Arial.ttf', 'arial.ttf'],
    'negrita': ['DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf', 'NotoSans-Bold.ttf', 'Arial Bold.ttf', 'arialbd.ttf'],
}
_rutas = {}


def fuente(tipo, tam):
    if tipo not in _rutas:
        todas = [p for d in ['/usr/share/fonts', '/usr/local/share/fonts', '/System/Library/Fonts', '/Library/Fonts', 'C:/Windows/Fonts']
                 for p in glob.glob(d + '/**/*.tt[fc]', recursive=True)]
        _rutas[tipo] = next((p for n in FUENTES[tipo] for p in todas if os.path.basename(p) == n), None)
    tam = max(8, int(tam))
    if _rutas[tipo]:
        return ImageFont.truetype(_rutas[tipo], tam)
    try:
        return ImageFont.load_default(tam)
    except TypeError:  # Pillow anterior a la 10.1
        return ImageFont.load_default()


def cargar(rutas):
    fotos, fallan = [], []
    for r in rutas[:MAX]:
        try:
            img = ImageOps.exif_transpose(Image.open(r)).convert('RGB')
            img.thumbnail((LADO, LADO))
            fotos.append(img)
        except Exception:
            fallan.append(os.path.basename(r))
    return fotos, fallan


def paleta(fotos):
    """Los colores más presentes en las imágenes, sin blancos ni negros y distintos entre sí."""
    cubos = {}
    for f in fotos:
        for r, v, a in f.resize((32, 32)).getdata():
            if not 0.1 <= (r + v + a) / 765 <= 0.9:
                continue
            e = cubos.setdefault((r >> 5) * 64 + (v >> 5) * 8 + (a >> 5), [0, 0, 0, 0])
            e[0] += r; e[1] += v; e[2] += a; e[3] += 1
    elegidos = []
    for r, v, a, n in sorted(cubos.values(), key=lambda e: -e[3]):
        col = (round(r / n), round(v / n), round(a / n))
        if all(math.dist(o, col) > 70 for o in elegidos):
            elegidos.append(col)
        if len(elegidos) == 6:
            break
    return (['#%02x%02x%02x' % c for c in elegidos] + BASE)[:6]


def casillas(x, y, w, h, n, hueco, composicion):
    """Reparte un rectángulo en n casillas. Collage: la primera ocupa más y el resto se parte por el lado largo."""
    if composicion == 'cuadricula':
        cols = max(1, round(math.sqrt(n * w / h))); filas = math.ceil(n / cols); r = []
        for i in range(n):
            fila = i // cols; en_fila = n - fila * cols if fila == filas - 1 else cols
            cw = (w - hueco * (en_fila - 1)) / en_fila; ch = (h - hueco * (filas - 1)) / filas
            r.append((x + (i % cols) * (cw + hueco), y + fila * (ch + hueco), cw, ch))
        return r

    def partir(x, y, w, h, n, nivel):
        if n == 1:
            return [(x, y, w, h)]
        a = 1 if nivel == 0 else n // 2
        k = min(0.55, 1.6 / n + 0.2) if nivel == 0 else a / n * (1.12 if nivel % 2 else 0.9)
        if w >= h:
            w1 = (w - hueco) * k
            return partir(x, y, w1, h, a, nivel + 1) + partir(x + w1 + hueco, y, w - w1 - hueco, h, n - a, nivel + 1)
        h1 = (h - hueco) * k
        return partir(x, y, w, h1, a, nivel + 1) + partir(x, y + h1 + hueco, w, h - h1 - hueco, n - a, nivel + 1)
    return partir(x, y, w, h, n, 0)


def collage(lienzo, fotos, colores, x, y, w, h, u, composicion):
    for i, (cx, cy, cw, ch) in enumerate(casillas(x, y, w, h, max(len(fotos), 5), 1.2 * u, composicion)):
        caja = (round(cx), round(cy), round(cx + cw), round(cy + ch))
        if i < len(fotos):  # recortada para llenar su casilla sin deformarse
            lienzo.paste(ImageOps.fit(fotos[i], (caja[2] - caja[0], caja[3] - caja[1]), Image.LANCZOS), caja[:2])
        else:
            ImageDraw.Draw(lienzo).rectangle(caja, fill=colores[i % len(colores)])


def texto(d, xy, t, tipo, tam, ancho, color):
    """Escribe en una línea; si no cabe, baja el tamaño."""
    while True:
        f = fuente(tipo, tam)
        if d.textlength(t, font=f) <= ancho or tam <= 8:
            break
        tam *= 0.92
    d.text(xy, t, font=f, fill=color, anchor='ls')


def metas(d, x, y, ancho, u, tam, colores):
    for i, meta in enumerate(MOODBOARD['metas'][:3]):
        d.rectangle((x, y - tam * 0.8, x + 1.1 * u, y + tam * 0.2), fill=colores[i % len(colores)])
        texto(d, (x + 3 * u, y), meta, 'sans', tam, ancho - 3 * u, TINTA)
        y += tam * 1.7


def dibujar(W, H, fotos, colores, composicion):
    lienzo = Image.new('RGB', (W, H), FONDO)
    u = min(W, H) / 100; M = 6 * u
    titulo = MOODBOARD['titulo'].upper(); nm = min(len(MOODBOARD['metas']), 3)
    if W > H:  # Escritorio: el collage de fondo y una tarjeta con la palabra y las metas
        collage(lienzo, fotos, colores, 0, 0, W, H, u, composicion)
        tw = W * 0.36; th = (29 + nm * 6.1 + 4.5) * u; tx = M; ty = H - th - M
        capa = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(capa).rectangle((tx, ty, tx + tw, ty + th), fill=(247, 245, 241, 240))
        lienzo = Image.alpha_composite(lienzo.convert('RGBA'), capa).convert('RGB')
        d = ImageDraw.Draw(lienzo)
        d.text((tx + 4 * u, ty + 8 * u), titulo, font=fuente('negrita', 3 * u), fill=SUAVE, anchor='ls')
        texto(d, (tx + 4 * u, ty + 20 * u), MOODBOARD['palabra'], 'serif', 12 * u, tw - 8 * u, TINTA)
        metas(d, tx + 4 * u, ty + 29 * u, tw - 8 * u, u, 3.6 * u, colores)
        d.text((tx + 4 * u, ty + th - 2.5 * u), CREDITO, font=fuente('sans', 1.5 * u), fill=SUAVE, anchor='ls')
        return lienzo
    # Vertical (móvil, A4 y etiqueta): la palabra arriba, el collage en medio y las metas debajo
    d = ImageDraw.Draw(lienzo)
    d.text((M, M + 3 * u), titulo, font=fuente('negrita', 3.2 * u), fill=SUAVE, anchor='ls')
    texto(d, (M, M + 17 * u), MOODBOARD['palabra'], 'serif', 13 * u, W - 2 * M, TINTA)
    top = M + 23 * u; alto = H - top - M - 5 * u - nm * 7 * u
    collage(lienzo, fotos, colores, M, top, W - 2 * M, alto, u, composicion)
    metas(d, M, top + alto + 8 * u, W - 2 * M, u, 4.2 * u, colores)
    d.text((M, H - M + 2 * u), CREDITO, font=fuente('sans', 1.8 * u), fill=SUAVE, anchor='ls')
    return lienzo


fotos, fallan = cargar(MOODBOARD['fotos'])
colores = paleta(fotos) if fotos else BASE
os.makedirs(MOODBOARD['salida'], exist_ok=True)
for nombre, (W, H) in FORMATOS.items():
    ruta = os.path.join(MOODBOARD['salida'], nombre + '.png')
    dibujar(W, H, fotos, colores, MOODBOARD['composicion']).save(ruta, dpi=(300, 300) if nombre in ('moodboard-a4', 'etiqueta-mesa') else (72, 72))
    print('Hecha:', ruta)
if fallan:
    print('No se han podido abrir:', ', '.join(fallan), '(si son fotos del iPhone en HEIC, que las adjunte como JPG)')
