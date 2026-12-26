#!/usr/bin/env bash
# Builds dist/SlideBeta.dmg: a native Swift/WebKit app for Apple Silicon and Intel. Needs Xcode or its command line tools.
#   SIGN_ID="Developer ID Application: …"  sign with a real certificate (default: ad-hoc)
#   APP_ONLY=<folder>                      only build the .app there, with the self-test hooks (used by tests/mac/run.sh)
set -euo pipefail
[[ "$(uname -s)" == "Darwin" ]] || { echo "SlideBeta.dmg must be built on macOS." >&2; exit 1; }
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; MAC="$ROOT/desktop/mac"; DIST="$ROOT/dist"
VERSION="$(sed -n 's/^  "version": "\(.*\)",$/\1/p' "$ROOT/package.json")"
WORK="$(mktemp -d)"; MOUNT=""; pids=()
cleanup() { [[ -n "$MOUNT" ]] && hdiutil detach "$MOUNT" -force >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT
mkdir -p "$WORK/stage/.background" "$WORK/AppIcon.iconset"
APP="$WORK/stage/SlideBeta.app"; RES="$APP/Contents/Resources"
mkdir -p "$APP/Contents/MacOS" "$RES/web"

FLAGS=(-O -swift-version 5); ARCHS=(arm64 x86_64)
[[ -n "${APP_ONLY:-}" ]] && { FLAGS=(-Onone -swift-version 5 -D SELFTEST); ARCHS=("$(uname -m)"); }
echo "Compiling (${ARCHS[*]})…"
for arch in "${ARCHS[@]}"; do swiftc "${FLAGS[@]}" -target "$arch-apple-macos12.0" "$MAC/main.swift" -o "$WORK/app-$arch" & pids+=($!); done
swiftc -swift-version 5 "$MAC/art.swift" -o "$WORK/art" & pids+=($!)
for p in "${pids[@]}"; do wait "$p"; done
lipo -create "${ARCHS[@]/#/$WORK/app-}" -output "$APP/Contents/MacOS/SlideBeta"

echo "Assembling…"
cp "$ROOT/index.html" "$ROOT/LICENSE" "$RES/web/"
cp -R "$ROOT/scripts" "$ROOT/styles" "$RES/web/"
# The agent server: code and libraries only, never this machine's data, keys or logs.
[[ -d "$ROOT/mcp-server/node_modules/@modelcontextprotocol" ]] || (cd "$ROOT/mcp-server" && npm ci --omit=dev --no-audit --no-fund)
mkdir -p "$RES/web/mcp-server"
cp "$ROOT/mcp-server/package.json" "$RES/web/mcp-server/"
rsync -a --exclude='*.map' --exclude='*.d.ts' --exclude='*.d.mts' --exclude='*.d.cts' --exclude='.bin' "$ROOT/mcp-server/src" "$ROOT/mcp-server/node_modules" "$RES/web/mcp-server/"
sed "s/VERSION/$VERSION/g" "$MAC/Info.plist" > "$APP/Contents/Info.plist"
plutil -lint -s "$APP/Contents/Info.plist"
printf 'APPL????' > "$APP/Contents/PkgInfo"
"$WORK/art" icon "$WORK/icon.png"
for s in 16 32 128 256 512; do
  sips -z $s $s "$WORK/icon.png" --out "$WORK/AppIcon.iconset/icon_${s}x${s}.png" >/dev/null
  sips -z $((s * 2)) $((s * 2)) "$WORK/icon.png" --out "$WORK/AppIcon.iconset/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$WORK/AppIcon.iconset" -o "$RES/AppIcon.icns"
find "$APP" -name .DS_Store -delete
xattr -cr "$APP"
if [[ -n "${SIGN_ID:-}" ]]; then codesign --force --options runtime --timestamp --sign "$SIGN_ID" "$APP"; else codesign --force --sign - "$APP"; fi
codesign --verify --deep --strict "$APP"
if [[ -n "${APP_ONLY:-}" ]]; then mkdir -p "$APP_ONLY"; rm -rf "$APP_ONLY/SlideBeta.app"; cp -R "$APP" "$APP_ONLY/"; echo "Built $APP_ONLY/SlideBeta.app"; exit 0; fi

echo "Packing disk image…"
mkdir -p "$DIST"
"$WORK/art" dmg "$WORK/bg1.png" 1; "$WORK/art" dmg "$WORK/bg2.png" 2
tiffutil -cathidpicheck "$WORK/bg1.png" "$WORK/bg2.png" -out "$WORK/stage/.background/bg.tiff" 2>/dev/null
ln -s /Applications "$WORK/stage/Applications"
hdiutil create -quiet -volname "SlideBeta" -srcfolder "$WORK/stage" -fs HFS+ -format UDRW -ov "$WORK/rw.dmg"
MOUNT="$(hdiutil attach -readwrite -noverify -noautoopen "$WORK/rw.dmg" | sed -n 's|.*\(/Volumes/.*\)|\1|p' | head -1)"
# The window layout needs Finder; without a desktop session (CI) the image is still valid, just unstyled.
osascript >/dev/null 2>&1 <<OSA || echo "Finder layout skipped."
with timeout of 20 seconds
tell application "Finder" to tell disk "$(basename "$MOUNT")"
  open
  set w to container window
  set current view of w to icon view
  set toolbar visible of w to false
  set statusbar visible of w to false
  set bounds of w to {200, 120, 840, 548}
  set o to icon view options of w
  set arrangement of o to not arranged
  set icon size of o to 112
  set background picture of o to file ".background:bg.tiff"
  set position of item "SlideBeta.app" to {175, 186}
  set position of item "Applications" to {465, 186}
  update without registering applications
  delay 1
  close
end tell
end timeout
OSA
sync
for _ in 1 2 3 4 5; do hdiutil detach "$MOUNT" -quiet && { MOUNT=""; break; } || sleep 1; done
hdiutil convert -quiet "$WORK/rw.dmg" -format UDZO -imagekey zlib-level=9 -ov -o "$DIST/SlideBeta.dmg"
[[ -n "${SIGN_ID:-}" ]] && codesign --force --timestamp --sign "$SIGN_ID" "$DIST/SlideBeta.dmg"
hdiutil verify -quiet "$DIST/SlideBeta.dmg"
echo "Built $DIST/SlideBeta.dmg ($(du -h "$DIST/SlideBeta.dmg" | cut -f1 | tr -d ' '), v$VERSION)"
