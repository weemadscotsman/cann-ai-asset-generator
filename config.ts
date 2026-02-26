/**
 * CANN.ON.AI - PORTABLE CONFIGURATION
 * 
 * Use this file to "bake in" settings for standalone builds (Android APK, etc.)
 * that do not support environment variables at runtime.
 */

export const PORTABLE_CONFIG = {
    // BAKE YOUR API KEY HERE FOR STANDALONE APK BUILDS
    // If this is empty, the app will fallback to process.env or user input.
    GEMINI_API_KEY: "", 
    
    // Default model for the portable build
    DEFAULT_MODEL: "gemini-2.5-flash-image",
    
    // Android App Settings
    IS_ANDROID_PORT: true,
    ENABLE_VIBRATION: true,
};
