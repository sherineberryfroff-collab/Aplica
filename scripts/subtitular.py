#!/usr/bin/env python3
"""Motor de estilo: aplica cortes, subtítulos palabra por palabra, títulos y zooms.

Uso: python3 scripts/subtitular.py montaje.json ESTILO salida.mp4 [--desde 0 --hasta 12]

ESTILO es un archivo de marca/estilos/. Los tiempos del montaje.json son del vídeo ORIGINAL:
  "claves":  ["visa", "amendes"]                      palabras destacadas
  "titulos": [{"desde":0,"hasta":2.6,"sobre":"avant Bali","texto":"5 choses à faire"}]
  "zooms":   [{"desde":14.4,"hasta":17.8}]
No añade música, voces ni imágenes.
"""
import argparse, json, os, subprocess, tempfile, re, unicodedata
from PIL import ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FUENTES = os.path.join(REPO, "marca", "fuentes")


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in t if not unicodedata.combining(c)))


def color(h):
    return f"&H{h[5:7]}{h[3:5]}{h[1:3]}&"


def hora(t):
    cs = max(0, round(t * 100))
    return f"{cs // 360000}:{cs // 6000 % 60:02d}:{cs // 100 % 60:02d}.{cs % 100:02d}"


def familia(archivo):
    nombre, peso = ImageFont.truetype(os.path.join(FUENTES, archivo), 20).getname()
    # los pesos sueltos (Black, SemiBold) se buscan por nombre completo
    return nombre if peso in ("Regular", "Italic") or nombre.endswith(peso) else f"{nombre} {peso}"


def ancho(texto, archivo, px):
    # libass mide el tamaño por ascendente+descendente, PIL por em
    f = ImageFont.truetype(os.path.join(FUENTES, archivo), 200)
    return f.getlength(texto) * px / sum(f.getmetrics())


def corregir(pal):
    voc = {norm(k): v for k, v in json.load(open(os.path.join(REPO, "marca", "vocabulario.json"))).items() if k != "_"}
    for p in pal:
        m = re.match(r"^(\W*)(.*?)(\W*)$", p["t"], re.S)
        if norm(p["t"]) in voc:
            p["t"] = m[1] + voc[norm(p["t"])] + m[3]
    return pal


def grupos(pal, e):
    """Corta en grupos de n palabras, respetando puntuación, pausas y ancho de pantalla."""
    out, g = [], []
    for p in pal:
        texto = " ".join(x["t"] for x in g + [p])
        if e["mayus"]: texto = texto.upper()
        if g and (len(g) >= e["max_palabras"] or p["a"] - g[-1]["b"] > 0.35 or g[-1]["t"][-1] in ".,?!:;"
                  or ancho(texto, e["sub_fuente"], e["sub_px"]) > 900):
            out.append(g); g = []
        g.append(p)
    return out + ([g] if g else [])


def partir(tx, e, maximo=900):
    """Título en 1 línea si cabe; si no, en 2 (o 3) líneas equilibradas, sin palabras sueltas."""
    # espacio fino antes de : ; ? ! -> no separar el signo de su palabra
    ps = re.sub(r" ([:;?!»])", "\u00a0\\1", tx).split(" ")
    an = lambda l: ancho(" ".join(l), e["tit_fuente"], e["tit_px"])
    if an(ps) <= maximo or len(ps) == 1:
        return [" ".join(ps)]
    opciones = [[ps[:i], ps[i:]] for i in range(1, len(ps))]
    opciones += [[ps[:i], ps[i:j], ps[j:]] for i in range(1, len(ps)) for j in range(i + 1, len(ps))]
    validas = [o for o in opciones if max(map(an, o)) <= maximo] or opciones
    menos = min(map(len, validas))
    return [" ".join(l) for l in min((o for o in validas if len(o) == menos), key=lambda o: max(map(an, o)))]


