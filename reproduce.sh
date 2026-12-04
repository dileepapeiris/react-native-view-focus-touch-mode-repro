#!/bin/bash
# Builds and installs the release APK on the attached emulator, then runs both flows with screenshots.
# Usage: ./reproduce.sh [arm64-v8a|x86_64]
set -eu
cd "$(dirname "$0")"
ABI=${1:-arm64-v8a}
(cd ReproducerApp && yarn install --frozen-lockfile)
(cd ReproducerApp/android && ./gradlew :app:assembleRelease -PreactNativeArchitectures="$ABI")
adb install -r ReproducerApp/android/app/build/outputs/apk/release/app-release.apk
tools/run.sh run
