# Trelisq cross-platform rebuild

This project is a desktop and HarmonyOS port of the Trelisq 0.5.1 Android app. The original Android Java/XML project is not modified. The desktop client is written in JavaScript and packaged with Electron. The HarmonyOS project is an ArkTS WebView shell that loads the same bundled interface. It is a starter port and still needs validation against the exact DevEco Studio/HarmonyOS SDK version and a working API CORS policy before it can be considered release-ready.

## Targets

- Android TV: `node build.js tv` (uses the supplied Android TV builder and original Java/XML source)
- Windows: `node build.js windows` (`.exe` installer and `.zip`)
- Ubuntu: `node build.js ubuntu` (`.deb` and `.AppImage`)
- HarmonyOS NEXT: open `harmonyos` in DevEco Studio, configure a valid HarmonyOS SDK and signing profile, then build an HAP. A distributable signed HAP requires signing configuration.

## Desktop setup

Install Node.js 20 or newer. From this folder run:

```bash
cd desktop
npm install
npm start
```

Build Windows on Windows:

```bash
node build.js windows
```

Build Ubuntu on Ubuntu:

```bash
node build.js ubuntu
```

The Windows and Ubuntu installers should be built on their respective operating systems for the most reliable native packaging. Electron downloads its runtime during `npm install`; internet access is required.

## Functionality ported

- Trelisq account sign-in and account creation
- Swift and Raven model selection
- Streaming chat completions and deep-thinking requests
- Local, account-scoped conversation history
- Conversation search, rename and delete
- Account/usage information and request logs
- Dark Trelisq visual theme

The Android-only default-assistant gesture and haptic feedback are not applicable to desktop. The desktop UI keeps the same dark palette and interaction concepts, adapted to mouse/keyboard and desktop window sizes. The desktop port has not yet been tested against the live Trelisq API; if the API does not allow the packaged app origin through CORS, the API requests will need a small main-process network bridge or a server CORS update. The HarmonyOS shell reuses the desktop web interface; server-side CORS must allow the HarmonyOS WebView origin for API requests to work. HarmonyOS build/signing must be completed with Huawei's DevEco toolchain.
