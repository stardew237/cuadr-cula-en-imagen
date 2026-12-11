# Project rules

- The phone app lives in `expo/`; it is a single-screen tool (`expo/app/index.tsx`). Why: one job, no navigation needed.
- Grid maths (line positions, fitting, count parsing) stays pure in `expo/lib/grid.ts` with tests in `expo/lib/grid.test.ts` (`bun test lib`). Why: testable without react-native.
- Native packages added after the scaffold (`expo-image-picker`, `expo-media-library`, `react-native-view-shot`) are loaded only through `expo/lib/picker.ts` and `expo/lib/save.ts` behind native-module checks; screens never import them directly. Why: a plain import crashes installs built before the package existed.
- Saving has two implementations: `lib/save.ts` captures the on-screen view on the device, `lib/save.web.ts` draws to a canvas and downloads. Why: no gallery in the browser.
- App copy is in Spanish. Why: the owner writes in Spanish.
