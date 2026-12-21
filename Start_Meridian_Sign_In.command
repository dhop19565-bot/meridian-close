#!/bin/zsh
# Meridian with sign-in, on this computer only. The first run asks for a password. Records are kept in "Meridian data" in the home folder.
set -eu
cd "$(dirname "$0")"
export PATH="$PATH:/usr/local/bin:/opt/homebrew/bin"
if ! command -v node >/dev/null || [ "$(node -p 'parseInt(process.versions.node)')" -lt 24 ]; then
  echo 'Install Node.js 24 or later from https://nodejs.org, then try again.'
  exit 1
fi
export MERIDIAN_HOME="${MERIDIAN_HOME:-$HOME/Meridian data}"
mkdir -p "$MERIDIAN_HOME"
export MERIDIAN_ACCESS_FILE="$MERIDIAN_HOME/access.json"
node sign-in-setup.cjs
echo 'Keep this window open while you use Meridian. Press Control-C to stop it.'
command -v open >/dev/null && (sleep 2; open http://127.0.0.1:4873) &
node worker.cjs