def burbuja(w, h, r):
    k = r * 0.45
    x0, y0, x1, y1 = 0, 0, w, h          # libass centra el dibujo él solo
    f = lambda *v: " ".join(str(round(x)) for x in v)
    return (f"m {f(x0 + r, y0)} l {f(x1 - r, y0)} b {f(x1 - k, y0, x1, y0 + k, x1, y0 + r)} l {f(x1, y1 - r)} "
            f"b {f(x1, y1 - k, x1 - k, y1, x1 - r, y1)} l {f(x0 + r, y1)} b {f(x0 + k, y1, x0, y1 - k, x0, y1 - r)} "
            f"l {f(x0, y0 + r)} b {f(x0, y0 + k, x0 + k, y0, x0 + r, y0)}")


def ass(m, e, dur):
    L = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 2",
         "ScaledBorderAndShadow: yes", "", "[V4+ Styles]",
         "Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,"
         "Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding"]
    for n, k in (("Sub", "sub"), ("Tit", "tit"), ("Sobre", "sobre")):
        f = e[k + "_fuente"]
        L.append(f"Style: {n},{familia(f)},{e[k + '_px']},&H00FFFFFF,&H00FFFFFF,&H00111111,&H00000000,"
                 f"0,{-1 if 'Italic' in f else 0},0,0,100,100,0,0,1,0,0,5,60,60,0,1")
    L += ["", "[Events]", "Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text"]
    ev = lambda capa, a, b, st, tx: L.append(f"Dialogue: {capa},{hora(a)},{hora(b)},{st},,0,0,0,,{tx}")
    claves = {norm(c) for c in m.get("claves", [])}
    oscuro = f"&H{round(255 * (1 - e['sombra'])):02X}&"

    gs = grupos(m["palabras"], e)
    for n, g in enumerate(gs):
        a = g[0]["a"]
        b = min(g[-1]["b"] + 0.35, gs[n + 1][0]["a"] if n + 1 < len(gs) else dur)
        b = max(b, g[-1]["b"]) if n + 1 == len(gs) else b
        if b <= a: continue
        pos = f"\\an5\\pos(540,{e['sub_y']})"
        txt = [w["t"].upper() if e["mayus"] else w["t"] for w in g]
        # en 1-2 palabras la coma final estorba
        txt = [t.rstrip(",.;:") if i == len(txt) - 1 else t for i, t in enumerate(txt)]

        def linea(base, final, sombra=False):
            s = []
            for w, t in zip(g, txt):
                i, f = round((w["a"] - a) * 1000), round((w["b"] - a) * 1000)
                c = base if sombra else color(e["clave_color"] if norm(w["t"]) in claves else base)
                if e["modo"] == "aparece":
                    s.append(f"{{\\1c{c}\\alpha&HFF&\\t({i},{i + 110},\\alpha{final})}}{t}")
                elif e["modo"] == "activa" and not sombra:
                    k = color(e["clave_color"])
                    s.append(f"{{\\1c{c}\\t({i},{i + 1},\\1c{k})\\t({f},{f + 1},\\1c{c})}}{t}")
                else:
                    s.append(f"{{\\1c{c}}}{t}")
            return " ".join(s)

        ent = {"aparece": "", "activa": "\\fscx88\\fscy88\\t(0,70,\\fscx100\\fscy100)",
               "rebote": "\\fscx70\\fscy70\\t(0,90,\\fscx106\\fscy106)\\t(90,160,\\fscx100\\fscy100)"}[e["modo"]]
        if e.get("burbuja"):
            w = ancho(" ".join(txt), e["sub_fuente"], e["sub_px"]) + 76
            ev(1, a, b, "Sub", f"{{{pos}{ent}\\1c{color(e['burbuja'])}\\p1}}{burbuja(w, e['sub_px'] * 1.35, 38)}{{\\p0}}")
        if e["sombra"]:
            fija = "" if e["modo"] == "aparece" else f"\\alpha{oscuro}"
            ev(2, a, b, "Sub", f"{{{pos}{ent}\\blur9\\bord3\\3c&H000000&{fija}}}" + linea("&H000000&", oscuro, True))
        ev(3, a, b, "Sub", f"{{{pos}{ent}\\bord{e.get('borde', 0)}}}" + linea(e["sub_color"], "&H00&"))

    for t in m.get("titulos", []):
        a, b = t["desde"], t["hasta"]
        tx = t["texto"].upper() if e["tit_mayus"] else t["texto"]
        lineas = partir(tx, e)
        y = 330
        piezas = [("Sobre", t["sobre"], e["sobre_px"], e["sobre_color"])] if t.get("sobre") else []
        piezas += [("Tit", l, e["tit_px"], e["tit_color"]) for l in lineas]
        for st, tt, px, c in piezas:
            y += px * 0.55
            for capa, col, ext in ((4, "&H000000&", "\\blur14\\bord4\\3c&H000000&\\alpha&H60&"), (5, color(c), "")):
                ev(capa, a, b, st, f"{{\\an5\\move(540,{y + 18:.0f},540,{y:.0f},0,220)\\1c{col}{ext}\\fad(200,200)}}{tt}")
            y += px * 0.55
    return "\n".join(L) + "\n"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("montaje"); ap.add_argument("estilo"); ap.add_argument("salida")
    ap.add_argument("--desde", type=float, default=0); ap.add_argument("--hasta", type=float)
    o = ap.parse_args()
    m = json.load(open(o.montaje))
    e = json.load(open(os.path.join(REPO, "marca", "estilos", o.estilo + ".json")))

    fin = o.hasta if o.hasta is not None else 1e9
    segs = [[max(a, o.desde), min(b, fin)] for a, b in m["segmentos"] if b > o.desde and a < fin]
    # tiempo original -> tiempo montado
    def nuevo(t):
        acc = 0.0
        for a, b in segs:
            if t < a: return acc
            if t <= b: return acc + t - a
            acc += b - a
        return acc
    dur = sum(b - a for a, b in segs)
    dentro = lambda x: any(a <= x <= b for a, b in segs)
    m["palabras"] = corregir([dict(p, a=nuevo(p["a"]), b=nuevo(p["b"])) for p in m["palabras"]
                              if dentro((p["a"] + p["b"]) / 2)])
    for k in ("titulos", "zooms"):
        m[k] = [dict(x, desde=nuevo(x["desde"]), hasta=nuevo(x["hasta"])) for x in m.get(k, [])]
        m[k] = [x for x in m[k] if x["hasta"] - x["desde"] > 0.1]

    tmp = tempfile.mkdtemp()
    sub = os.path.join(tmp, "s.ass")
    open(sub, "w").write(ass(m, e, dur))
    n, fc = len(segs), []
    ent = []
    for i, (a, b) in enumerate(segs):
        ent += ["-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", m["video"]]
        d = b - a
        fc.append(f"[{i}:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,setsar=1,setpts=PTS-STARTPTS[v{i}]")
        # microfundido de 8 ms: evita "clics" en los cortes
        fc.append(f"[{i}:a]aresample=48000,asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0, d - .008):.3f}:d=0.008[a{i}]")
    fc.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
    v = "[vc]"
    if m["zooms"] and e["zoom"] > 1:
        c = "+".join(f"between(t,{z['desde']:.3f},{z['hasta']:.3f})" for z in m["zooms"])
        z = f"(1+{e['zoom'] - 1:.3f}*gt({c},0))"
        fc.append(f"[vc]scale=w='2*trunc(540*{z})':h='2*trunc(960*{z})':eval=frame,crop=1080:1920:(iw-1080)/2:(ih-1920)*0.4[vz]"); v = "[vz]"
    fc.append(f"{v}ass={sub}:fontsdir={FUENTES}[vo]")
    fc.append("[ac]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ao]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", *ent, "-filter_complex", ";".join(fc), "-map", "[vo]", "-map", "[ao]",
                    "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", o.salida], check=True)
    print(f"OK {o.salida} ({dur:.1f} s, {e['nombre']})")


if __name__ == "__main__":
    main()
