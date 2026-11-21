#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
port="${1:-8000}"
echo "Gargalab · abra http://127.0.0.1:$port no navegador. Ctrl+C encerra."
exec python3 -m http.server "$port" --bind 127.0.0.1
