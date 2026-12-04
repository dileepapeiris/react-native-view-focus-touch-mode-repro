# React Native: `ref.focus()` on a `View` does nothing from a tap on Android

Reproduction for [react/react-native#60195](https://github.com/react/react-native/issues/60195): with the `enableImperativeFocus` feature flag on, calling `ref.focus()` on a `View` from a tap's `onPress` does not focus the view on Android. The same `onPress` run from Enter on a hardware keyboard focuses it, and `focus()` on a `TextInput` works from a tap.

Reproduced on 12/04/26 on an Android 17 emulator with react-native 0.88.1 (release build, new architecture). The screen, the steps and the automation here are independent of the issue's reproducer.

## Versions

| | |
| --- | --- |
| react-native | 0.88.1 (new architecture, Hermes) |
| react | 19.3.0 |
| Feature flag | `enableImperativeFocus = true`, set in [MainApplication.kt](ReproducerApp/android/app/src/main/java/com/reproducerapp/MainApplication.kt) |
| Emulator | Medium_Phone_API_37.0, Android 17 (API 37), 1080 × 2400 at 420 dpi |
| Build | release APK, arm64-v8a, Gradle 9.4.1, Kotlin 2.2.0 |

Full details: [media/versions.txt](media/versions.txt).

## Run it

```sh
cd ReproducerApp && yarn install
cd android && ./gradlew :app:assembleRelease -PreactNativeArchitectures=arm64-v8a
adb install -r app/build/outputs/apk/release/app-release.apk
```

Use `x86_64` instead of `arm64-v8a` on an Intel emulator. Then open the app and tap "1. focus() the view": the "view target" box should turn pink and the status line should say `focused now: view target`. It stays grey. Tap "2. focus() the text input" for comparison.

For the keyboard path, start the app again and press Tab, then Enter, on a hardware keyboard (or `adb shell input keyevent KEYCODE_TAB` and `KEYCODE_ENTER`): "view target" turns pink.

`./reproduce.sh` does all of this on the attached device and then runs the flows below. `tools/run.sh <name>` does both flows on the attached device, saves a screenshot after every step to `media/<name>/` and writes which view holds focus (read with `uiautomator dump`) to `media/<name>/log.txt`. `tools/record.sh <name>` records the screen while it runs.

## What the screen shows

- `focused now: …` is updated by `onFocus`/`onBlur` of the two targets.
- `1. focus() the view` calls `focus()` on the "view target" `Pressable`.
- `2. focus() the text input` calls `focus()` on the "text input target" `TextInput`.
- `3. focus() the view after 500 ms` calls `focus()` on the view from a `setTimeout`, to rule out timing.
- `view target` and `text input target` turn pink while focused.
- The last lines log which handler ran.

## Results

Which view holds focus after each step, read with `uiautomator dump` ([media/before/log.txt](media/before/log.txt)).

| Step | Focus holder | Expected |
| --- | --- | --- |
| launch | nothing | nothing |
| tap "1. focus() the view" | **nothing** | view target |
| tap "2. focus() the text input" | text input target | text input target |
| tap "3. focus() the view after 500 ms" | **text input target**, unchanged | view target |
| fresh launch, Tab | "1. focus() the view" button | that button |
| Enter on the button | view target | view target |
| tap the button again | **nothing** | view target |

The same `onPress` focuses the view from Enter and not from a tap, a delay does not help, and after the keyboard path a tap takes the focus away again.

## Media

| File | What it is |
| --- | --- |
| [tap-vs-enter.png](media/tap-vs-enter.png) | after tapping "1. focus() the view" (left, nothing focused) next to after Enter on the same button (right, view target focused) |
| [tap-flow.png](media/tap-flow.png) | the four tap-flow screenshots side by side |
| [before/01-launch.png](media/before/01-launch.png) … [before/08-tap-again.png](media/before/08-tap-again.png) | one screenshot per step, both flows |
| [before/log.txt](media/before/log.txt) | focus holder and status line after every step |
| [before.mp4](media/before.mp4) | screen recording of both flows |
| [before.gif](media/before.gif) | the same recording as a GIF |
| [results.txt](media/results.txt), [versions.txt](media/versions.txt) | results table and environment |

![After a tap nothing is focused; after Enter the view target is focused](media/tap-vs-enter.png)

## Recording

Tap flow (steps 1 to 3), then a fresh launch with Tab, Enter and a tap:

<img src="media/before.gif" width="320" alt="Both flows on the Android 17 emulator" />

## Likely cause

`focus()` on a non-`TextInput` sends the `focus` view command when `enableImperativeFocus` is on ([ReactNativeElement.js](https://github.com/react/react-native/blob/v0.88.1/packages/react-native/src/private/webapis/dom/nodes/ReactNativeElement.js)). `ReactViewManager` turns it into `ReactViewGroup.requestFocusFromJS()`, which calls `requestFocus(FOCUS_DOWN, null)` ([ReactViewGroup.kt](https://github.com/react/react-native/blob/v0.88.1/packages/react-native/ReactAndroid/src/main/java/com/facebook/react/views/view/ReactViewGroup.kt)).

After a tap the window is in touch mode, and Android's `View.requestFocus` refuses a view that is focusable but not focusable in touch mode. A `Pressable` or `focusable` `View` is exactly that, so the request is dropped. An `EditText` is focusable in touch mode, so the `TextInput` case works. A hardware key leaves touch mode, so the request succeeds from Enter, and the next tap re-enters touch mode and clears focus from the view again.

## Workaround

There is no prop that makes a `View` focusable in touch mode. From JavaScript, focusing a `TextInput` is the only `focus()` call that works after a tap. On the native side the request would need `isFocusableInTouchMode = true` on the view before `requestFocus`, as `ReactEditText` already has; that change is not verified in this repository.

## Notes

- The release build is used so no Metro server is needed; the debug build on this machine picked up another project's Metro on port 8081.
- `tools/ui.py` reads the view tree with `uiautomator dump` to find tap points by `accessibilityLabel` and to read the `focused` attribute, so the focus readings do not depend on the app's own state.

## Fix

Fix PR: [react/react-native#60529](https://github.com/react/react-native/pull/60529).

`requestFocusFromJS()` marks the view focusable in touch mode for the duration of the request and restores the previous value afterwards; a view that is not focusable is left alone. The change is in [patches/react-native-view-focus-touch-mode.diff](patches/react-native-view-focus-touch-mode.diff).

The "after" run below used the same app built with React Native from source (the `includeBuild('../node_modules/react-native')` block from [How to Build from Source](https://reactnative.dev/contributing/how-to-build-from-source) in `android/settings.gradle`) with that patch applied to `node_modules/react-native`. Everything else, including the emulator and the scripts, is the same as the run above.

| Step | Before | After |
| --- | --- | --- |
| tap "1. focus() the view" | nothing | **view target** |
| tap "2. focus() the text input" | text input target | text input target |
| tap "3. focus() the view after 500 ms" | text input target, unchanged | **view target** |
| fresh launch, Tab, Enter on button 1 | view target | view target |
| tap button 1 again | nothing | **view target** |

![After tapping "1. focus() the view": before on the left, after on the right](media/before-vs-after-tap.png)

| File | What it is |
| --- | --- |
| [before-vs-after-tap.png](media/before-vs-after-tap.png) | after tapping button 1, before (left) and after (right) |
| [after-tap-flow.png](media/after-tap-flow.png) | the four tap-flow screenshots with the fix |
| [after/01-launch.png](media/after/01-launch.png) … [after/09-focus-moves-between-targets.png](media/after/09-focus-moves-between-targets.png) | one screenshot per step with the fix; 09 is an extra check that focus survives a tap on empty space and moves between the two targets |
| [after/log.txt](media/after/log.txt) | focus holder after every step with the fix |
| [after.mp4](media/after.mp4), [after.gif](media/after.gif) | screen recording of both flows with the fix |

<img src="media/before.gif" width="300" alt="Before" /> <img src="media/after.gif" width="300" alt="After" />
