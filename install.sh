#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

npm install
chmod +x node_modules/.bin/vite node_modules/vite/bin/vite.js 2>/dev/null || true
chmod +x install.sh start.sh

echo "Installation terminee."
echo "Lancez ensuite ./start.sh"
