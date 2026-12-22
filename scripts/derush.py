#!/usr/bin/env python3
"""Motor de corte: transcribe palabra por palabra y propone los cortes de un facecam.

Uso: python3 scripts/derush.py VIDEO montaje.json [--silencio 0.3] [--modelo medium|ruta.pt]

Quita silencios largos, "euh" y tomas repetidas (se queda con la ÚLTIMA). Cada corte cae
en una zona de silencio medida en el audio. No renderiza: deja un JSON que se revisa
(textos, títulos, palabras clave) y se pasa a scripts/subtitular.py.
"""
import argparse, json, os, re, subprocess, sys, unicodedata
from difflib import SequenceMatcher
import numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, PASO = 16000, 0.01          # audio a 16 kHz, energía cada 10 ms
MARGEN = 0.08                   # aire que se deja a cada lado de un corte
HESITA = {"euh", "heu", "euhm", "hum", "hmm", "eh"}


def norm(t):
    t = unicodedata.normalize("NFD", t.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in t if not unicodedata.combining(c)))


def leer_audio(video):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vn", "-ac", "1", "-ar", str(SR),
                          "-f", "f32le", "-"], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).copy()


def energia_db(a):
    n = int(SR * PASO)
    m = a[: len(a) // n * n].reshape(-1, n)
    db = 20 * np.log10(np.sqrt((m ** 2).mean(1)) + 1e-6)
    return np.convolve(np.pad(db, 1, mode="edge"), np.ones(3) / 3, "valid")


def tramos(mascara):
    """[(inicio, fin)] en segundos de cada racha True."""
    d = np.diff(np.concatenate([[0], mascara.astype(int), [0]]))
    return [(i * PASO, f * PASO) for i, f in zip(np.where(d == 1)[0], np.where(d == -1)[0])]


def transcribir(audio, modelo):
    import whisper
    m = whisper.load_model(modelo)
    r = m.transcribe(audio, language="fr", word_timestamps=True, fp16=False, temperature=0,
                     condition_on_previous_text=False,
                     initial_prompt="Euh, alors... euh, les reufs, Sherine, Barça, GTA VI, BERRYVLOG.")
    pal = []
    for w in (w for s in r["segments"] for w in s["words"] if w["word"].strip()):
        # sin espacio delante = continuación de la palabra anterior (l + 'aéroport, 6 + ,7)
        if pal and not w["word"].startswith(" "):
            pal[-1]["t"] += w["word"].strip(); pal[-1]["b"] = float(w["end"])
        else:
            pal.append({"t": w["word"].strip(), "a": float(w["start"]), "b": float(w["end"])})
    return pal


def repeticiones(pal, minimo=3, ventana=15.0):
    """Tomas falladas: >=3 palabras iguales que vuelven a empezar poco después Y cuyo
    contenido se vuelve a decir. Una simple muletilla repetida ("à peu près 150 000 roupies,
    à peu près 6,7 euros") NO es una toma fallada: solo se avisa.
    Devuelve [(i, j)] (se quitan las palabras i..j-1) y los avisos."""
    n, out, dudas, i = [norm(p["t"]) for p in pal], [], [], 0
    while i < len(n):
        mejor = None
        for j in range(i + minimo, len(n) - minimo + 1):
            if pal[j]["a"] - pal[i]["a"] > ventana:
                break
            if n[i:i + minimo] == n[j:j + minimo]:
                a, b = n[i:j], n[j:j + (j - i)]
                igual = sum(x.size for x in SequenceMatcher(None, a, b, False).get_matching_blocks()) / len(a)
                if igual >= 0.7:
                    mejor = j
                else:
                    dudas.append(f"posible repetición NO cortada en {pal[i]['a']:.2f}s: "
                                 + " ".join(p["t"] for p in pal[i:j + minimo]))
        if mejor:
            out.append((i, mejor)); i = mejor
        else:
            i += 1
    return out, dudas


def punto_silencio(db, t0, t1):
    """Instante más silencioso entre t0 y t1."""
    i, f = max(0, int(t0 / PASO)), min(len(db), int(t1 / PASO) + 1)
    return (i + int(np.argmin(db[i:f]))) * PASO if f > i else t0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("salida")
    ap.add_argument("--silencio", type=float, default=0.3)
    ap.add_argument("--modelo", default=os.environ.get("WHISPER_MODELO", "medium"))
    o = ap.parse_args()

    audio = leer_audio(o.video)
    total, db = len(audio) / SR, energia_db(audio)
    bajo, alto = np.percentile(db, 5), np.percentile(db, 90)
    umbral = bajo + 0.35 * (alto - bajo)
    pal = transcribir(audio, o.modelo)
    if not pal:
        sys.exit("No se ha encontrado voz en el vídeo.")

    tomas, avisos = repeticiones(pal)
    cortes, fuera = [], set()
    for i, j in tomas:
        antes = pal[i - 1]["b"] - 0.05 if i else 0
        a = punto_silencio(db, antes, pal[i]["a"] + 0.05) if i else 0.0
        b = punto_silencio(db, pal[j - 1]["b"] - 0.05, pal[j]["a"] + 0.05)
        cortes.append([a, b, "toma repetida: " + " ".join(p["t"] for p in pal[i:j])])
        fuera.update(range(i, j))
    for k, p in enumerate(pal):
        if norm(p["t"]) in HESITA and k not in fuera:
            a = punto_silencio(db, pal[k - 1]["b"] - 0.05 if k else 0, p["a"] + 0.05)
            b = punto_silencio(db, p["b"] - 0.05, pal[k + 1]["a"] + 0.05 if k + 1 < len(pal) else total)
            cortes.append([a, b, "duda: " + p["t"]]); fuera.add(k)
    for a, b in tramos(db < umbral):
        borde = a <= PASO or b >= total - 2 * PASO
        if b - a > o.silencio or (borde and b - a > MARGEN):
            ini, fin = (0 if a <= PASO else a + MARGEN), (total if b >= total - 2 * PASO else b - MARGEN)
            # nunca cortar una palabra que se conserva
            dentro = [p["t"] for k, p in enumerate(pal) if k not in fuera and ini < (p["a"] + p["b"]) / 2 < fin]
            if dentro:
                avisos.append(f"silencio {a:.2f}-{b:.2f} NO cortado: puede contener {dentro}")
            elif fin > ini:
                cortes.append([ini, fin, "silencio"])

    cortes.sort()
    segs, t = [], 0.0
    for a, b, _ in cortes:
        if a - t > 0.05:
            segs.append([t, a])
        t = max(t, b)
    if total - t > 0.05:
        segs.append([t, total])

    # comprobación: cada palabra conservada cae en un segmento; cada raccord está en zona baja
    for k, p in enumerate(pal):
        c = (p["a"] + p["b"]) / 2
        if k not in fuera and not any(a <= c <= b for a, b in segs):
            avisos.append(f"palabra perdida: {p['t']} ({p['a']:.2f})")
    for x in sorted({round(v, 3) for s in segs for v in s if 0.02 < v < total - 0.05}):
        nivel = db[min(len(db) - 1, int(x / PASO))]
        if nivel > umbral + 3:
            avisos.append(f"corte con voz en {x:.2f}s ({nivel:.0f} dB): escuchar")

    json.dump({"video": os.path.abspath(o.video), "segmentos": [[round(a, 3), round(b, 3)] for a, b in segs],
               "palabras": [p for k, p in enumerate(pal) if k not in fuera], "claves": [], "titulos": [], "zooms": [],
               "cortes": [[round(a, 3), round(b, 3), m] for a, b, m in cortes], "avisos": avisos},
              open(o.salida, "w"), ensure_ascii=False, indent=1)
    print(f"{total:.1f}s -> {sum(b - a for a, b in segs):.1f}s · {len(cortes)} cortes · {len(avisos)} avisos")
    for a, b, m in cortes: print(f"  - {a:.2f}-{b:.2f} {m}")
    for v in avisos: print("  ! " + v)
    print(" ".join(p["t"] for k, p in enumerate(pal) if k not in fuera))


if __name__ == "__main__":
    main()
