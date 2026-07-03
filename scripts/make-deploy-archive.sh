#!/usr/bin/env bash
# Reliable deploy archive — avoids locked showcase PNGs on Windows.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAGE="${TMPDIR:-/tmp}/spartdata-stage-$$"
ARCHIVE="${1:-${TMPDIR:-/tmp}/spartdata-web.tgz}"

rm -rf "$STAGE"
mkdir -p "$STAGE"
rsync -a \
  --exclude node_modules \
  --exclude .next \
  --exclude .git \
  "$ROOT/" "$STAGE/"

tar -czf "$ARCHIVE" -C "$STAGE" .
rm -rf "$STAGE"
echo "archive: $ARCHIVE ($(du -h "$ARCHIVE" | cut -f1))"
