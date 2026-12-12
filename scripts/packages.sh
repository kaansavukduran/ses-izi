#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
v=$(node -p 'require("./package.json").version.split(".").slice(0,2).join(".")')
sh build.sh
go vet ./...
sh linux/package.sh
sh linux/verify.sh
sh android/package.sh
cd dist
base="SesIzi-$v"
cp SesIzi.html "$base.html"
zip -qj "$base-Windows-x64.zip" "$base-Windows-x64.exe" SesIzi.html ../OKU.txt
python - "$base" <<'PY'
import sys,zipfile
from pathlib import Path
v=sys.argv[1]
data=Path('SesIzi.html').read_bytes()
assert data in Path(v+'-Windows-x64.exe').read_bytes()
with zipfile.ZipFile(v+'-Android.apk') as z:
 assert z.read('assets/SesIzi.html')==data and z.testzip() is None
with zipfile.ZipFile(v+'-Windows-x64.zip') as z:
 assert z.testzip() is None and z.read('SesIzi.html')==data
print('APK, EXE and ZIP contents match')
PY
sha256sum "$base"-Android.apk "$base"-Linux-x86_64.AppImage "$base"-Linux-x86_64.deb "$base"-Windows-x64.zip "$base".html > "SHA256SUMS-$v.txt"
sha256sum -c "SHA256SUMS-$v.txt"
