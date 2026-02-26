# CANN.ON.AI - Portable & Android Build Guide

This guide explains how to configure and build CANN.ON.AI for standalone platforms like Android APKs, where traditional environment variables are not supported.

## 1. Baking in the API Key

Since Android APKs run in a sandboxed WebView, they cannot access `.env` files or system environment variables at runtime.

1.  Locate `config.ts` in the root directory.
2.  Find the `PORTABLE_CONFIG` object.
3.  Paste your Google Gemini API Key into the `GEMINI_API_KEY` field:

```typescript
export const PORTABLE_CONFIG = {
    GEMINI_API_KEY: "YOUR_ACTUAL_API_KEY_HERE", 
    // ... other settings
};
```

**Security Note:** Baking a key into an APK means anyone who decompiles the APK can see the key. Use a restricted API key with usage limits for public distributions.

## 2. Mobile Optimizations

The app includes several built-in optimizations for mobile:

-   **Tactile Feedback:** The app uses `navigator.vibrate()` to provide haptic feedback during generations.
-   **Safe Areas:** CSS variables handle notches and home indicators on modern displays.
-   **Viewport Lock:** Prevents accidental zooming and ensures a native-app feel.

## 3. Building for Android (Capacitor/Cordova)

To convert this web app into an Android APK:

1.  **Build the Web Assets:**
    ```bash
    npm run build
    ```
    This creates a `dist` folder with all static assets.

2.  **Initialize Capacitor (Recommended):**
    ```bash
    npm install @capacitor/core @capacitor/cli
    npx cap init CANNONAI com.yourname.cannonai --web-dir dist
    npx cap add android
    ```

3.  **Sync and Open:**
    ```bash
    npx cap copy
    npx cap open android
    ```
    This will open the project in Android Studio, where you can build and sign your APK.

## 4. Permissions

The `metadata.json` file includes the following permissions which will be mapped to the Android Manifest by Capacitor/Cordova:
-   `CAMERA`
-   `RECORD_AUDIO`
-   `ACCESS_FINE_LOCATION`

Ensure these are enabled in your Android Studio project settings if your specific build requires them.
