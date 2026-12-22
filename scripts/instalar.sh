#!/usr/bin/env bash
# Instala lo que necesitan derush.py y subtitular.py (unos 8 GB, varios minutos la primera vez).
# Uso: bash scripts/instalar.sh [CARPETA]   (por defecto ~/.montaje)
# Necesita que la red permita pypi.org y openaipublic.azureedge.net (modelo Whisper).
set -euo pipefail
D="${1:-$HOME/.montaje}"; mkdir -p "$D/models"
[ -x "$D/venv/bin/python" ] || python3 -m venv "$D/venv"
"$D/venv/bin/pip" install -q numpy pillow openai-whisper
"$D/venv/bin/python" -c "import whisper,sys; whisper._download(whisper._MODELS['medium'], sys.argv[1], False)" "$D/models"
echo "Listo. Python: $D/venv/bin/python · Modelo: $D/models/medium.pt"
