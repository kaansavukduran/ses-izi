#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
sdk=${ANDROID_HOME:-"$HOME/Android/Sdk"}
bt=${BUILD_TOOLS:-"$sdk/build-tools/35.0.0"}
platform=${ANDROID_JAR:-"$sdk/platforms/android-35/android.jar"}
: "${SESIZI_KEYSTORE:?Set private keystore path outside this repository}"
: "${SESIZI_PASSWORD_FILE:?Set keystore password file outside this repository}"
node build.mjs
mkdir -p build
work=$(mktemp -d "$PWD/build/apk.XXXXXXXX")
mkdir -p "$work/assets" "$work/res/drawable" "$work/classes" "$work/dex"
cp dist/SesIzi.html "$work/assets/"
cp -r android/res/values "$work/res/"
cp assets/sesizi.png "$work/res/drawable/icon.png"
"$bt/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$bt/aapt2" link -I "$platform" --manifest android/AndroidManifest.xml -A "$work/assets" -o "$work/app.apk" "$work/res.zip"
javac --release 8 -encoding UTF-8 -classpath "$platform" -d "$work/classes" android/src/MainActivity.java
jar cf "$work/classes.jar" -C "$work/classes" .
"$bt/d8" --lib "$platform" --min-api 26 --output "$work/dex" "$work/classes.jar"
(cd "$work/dex" && zip -q "$work/app.apk" classes.dex)
"$bt/zipalign" -f -p 4 "$work/app.apk" "$work/aligned.apk"
apk=dist/SesIzi-1.1-Android.apk
"$bt/apksigner" sign --ks "$SESIZI_KEYSTORE" --ks-pass "file:$SESIZI_PASSWORD_FILE" --ks-key-alias sesizi --out "$apk" "$work/aligned.apk"
"$bt/apksigner" verify --verbose --print-certs "$apk"
"$bt/zipalign" -c 4 "$apk"
"$bt/aapt" dump badging "$apk" | head -10
