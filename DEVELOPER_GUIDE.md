# CANN.ON.AI - Developer & Technical Guide

This document outlines the internal logic and "Bleeding Edge" systems that power the CANN.ON.AI game asset pipeline.

## 1. PBR Extraction Logic (`textureService.ts`)

The system uses client-side canvas processing to extract PBR maps from a single diffuse source.

### Normal Map (Sobel Operator)
We use a 3x3 Sobel kernel to calculate the horizontal (dX) and vertical (dY) gradients of the image's luminance.
- **dX Kernel:** `[[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]`
- **dY Kernel:** `[[-1, -2, -1], [0, 0, 0], [1, 2, 1]]`
The resulting vectors are normalized and mapped to the RGB space (0-255) to create a standard Tangent Space Normal Map.

### Roughness & Metallic
- **Roughness:** Calculated as the inverse of luminance (`255 - luminance`). Darker areas in the diffuse are assumed to be smoother/shinier.
- **Metallic:** A heuristic filter that checks for grayscale pixels (R≈G≈B) with high luminance (>180). If detected, it assigns a partial metallic value.

### ORM Packing (Unreal Engine 5)
To optimize draw calls, we pack three maps into a single RGB texture:
- **Red Channel:** Ambient Occlusion
- **Green Channel:** Roughness
- **Blue Channel:** Metallic

## 2. Identity Lock System (`geminiService.ts`)

The **Identity Lock** is a specialized prompting strategy that ensures character consistency across animation cycles.

- **Visual Anchoring:** When generating an animation (e.g., a Walk Cycle), the system sends the original "Base Asset" as an `inlineData` image part.
- **Telegraphic Instructions:** The system instruction is prefixed with `[ID-LOCK]`. It commands the model to treat the provided image as the absolute source of truth for geometry, color palette, and lighting.
- **Seed Persistence:** By default, the system attempts to reuse the original generation seed to maintain the model's internal "latent space" state.

## 3. Engine Export Architecture (`EngineExport.tsx`)

The export system is designed to be "Engine Agnostic" but "Convention Specific".

- **Unity:** Renames maps to `Albedo`, `NormalMap`, and `MaskMap`.
- **Unreal:** Renames maps to `BaseColor`, `Normal_GL`, and `ORM_Packed`.
- **Godot:** Uses lowercase naming conventions (`albedo.png`, `normal.png`) and includes a height/depth map.

## 4. Portable Build Logic

The app is designed to run without a Node.js backend.
- **Import Maps:** All dependencies are resolved via `esm.sh` at runtime.
- **IndexedDB:** Uses `idb-keyval` for persistent local storage of the generation history (up to 25 assets).
- **Vibration API:** Integrated for tactile feedback on mobile devices.

---
**GOOP GOOP.** Operational integrity verified.
