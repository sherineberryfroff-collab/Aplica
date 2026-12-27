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

## Recursos de Sherine (stickers) y reglas del 27/12/2026
- Originales, piezas recortadas y pegatinas listas (borde blanco) solo en `/mnt/project-files/editor/vlog/recursos/` (`originales`, `piezas`, `pegatinas`): son imágenes de terceros y este repo es público, no subirlas aquí. Copiar `pegatinas/` a `pub/rec/`.
- `tools/recortes.py [grupos]` recorta las láminas. Letras 3D: `abc_X.png` (sin V; C y Q con el hueco sucio). Pegatinas con `pega(img,desde,hasta,x,y,alto)` en `capas.py`; `anima`: `cuelga` (bolsas de suero), `rombo` (Sims), `tiembla`. Palabra en 3D: capa `letras3d`.
- Dos fuentes combinadas: siempre en la misma línea y entrando a la vez (`Linea` en `Vlog.jsx`, ajusta sola el tamaño a 800 px).
- Zonas seguras (1080x1920): textos y tarjetas entre y=270 y y=1500, x=60 a 940; subtítulos en y=1375. Tarjeta « recherché » centrada (540, 780).

## v10 (27/12/2026): collage, memes dentro de la escena y pinzas
Orden: `FX=fx30 montar.py` -> `cabezas.py VIDEO` (coronillas en la cocina) -> `terminar.py VIDEO` (capas -> `dentro.py` -> Remotion -> sonido).
- `dentro.py`: mete los memes detrás de las personas (silueta mediapipe + filtro guiado), con sombra y pegados al fondo si la cámara se mueve (`sigue=1`). Se colocan con `mete(plano,img,x,y,alto,d=...)` en `capas.py`: x,y = centro de la base (balda, poste, encimera). Prueba rápida: `dentro.py VIDEO 425,1050` -> /tmp/dentro_NNNN.jpg. Lee `nat/`, escribe `pub/`.
- `cabezas.py` + capa `rombos`: rombo de los Sims sobre cada persona en todos los planos de cocina. Es el único elemento de los Sims que se queda.
- Tarjetas con `pinza=[PZ(img,x%,y,alto,giro)]`. Dibujos blancos a mano: `dibuja(...)`. Etiqueta pastel `[texto]`: capa `etiqueta`.
- « mission durian »: collage (`Foto`): fondo de durians (`pub/pila.jpg`), papel roto, polaroid, cámara con pantalla y medio durian, todo recortado de sus vídeos.
- Letras 3D recoloreadas a la paleta: `pal_X.png` (mantequilla, salvia, madera, crema).
- Título de apertura de las pruebas: sticker troquelado (`titulosticker` en `capas.py`, `TituloSticker` en `Vlog.jsx`), nunca nota de papel (Sherine, 27/12/2026). Sin tapar la boca: y=520 si abre con tráfico, y=1262 si abre en la cocina; se va a los 2 s.
- En `vlog.json` el `*` que destaca una palabra va siempre al final de la línea.
- Final 4K 60: `cuatrok.py VIDEO` (antes, una vez, `colorear.py 2160_60` y `fx.py 2160 60`). Se puede reanudar.
- Aperturas aprobadas (27/12/2026; sustituyen al sticker y a la nota de papel): `cuentas` (principal), `nota` (prueba 1, los subtítulos se escriben dentro), `ventana` (prueba 2), `tareas` (prueba 3). `fuentes` y `camara` quedan como alternativas no elegidas. Se eligen en `capas.py`; componentes en `Vlog.jsx`. Las cuentas no tienen acentos. Copiar las fuentes nuevas de `marca/fuentes` y `cuenta_00..25.png` a `pub/`.
- « mission durian »: intro de plató (`intro_show.py plato`, golpe a 1,0 s del archivo; en `capas.py` empieza 1 s antes del corte) y ella bailando con los golpes (`baila` en `Foto`). `sonido.py VIDEO` rehace solo el sonido de un final. `portada.py`: portadas con cuentas de letras.
