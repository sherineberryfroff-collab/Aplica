#!/usr/bin/env python3
"""Recorta a la persona fotograma a fotograma, para poder poner títulos y tarjetas DETRÁS de ella.

Uso: python3 scripts/recorte.py base.mp4 CARPETA --modelo selfie.tflite [--solo 0,60]
Solo separa a Sherine del fondo: no inventa ni modifica nada de su imagen.
Modelo (Google MediaPipe): storage.googleapis.com/mediapipe-models/image_segmenter/
  selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite
"""
import argparse, os
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks import python as tp
from mediapipe.tasks.python import vision


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("carpeta"); ap.add_argument("--modelo", required=True); ap.add_argument("--solo")
    ap.add_argument("--tramos", help="fotogramas a recortar: 0-120,350-430")
    o = ap.parse_args(); os.makedirs(o.carpeta, exist_ok=True)
    solo = {int(x) for x in o.solo.split(",")} if o.solo else None
    if o.tramos: solo = {n for r in o.tramos.split(",") for n in range(int(r.split("-")[0]), int(r.split("-")[1]) + 1)}
    seg = vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
        base_options=tp.BaseOptions(model_asset_path=o.modelo), output_confidence_masks=True))
    cap, i, previa = cv2.VideoCapture(o.video), 0, None
    ult = -9
    def guarda(img, m, n):
        # borde fino (pelo): filtro guiado por la propia imagen
        g = cv2.resize(img, (540, 960), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
        a = cv2.ximgproc.guidedFilter(g, cv2.resize(m, (540, 960)), 7, 1e-4)
        a = np.clip((cv2.resize(a, (img.shape[1], img.shape[0])) - 0.42) / 0.5, 0, 1)
        cv2.imwrite(os.path.join(o.carpeta, f"p{n:05d}.webp"), np.dstack([img, (a * 255).astype(np.uint8)]), [cv2.IMWRITE_WEBP_QUALITY, 90])
    with ThreadPoolExecutor(3) as ex:
        cola = []
        while True:
            ok, img = cap.read()
            if not ok: break
            if solo is None or i in solo:
                # recorte cuadrado de la parte de arriba (cabeza y hombros) = más detalle en el pelo
                h, w = img.shape[:2]
                def confianza(z):
                    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=cv2.cvtColor(z, cv2.COLOR_BGR2RGB).copy()))
                    return cv2.resize(1 - np.squeeze(r.confidence_masks[0].numpy_view()), (z.shape[1], z.shape[0]))
                m = np.zeros((h, w), np.float32); y0 = int(h * 0.2)
                m[h - w:] = confianza(img[h - w:]); arriba = confianza(img[y0:y0 + w])
                k = h - w - y0                       # solape con transición suave
                peso = np.clip((np.arange(w) - k) / (w - k), 0, 1)[:, None].astype(np.float32)
                m[y0:y0 + w] = arriba * (1 - peso) + m[y0:y0 + w] * peso
                if previa is not None and ult == i - 1 and np.abs(m - previa).mean() < 0.03: m = 0.7 * m + 0.3 * previa
                previa, ult = m, i; cola.append(ex.submit(guarda, img, m, i))
                if len(cola) > 24: cola.pop(0).result()
            i += 1
        for c in cola: c.result()
    print(f"OK {i} fotogramas")


if __name__ == "__main__":
    main()
