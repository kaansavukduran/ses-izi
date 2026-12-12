#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
node build.mjs
out=dist/SesIzi-1.6-Linux-x86_64
dir=build/linux
mkdir -p "$dir"
stage=$(mktemp -d "$dir/pkg.XXXXXXXX")
app="$stage/SesIzi.AppDir"
deb="$stage/debian"
mkdir -p "$app" "$deb/DEBIAN" "$deb/usr/bin" "$deb/usr/share/applications" "$deb/usr/share/icons/hicolor/256x256/apps"
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -buildvcs=false -trimpath -ldflags="-s -w" -o "$app/AppRun" .
install -m644 linux/sesizi.desktop assets/sesizi.png "$app/"
ln -s AppRun "$app/sesizi"
ln -s sesizi.png "$app/.DirIcon"
install -m755 "$app/AppRun" "$deb/usr/bin/sesizi"
install -m644 linux/sesizi.desktop "$deb/usr/share/applications/"
install -m644 assets/sesizi.png "$deb/usr/share/icons/hicolor/256x256/apps/"
cat > "$deb/DEBIAN/control" <<'CONTROL'
Package: sesizi
Version: 1.6.0
Section: sound
Priority: optional
Architecture: amd64
Maintainer: SesIzi <77486300+kaansavukduran@users.noreply.github.com>
Depends: chromium | chromium-browser | google-chrome-stable | microsoft-edge-stable | brave-browser
Description: Offline analysis of audio changes in local recordings
CONTROL
chmod 755 "$app" "$app/AppRun"
find "$deb" -type d -exec chmod 755 {} +
dpkg-deb --root-owner-group --build "$deb" "$out.deb"
ARCH=x86_64 "${APPIMAGETOOL:-appimagetool}" --runtime-file "${APPIMAGE_RUNTIME:?set APPIMAGE_RUNTIME}" --mksquashfs-opt -processors --mksquashfs-opt 2 "$app" "$out.AppImage"
chmod +x "$out.AppImage"
