#!/usr/bin/env bash
# Сборка и снимки приложения для iPhone. Работает на любом Mac: GitHub, Codemagic
set -eo pipefail
cd "$(dirname "$0")"

X=$(ls -d /Applications/Xcode_26*.app 2>/dev/null | grep -vi beta | sort -V | tail -1 || true); [ -n "$X" ] && sudo xcode-select -s "$X"; xcodebuild -version; xcrun simctl list runtimes | tail -5

npm i --no-audit --no-fund && bash www.sh

npx cap add ios && npx cap sync ios

# Иконка, заставка, настройки
cp assets/icon.png ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png
for f in ios/App/App/Assets.xcassets/Splash.imageset/*.png; do cp assets/splash.png "$f"; done
gem list -i xcodeproj >/dev/null || gem install xcodeproj --no-document
ruby setup-ios.rb

# Сборка для виртуального iPhone
W=$(ls -d ios/App/App.xcworkspace 2>/dev/null || true); [ -n "$W" ] && T="-workspace $W" || T="-project ios/App/App.xcodeproj"
xcodebuild $T -scheme App -configuration Release -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath dd CODE_SIGNING_ALLOWED=NO build 2>&1 | grep -E 'error:|warning: .*(deprecated|privacy)|BUILD|\*\*' | tail -30
test -d dd/Build/Products/Release-iphonesimulator/App.app

# Запуск и снимки
D=$(xcrun simctl list devices available | grep -E 'iPhone 1[67] Pro Max|iPhone 17 Pro|iPhone 1[67]' | head -1 | grep -oE '[0-9A-F-]{36}'); echo "Устройство $D"; xcrun simctl boot "$D"; xcrun simctl bootstatus "$D"
xcrun simctl install "$D" dd/Build/Products/Release-iphonesimulator/App.app; mkdir -p shots
for l in ru lv en; do xcrun simctl launch --terminate-running-process "$D" lv.shpritz.app -AppleLanguages "($l)" -AppleLocale "${l}_LV"; sleep 2; [ $l = ru ] && xcrun simctl io "$D" screenshot shots/splash.png; sleep 14; xcrun simctl io "$D" screenshot shots/$l.png; done
xcrun simctl spawn "$D" log show --last 2m --predicate 'process == "App"' --style compact 2>/dev/null | grep -iE 'JS error|⚡️.*rror|crash' | head -20 || true
