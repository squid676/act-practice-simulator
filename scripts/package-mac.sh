#!/bin/sh
# Builds release/Test Day Practice Simulator.app from the Electron copy in node_modules.
# (electron-packager exits early without an error under newer Node versions, so the bundle is assembled directly.)
set -e
cd "$(dirname "$0")/.."

NAME="Test Day Practice Simulator"
APP="release/$NAME.app"
R="$APP/Contents/Resources"
P="$APP/Contents/Info.plist"
V=$(node -p "require('./package.json').version")

npx vite build
rm -rf release
mkdir -p release
ditto node_modules/electron/dist/Electron.app "$APP"
rm -f "$R/default_app.asar"
mkdir -p "$R/app"
cp package.json "$R/app/"
ditto electron "$R/app/electron"
ditto dist "$R/app/dist"

/usr/libexec/PlistBuddy -c "Set :CFBundleName $NAME" "$P"
/usr/libexec/PlistBuddy -c "Set :CFBundleDisplayName $NAME" "$P"
/usr/libexec/PlistBuddy -c "Set :CFBundleIdentifier com.local.testdaypracticesimulator" "$P"
/usr/libexec/PlistBuddy -c "Set :CFBundleShortVersionString $V" "$P"
/usr/libexec/PlistBuddy -c "Set :CFBundleVersion $V" "$P"

# Re-sign ad hoc so macOS accepts the modified bundle.
codesign --force --deep --sign - "$APP"
codesign --verify --deep "$APP"
echo "Built $APP"
