#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
build=$(mktemp -d)
bundle="$build/SAMROS.app"
contents="$bundle/Contents"
mkdir -p "$contents/MacOS" "$contents/Resources/app" "$build/Sam.iconset"
swiftc desktop/main.swift -framework WebKit -framework Cocoa -o "$contents/MacOS/SAMROS"
sips -s format png -Z 900 docs/bots/symbol.svg --out "$build/symbol.png" >/dev/null
swift desktop/icon.swift "$build/icon.png" "$build/symbol.png"
for n in 16 32 128 256 512; do
    sips -z "$n" "$n" "$build/icon.png" --out "$build/Sam.iconset/icon_${n}x${n}.png" >/dev/null
    sips -z "$((2*n))" "$((2*n))" "$build/icon.png" --out "$build/Sam.iconset/icon_${n}x${n}@2x.png" >/dev/null
done
iconutil -c icns "$build/Sam.iconset" -o "$contents/Resources/Sam.icns"
cp -R docs kit "$contents/Resources/app/"
cp studio.py serve.py control.py bridge.py connectors.py runtime.py hermes_runner.py mcp_runner.py mcp_library.py creator_tools.py connect_google.py requirements-connectors.txt LICENSE README.md "$contents/Resources/app/"
cat >"$contents/Info.plist" <<'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleName</key><string>SAMROS</string>
<key>CFBundleIdentifier</key><string>si.samros.studio</string>
<key>CFBundleExecutable</key><string>SAMROS</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>0.3.0</string>
<key>CFBundleVersion</key><string>3</string>
<key>CFBundleIconFile</key><string>Sam</string>
<key>NSHighResolutionCapable</key><true/>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
EOF
codesign --force --sign - "$bundle"
codesign --verify --deep --strict "$bundle"
ditto -c -k --keepParent "$bundle" "$build/SAMROS-Mac.zip"
echo "$build"
