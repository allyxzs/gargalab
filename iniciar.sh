#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
port="${1:-8000}"
case "$port" in
  ''|*[!0-9]*)
    echo "Gargalab · porta inválida: '$port'. Use um número de 1 a 65535, ex.: bash iniciar.sh 8080" >&2
    exit 2
    ;;
esac
if [ "$port" -lt 1 ] || [ "$port" -gt 65535 ]; then
  echo "Gargalab · porta fora do intervalo: $port. Use um número de 1 a 65535." >&2
  exit 2
fi
echo "Gargalab · abra http://127.0.0.1:$port no navegador. Ctrl+C encerra."
exec python3 -m http.server "$port" --bind 127.0.0.1
