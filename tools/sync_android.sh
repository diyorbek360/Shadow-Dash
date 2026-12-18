#!/bin/sh
# Copies the web game into the Android project assets.
cd "$(dirname "$0")/.." || exit 1
W=android/app/src/main/assets/www
rm -rf "$W" && mkdir -p "$W" && cp -r web/index.html web/src web/assets "$W/"
echo "synced to $W"
