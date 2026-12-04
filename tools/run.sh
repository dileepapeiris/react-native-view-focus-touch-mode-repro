#!/bin/bash
# Runs the tap flow and the hardware-key flow on the attached emulator, saving a screenshot after each
# step into media/<name>/ and the focus readings into media/<name>/log.txt.
# Usage: tools/run.sh <name>
set -u
cd "$(dirname "$0")/.."
NAME=${1:-run}
OUT=media/$NAME
PKG=com.reproducerapp
mkdir -p "$OUT"
: > "$OUT/log.txt"

say() { echo "$*" | tee -a "$OUT/log.txt"; }
ui() { python3 -I tools/ui.py "$@"; }
shot() { adb exec-out screencap -p > "$OUT/$1.png"; }
read_focus() { say "  $1: focus is on $(ui focused); the screen says \"$(ui status)\""; }
tap() { read -r x y < <(ui center "$1"); adb shell input tap "$x" "$y"; sleep "${2:-1.2}"; }
launch() {
  adb shell am force-stop $PKG
  adb shell am start -n $PKG/.MainActivity > /dev/null
  for _ in $(seq 1 30); do ui center 'focus the view' > /dev/null 2>&1 && break; sleep 1; done
  sleep 1.5
}

say "device: $(adb shell getprop ro.product.model | tr -d '\r'), Android $(adb shell getprop ro.build.version.release | tr -d '\r') (API $(adb shell getprop ro.build.version.sdk | tr -d '\r'))"
say "react-native $(node -p "require('./ReproducerApp/node_modules/react-native/package.json').version"), enableImperativeFocus on"

say "== tap flow, fresh launch =="
launch; shot 01-launch; read_focus "at launch"
tap 'focus the view'; shot 02-tap-focus-view; read_focus "after tapping 1 (focus() the view)"
tap 'focus the text input'; shot 03-tap-focus-input; read_focus "after tapping 2 (focus() the text input)"
tap 'focus the view after a delay' 2; shot 04-tap-focus-view-delayed; read_focus "after tapping 3 (focus() the view after 500 ms)"

say "== hardware key flow, fresh launch =="
launch; shot 05-launch
adb shell input keyevent KEYCODE_TAB; sleep 1; shot 06-tab; read_focus "after Tab"
adb shell input keyevent KEYCODE_ENTER; sleep 1.2; shot 07-enter; read_focus "after Enter on 1 (focus() the view)"
tap 'focus the view'; shot 08-tap-again; read_focus "after tapping 1 again"
