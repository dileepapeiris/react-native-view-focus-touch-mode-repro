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

