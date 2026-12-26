#!/usr/bin/env bash
# Signs the release APK: android/sign.sh <unsigned.apk> <signed.apk>. Needs a JDK. GitHub builds the unsigned file (the "Android" artifact of the Apps run).
# Put the signed one on a branch named signed-apk as SlideBeta-Android.apk before pushing a version tag; the release picks it up from there.
# Android accepts an update only when it is signed with the same key, so keep the key folder safe and never commit it.
set -euo pipefail
KEYS="${SLIDEBETA_KEYS:-$HOME/.slidebeta-keys}"; LIB="${TMPDIR:-/tmp}/apksig-9.5.3.jar"
[[ -f "$LIB" ]] || curl -fsSL -o "$LIB" https://dl.google.com/dl/android/maven2/com/android/tools/build/apksig/9.5.3/apksig-9.5.3.jar
if [[ ! -f "$KEYS/android.p12" ]]; then
  (umask 077; mkdir -p "$KEYS"; openssl rand -hex 24 > "$KEYS/android.pass")
  keytool -genkeypair -keystore "$KEYS/android.p12" -storetype PKCS12 -storepass:file "$KEYS/android.pass" -alias slidebeta -keyalg RSA -keysize 3072 -validity 12000 -dname "CN=SlideBeta" 2>/dev/null
  chmod 600 "$KEYS/android.p12"; echo "Made a new signing key in $KEYS. Back it up."
fi
java -cp "$LIB" "$(dirname "$0")/Sign.java" "$KEYS/android.p12" "$KEYS/android.pass" "$1" "$2"
