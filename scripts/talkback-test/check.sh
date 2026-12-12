#!/bin/bash
# Never run on a personal device. Only the clean smoke AVD created by this job.
set -eu
test "${GITHUB_ACTIONS:-}" = true
test "$(adb shell getprop ro.kernel.qemu)" = 1 || test "$(adb shell getprop ro.boot.qemu)" = 1
adb emu avd name | grep -qw smoke
cd "$(dirname "$0")"
bt="$ANDROID_HOME/build-tools/35.0.0"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
mkdir -p classes
"$bt/aapt2" compile --dir res -o res.zip
"$bt/aapt2" link -I "$platform" --manifest AndroidManifest.xml -o test.apk res.zip
javac --release 8 -classpath "$platform" -d classes Probe.java Ready.java
jar cf classes.jar -C classes .
"$bt/d8" --lib "$platform" --min-api 30 --output . classes.jar
zip -q test.apk classes.dex
keytool -genkeypair -alias emulator -keystore test.p12 -storepass temporary -keyalg RSA -validity 1 -dname "CN=Emulator test"
"$bt/apksigner" sign --ks test.p12 --ks-pass pass:temporary test.apk
adb install test.apk
engine=test.sesizi.speech
reader=com.google.android.marvin.talkback
service="$reader/com.google.android.marvin.talkback.TalkBackService"
adb shell settings --user 0 put secure tts_default_synth "$engine"
adb shell am start -W -n "$engine/.Ready"
sleep 4
adb shell input keyevent BACK
adb shell settings put secure enabled_accessibility_services "$service"
adb shell settings put secure accessibility_enabled 1
sleep 10
adb shell dumpsys accessibility | grep -i talkback
adb shell input keyevent BACK
adb shell input keyevent BACK
adb shell am force-stop com.kaansavukduran.sesizi
adb shell am start -W -n com.kaansavukduran.sesizi/.MainActivity
sleep 6
for i in {1..9}; do
    adb shell input keyevent TAB
    sleep 1
done
# Touch exploration next-item gestures, in addition to hardware keyboard traversal.
for i in {1..8}; do
    adb shell input swipe 100 800 720 800 120
    sleep 1
done
adb logcat -d -s SesIziCI:I > assertions
if ! grep -q OPEN_OK assertions || ! grep -q CSV_OK assertions; then
    echo "::error::$(adb logcat -d -s TextToSpeech:I SesIziCI:I | tail -c 1100 | tr '\n' ' ')"
    echo "::error::$(adb shell dumpsys accessibility | grep -iE 'boundServices|TalkBackService|bindingServices' | head -c 700 | tr '\n' ' ')"
    echo "::error::TalkBack focus verification incomplete. Open $(grep -c OPEN_OK assertions) CSV $(grep -c CSV_OK assertions) engine $(adb shell pidof "$engine" || true) reader $(adb shell pidof "$reader" || true) active $(adb shell dumpsys window | grep -m1 mCurrentFocus)"
    exit 1
fi
echo "::notice::TalkBack requested both file-open and CSV labels from the emulator test synthesizer."
