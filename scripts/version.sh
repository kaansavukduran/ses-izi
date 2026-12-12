#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
case "$1" in 1.[0-9]) ;; *) echo "Expected 1.x"; exit 1;; esac
prev=$(node -p 'require("./package.json").version.split(".").slice(0,2).join(".")')
[ "$1" = "$prev" ] && exit 0
[ "${1#1.}" -gt "${prev#1.}" ] || exit 1
sed -i "s/SesIzi-$prev-/SesIzi-$1-/g; s/Version: $prev.0/Version: $1.0/; s/Sesİzi $prev/Sesİzi $1/g" build.sh linux/*.sh android/package.sh OKU.txt README.md app.html
sed -i "s/versionCode=\"[0-9]*\"/versionCode=\"1${1#1.}\"/;s/versionName=\"$prev.0\"/versionName=\"$1.0\"/" android/AndroidManifest.xml
npm pkg set version="$1.0"
npm install --package-lock-only --offline --no-audit --no-fund
