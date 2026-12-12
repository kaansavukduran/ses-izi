#!/bin/sh
# Launcher integration check. The browser stand-in verifies the URL and payload.
set -eu
cd "$(dirname "$0")/.."
base="$PWD/dist/SesIzi-1.6-Linux-x86_64"
target=$(mktemp -d)
export XDG_CACHE_HOME="$target/cache"
export PATH="$target:$PATH"
cat > "$target/google-chrome-stable" <<'SH'
#!/bin/sh
set -eu
case "$1" in --app=file://*) printf '%s\n' "${1#--app=file://}" > "$XDG_CACHE_HOME/current";; *) exit 2;; esac
SH
chmod +x "$target/google-chrome-stable"
dpkg-deb -x "$base.deb" "$target/installed"
"$target/installed/usr/bin/sesizi"
cmp dist/SesIzi.html "$(cat "$XDG_CACHE_HOME/current")"
echo "DEB launcher payload OK"
mv "$XDG_CACHE_HOME/current" "$target/deb.path"
"$base.AppImage" --appimage-extract-and-run
cmp dist/SesIzi.html "$(cat "$XDG_CACHE_HOME/current")"
echo "AppImage launcher payload OK"
