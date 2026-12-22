#!/usr/bin/env python3
"""Motor de animación (Remotion): todo lo de la formación sobre un montaje.json de derush.py.

Uso: python3 scripts/animar.py montaje.json salida.mp4 [--fotos 1.5,12,22] [--trabajo CARPETA]
Antes, una vez por máquina: (cd animacion && npm install)

Además de "palabras"/"segmentos"/"claves", lee del JSON (tiempos del vídeo ORIGINAL):
  "capitulos": [{"desde","hasta"}]            barra de progreso
  "cortes_camara": [t, ...]                   cambios de encuadre (además de los cortes propios)
  "serie": {"texto","hasta"}                 firma pequeña de la serie al principio (berry)
  "eventos": [{"tipo", "desde", "hasta", ...}]
     gancho   sobre, texto (\\n = salto)       título letra a letra
     capitulo sobre, texto                    título 3D
     grande   sobre, texto                    frase choque con la cara desenfocada
     icono    icono, texto                    rebote + partículas (nombres en animacion/src/iconos.jsx)
     tarjeta  sobre, valor, unidad, extra, llega, extra_desde   vídeo en tarjeta + número que sube
     estilo berry: detras, fichas, noche · lista (activa | todas, nota) · pasos (activa, texto) · buscador ·
       opciones · validez · calendario · marca · comentario (sobre, texto, escribe) · etapas · escrito · papel (valor o texto) · mitad
     zoom · luz (solo desde) · panoramica (solo desde)
Los efectos de sonido son ondas calculadas aquí (sin IA). No añade música.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile, wave
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from subtitular import REPO, FUENTES, corregir, grupos, norm

SR = 48000
rng = np.random.default_rng(7)


def ruido_banda(n, f0, f1):
    """Ruido filtrado entre dos frecuencias."""
    F = np.fft.rfft(rng.standard_normal(n)); fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < f0) | (fr > f1)] = 0
    x = np.fft.irfft(F, n)
    return x / np.abs(x).max()


def sonido(tipo):
    t = lambda d: np.arange(int(SR * d)) / SR
    if tipo == "aire":
        x = t(0.5); return ruido_banda(len(x), 300, 3500) * np.exp(-((x - 0.2) / 0.09) ** 2)
    if tipo == "pop":
        x = t(0.14); return np.sin(2 * np.pi * (380 * x + 1400 * x ** 2)) * np.exp(-x * 32) * np.minimum(1, x * 400)
    if tipo == "tecla":
        x = t(0.03); return ruido_banda(len(x), 1500, 7000) * np.exp(-x * 190)
    if tipo == "golpe":
        x = t(0.55); return np.sin(2 * np.pi * (48 * x + 9 * (1 - np.exp(-x * 16)))) * np.exp(-x * 7)
    if tipo == "campana":
        x = t(0.9); return (np.sin(2 * np.pi * 1318.5 * x) + .5 * np.sin(2 * np.pi * 1975.5 * x)) / 1.5 * np.exp(-x * 5.5) * np.minimum(1, x * 300)


def pista_efectos(evs, dur, ruta):
    p = np.zeros(int(SR * (dur + 1)))
    def pon(tipo, seg, vol):
        s = sonido(tipo) * vol; i = max(0, int(seg * SR)); s = s[: max(0, len(p) - i)]; p[i:i + len(s)] += s
    for e in evs:
        d, k = e["desde"], e["tipo"]
        if k == "gancho":
            for i, c in enumerate(e["texto"]):
                if c.strip(): pon("tecla", d + 0.1 + i * 0.045, 0.05)
        elif k in ("capitulo", "zoom"): pon("aire", d - 0.1, 0.05)
        elif k in ("luz", "panoramica"): pon("aire", d - 0.2, 0.11)
        elif k == "grande": pon("golpe", d, 0.22)
        elif k == "icono": pon("pop", d, 0.11)
        elif k == "tarjeta":
            pon("aire", d - 0.05, 0.08)
            a, b = e.get("cuenta_desde", d + 0.2), e.get("llega", d + 1.4)
            for x in np.arange(a, b, 0.07): pon("tecla", x, 0.03)
            pon("campana", b, 0.06)
            if e.get("extra"): pon("pop", e["extra_desde"], 0.11)
        # estilo berry: solo papel, lápiz y toques suaves
        elif k == "fichas":
            for i in range(len(e["fichas"])): pon("pop", d + i * 0.13, 0.05)
        elif k in ("lista", "validez", "papel", "mitad", "calendario", "marca"): pon("aire", d - 0.1, 0.05)
        elif k == "comentario":
            for i in range(len(e["texto"])): pon("tecla", e["escribe"] + i * 0.045, 0.04)
        elif k == "etapas":
            for x in e["etapas"]: pon("pop", x["a"], 0.05)
        elif k == "buscador":
            for i in range(len(e["texto"])): pon("tecla", d + 0.25 + i * 0.05, 0.04)
        elif k == "opciones":
            for i in range(3): pon("pop", d + i * 0.16, 0.05)
            pon("campana", e["elige"] + 0.35, 0.04)
    w = wave.open(ruta, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(p[: int(SR * dur)], -1, 1) * 32767).astype("<i2").tobytes()); w.close()


FLOJAS = set("le la les l un une des de du d à a au aux et ou que qui si je tu il elle on nous vous ils ne te me se ton ta tes ma mon mes sa son ses dans sur pour par sans avec chez en est c'est ce ça bien très plus vas va as ai avez ait trois 6 150 000 peu près moins vaudrait".split())


def grupos_frase(pal, maximo=27):
    """Subtítulos por grupos con sentido: nunca una palabra suelta ni una línea que acabe en « de », « tu »…"""
    n = len(pal); coste = [0.0] + [1e9] * n; de = [0] * (n + 1)
    for j in range(1, n + 1):
        for i in range(max(0, j - 7), j):
            g = pal[i:j]; largo = len(" ".join(x["t"] for x in g)); fin = norm(g[-1]["t"])
            cierra = g[-1]["t"][-1] in ".,?!:;" or j == n
            if largo > maximo and j - i > 1: continue
            c = 3 + ((22 - largo) / 9) ** 2 * (0.4 if cierra else 1)
            if j - i == 1: c += 1 if g[0]["b"] - g[0]["a"] > 0.45 and cierra else 6
            if not cierra and (g[-1]["t"].lower() in FLOJAS or fin in FLOJAS): c += 9
            c += sum(12 if x["t"][-1] in ".?!" else 5 for x in g[:-1] if x["t"][-1] in ".,?!:;")
            c += sum(12 for x, y in zip(g, g[1:]) if y["a"] - x["b"] > 0.35)
            if coste[i] + c < coste[j]: coste[j], de[j] = coste[i] + c, i
    out = []
    while n: out.append(pal[de[n]:n]); n = de[n]
    return out[::-1]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("montaje"); ap.add_argument("salida")
    ap.add_argument("--fotos"); ap.add_argument("--trabajo")
    ap.add_argument("--4k60", dest="k4", action="store_true", help="2160x3840 a 60 fps (solo si el rush original lo es; usa una carpeta --trabajo aparte)")
    ap.add_argument("--preparar", action="store_true", help="deja listo base, recortes y props sin renderizar")
    o = ap.parse_args()
    m = json.load(open(o.montaje))
    e = json.load(open(os.path.join(REPO, "marca", "estilos", ("clean" if m.get("estilo") == "berry" else "premium") + ".json")))
    tmp = o.trabajo or tempfile.mkdtemp(); pub = os.path.join(tmp, "public"); os.makedirs(pub, exist_ok=True)
    segs = m["segmentos"]; FPS, W, H = (60, 2160, 3840) if o.k4 else (30, 1080, 1920)
    def nuevo(t):
        acc = 0.0
        for a, b in segs:
            if t < a: return acc
            if t <= b: return acc + t - a
            acc += b - a
        return acc
    dur = sum(b - a for a, b in segs)

    base = os.path.join(pub, "base.mp4")
    if not os.path.exists(base):
        ent, fc = [], []
        # estilo berry: piscina y mar menos turquesa, tono cálido (ficha 1b)
        color = (",huesaturation=saturation=-0.4:colors=c+b:strength=2,eq=contrast=1.04:saturation=0.94,"
                 "colorbalance=rs=.02:bs=-.03:rm=.02:bm=-.02") if m.get("estilo") == "berry" else ""
        for i, (a, b) in enumerate(segs):
            d = b - a; ent += ["-ss", f"{a:.3f}", "-t", f"{d:.3f}", "-i", m["video"]]
            fc += [f"[{i}:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={FPS},setsar=1,setpts=PTS-STARTPTS{color}[v{i}]",
                   f"[{i}:a]aresample=48000,asetpts=PTS-STARTPTS,afade=t=in:d=0.008,afade=t=out:st={max(0, d - .008):.3f}:d=0.008[a{i}]"]
        fc.append("".join(f"[v{i}][a{i}]" for i in range(len(segs))) + f"concat=n={len(segs)}:v=1:a=1[v][a];[a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ao]")
        subprocess.run(["ffmpeg", "-y", "-v", "error", *ent, "-filter_complex", ";".join(fc), "-map", "[v]", "-map", "[ao]", "-c:v", "libx264",
                        "-crf", "15", "-preset", "veryfast", "-g", "15", "-bf", "0", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", base], check=True)
    for f in ("ArchivoBlack-Regular.ttf", "PlayfairDisplay-Italic.ttf", "DMSerifDisplay-Italic.ttf", "CaveatBrush-Regular.ttf", "Inter-SemiBold.ttf"):
        shutil.copy(os.path.join(FUENTES, f), pub)
    for i in range(4):
        Image.fromarray(np.clip(rng.normal(128, 55, (960, 540)), 0, 255).astype("uint8")).save(os.path.join(pub, f"grano{i}.png"))

    if m.get("estilo") == "berry":
        # solo se recorta donde hay algo detrás de ella; lo ya recortado se reutiliza
        modelo = os.environ.get("MODELO_RECORTE") or sys.exit("Falta MODELO_RECORTE=ruta/selfie.tflite (ver recorte.py)")
        tr = [(int(nuevo(x["desde"]) * FPS), int(nuevo(x["hasta"]) * FPS) + 1) for x in m["eventos"] if x["tipo"] in ("detras", "fichas", "noche")]
        falta = [r for r in tr if not all(os.path.exists(os.path.join(pub, "rec", f"p{n:05d}.webp")) for n in range(r[0], min(r[1], int(dur * FPS))))]
        if falta:
            subprocess.run([sys.executable, os.path.join(REPO, "scripts", "recorte.py"), base, os.path.join(pub, "rec"), "--modelo", modelo,
                            "--tramos", ",".join(f"{a}-{b}" for a, b in falta)], check=True)
    dentro = lambda x: any(a <= x <= b for a, b in segs)
    pal = corregir([dict(p, a=nuevo(p["a"]), b=nuevo(p["b"])) for p in m["palabras"] if dentro((p["a"] + p["b"]) / 2)])
    claves = {norm(c) for c in m.get("claves", [])}
    gs = grupos_frase(pal) if m.get("estilo") == "berry" else grupos(pal, e)
    gg = [{"a": g[0]["a"], "b": min(g[-1]["b"] + 0.35, gs[i + 1][0]["a"] if i + 1 < len(gs) else dur),
           "palabras": [{"t": w["t"].rstrip(",.;:") if j == len(g) - 1 else w["t"], "a": w["a"], "clave": norm(w["t"]) in claves} for j, w in enumerate(g)]}
          for i, g in enumerate(gs)]
    TIEMPOS = ("desde", "hasta", "llega", "cuenta_desde", "extra_desde", "cuenta", "nota_desde", "elige", "llena", "escribe", "a")
    def mapa(x):
        return {k: (nuevo(v) if k in TIEMPOS else [mapa(y) if isinstance(y, dict) else y for y in v] if isinstance(v, list) else v) for k, v in x.items()}
    evs = [dict(hasta=0, **mapa(x)) if "hasta" not in x else mapa(x) for x in m.get("eventos", [])]
    for x, y in zip(m.get("eventos", []), evs):   # lo que acaba después del final se queda en pantalla, sin desvanecerse
        if x.get("hasta", 0) > segs[-1][1]: y["hasta"] += x["hasta"] - segs[-1][1]
    acc, propios = 0.0, []
    for a, b in segs[:-1]: acc += b - a; propios.append(acc)
    cam = sorted({round(c, 3) for c in propios + [nuevo(c) for c in m.get("cortes_camara", [])]})
    props = os.path.join(tmp, "props.json")
    json.dump({"serie": mapa(m["serie"]) if m.get("serie") else None, "composicion": "Berry" if m.get("estilo") == "berry" else "Reel", "video": "base.mp4", "fps": FPS, "escala": W // 1080, "duracion": dur, "eventos": evs, "capitulos": [mapa(c) for c in m.get("capitulos", [])], "grupos": gg, "cortes": cam, "claves": sorted(claves)},
              open(props, "w"), ensure_ascii=False)

    if o.preparar: pista_efectos(evs, dur, os.path.join(tmp, "fx.wav")); print("OK preparado"); return
    cmd = ["node", os.path.join(REPO, "animacion", "render.mjs"), props]
    if o.fotos:
        fs = ",".join(str(int(nuevo(float(x)) * FPS)) for x in o.fotos.split(","))
        subprocess.run(cmd + [os.path.abspath(o.salida), pub, fs], check=True); return
    mudo, fx = os.path.join(tmp, "mudo.mp4"), os.path.join(tmp, "fx.wav")
    subprocess.run(cmd + [mudo, pub], check=True)
    pista_efectos(evs, dur, fx)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", mudo, "-i", base, "-i", fx, "-filter_complex",
                    "[1:a][2:a]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=0[a]", "-map", "0:v", "-map", "[a]", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", o.salida], check=True)
    print(f"OK {o.salida} ({dur:.1f} s)")


if __name__ == "__main__":
    main()
