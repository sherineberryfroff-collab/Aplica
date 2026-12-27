# Motor vlog (en pruebas, sin OK de Sherine todavía)
Carpeta de trabajo con `raw/NNNN.mp4` (o `graded/` con el LUT, misma duración), `seg/`, `pub/` (fuentes de marca, sherine_limpia.png, durian.mp4) y `face_NNNN.json` (aquí en datos/).
1. `faces.py NNNN…` sigue la cara · `mate.py` recorta foto.png (BiRefNet) en pub/sherine_limpia.png.
2. `base.py montaje.json pub/base.mp4 1080` corta, encuadra a 9:16, une, hace audio.wav y props.json. Para el LUT: `"fuente": "graded"` en montaje.json.
3. `node animacion/render.mjs props.json v.mp4 pub` pinta las capas (`animacion/src/Vlog.jsx`), y ffmpeg une audio.wav.
4. Montaje limpio (lo primero que revisa Sherine): `montaje_limpio.json`, `SFX=sfx_limpio.json`, y `"limpio": true` en el props.
5. Copia para color: `FPS=60 DIEZ=1 SFX=sfx_limpio.json PROPS=pm.json AUDIO=audio_m.wav base.py montaje_limpio.json maestro.mp4 2160` (HEVC 10 bits, sin barridos). Cuando vuelva con LUT, va como `base` en el render con los tiempos de pm.json.

## Sistema actual (27/12/2026): un banco de planos que se colorea una sola vez
`vlog.json` = todos los planos (`planos`) y el orden de cada vídeo (`videos`, FR y ES, principal y 3 pruebas). `z` es el zoom sobre el plano abierto (1 = todo el fondo posible).
Límite de la carpeta del proyecto: 500 MiB por archivo; con `CRF=14.5` delante, banco.py pesa menos. El audio del banco: `audio_banco.py`.
1. `banco.py 1080 30 banco30.mp4` (borrador) y `banco.py 2160 60 banco60.mp4 10` (HEVC 10 bits, lo que Sherine colorea). Guarda `tomas.json` con el segundo de cada plano.
2. `montar.py VIDEO banco.mp4 banco_1080_30/tomas.json 1080 30 salida.mp4`. Con el color puesto: mismo comando con su archivo y `banco_2160_60/tomas.json`, 2160 y 60. El sonido sale siempre de `raw/`.

## Color de Sherine
`hacer_cube.py sin.mp4 con.mov tiempos.json lut/sherine.cube` saca su LUT comparando el mismo corte con y sin color (se comprueba con `sacar_lut.py`). `color.json` ajusta cada clip (luces, luz general, piel). `color.py fotos` crea los LUT y una comparación, `colorear.py 2160_60 banco60_nat.mp4` los aplica al banco. Después, `montar.py` como siempre.

## Capas (subtítulos, título, cristal, sonidos)
Monta los ocho con `banco30_nat.mp4` en `nat/`, enlázalos en `pub/` y lanza `terminar.py VIDEO`: `capas.py` decide qué lleva cada vídeo según sus planos e idioma, Remotion lo pinta (`Vlog.jsx`) y se mezclan los efectos. Sale `fin/VIDEO.mp4`.

## Lluvia con gotas y fruta que brilla
`mascaras.py` (SAM 2.1 small en onnx, de onnx-community, en `sam/`) saca las máscaras de ella y del durián (copia en `datos/masc/*.npz`). `fx.py 1080 30 banco30_nat.mp4 banco_1080_30/tomas.json fx30` pinta la lluvia (la del reel de Bali en enero, detrás y delante de ella) y la luz de la fruta. `FX=fx30 montar.py ...` usa esas tomas. Color de acento: butter `#F8E7A6` (verde pastel de reserva `#CFE3B4`, clave `acento` del props).

## Tipografía y capas (27/12/2026, referencia de Sherine)
Títulos: Pinyon Script sobre Playfair Display (marca/fuentes), línea pequeña en Poppins. Subtítulos en Poppins; la palabra destacada combina fuentes por turnos (`Destaca`). `caos` = planos reales de tráfico que se amontonan (`pub/caos/1..8.mp4`, copia en project-files/editor/vlog/pub). `foto` = « mission durian ». `objeto` = `pub/cafe.png` y `pub/redbull.png` recortados: si no existen, no salen.
