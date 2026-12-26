# Motor vlog (en pruebas, sin OK de Sherine todavía)
Carpeta de trabajo con `raw/NNNN.mp4` (o `graded/` con el LUT, misma duración), `seg/`, `pub/` (fuentes de marca, sherine_limpia.png, durian.mp4) y `face_NNNN.json` (aquí en datos/).
1. `faces.py NNNN…` sigue la cara · `mate.py` recorta foto.png (BiRefNet) en pub/sherine_limpia.png.
2. `base.py montaje.json pub/base.mp4 1080` corta, encuadra a 9:16, une, hace audio.wav y props.json. Para el LUT: `"fuente": "graded"` en montaje.json.
3. `node animacion/render.mjs props.json v.mp4 pub` pinta las capas (`animacion/src/Vlog.jsx`), y ffmpeg une audio.wav.
