#!/usr/bin/env bash
# Generates PNG app icons from public/favicon.svg using macOS `sips` + `qlmanage`.
# Run once after cloning, or whenever the icon changes.
set -euo pipefail

cd "$(dirname "$0")/.."

SRC="public/favicon.svg"
TMP_DIR="$(mktemp -d)"

if ! command -v rsvg-convert >/dev/null 2>&1; then
  echo "Installing librsvg via Homebrew (one-time)…"
  brew install librsvg
fi

for SIZE in 192 512 180; do
  OUT="public/pwa-${SIZE}x${SIZE}.png"
  if [ "$SIZE" = "180" ]; then OUT="public/apple-touch-icon.png"; fi
  rsvg-convert -w "$SIZE" -h "$SIZE" "$SRC" -o "$OUT"
  echo "✓ $OUT"
done

rm -rf "$TMP_DIR"
echo "Done."
