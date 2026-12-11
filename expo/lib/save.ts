import { requireOptionalNativeModule } from "expo";
import type * as MediaLibraryModule from "expo-media-library/legacy";
import { TurboModuleRegistry } from "react-native";
import type * as ViewShotModule from "react-native-view-shot";

import type { SaveRequest, SaveResult } from "./save.types";

// Plain imports crash an installed app that was built before these packages were added.
const MediaLibrary: typeof MediaLibraryModule | null = requireOptionalNativeModule("ExpoMediaLibrary")
  ? require("expo-media-library/legacy")
  : null;
const ViewShot: typeof ViewShotModule | null = TurboModuleRegistry?.get("RNViewShot")
  ? require("react-native-view-shot")
  : null;

export const saveAvailable = MediaLibrary != null && ViewShot != null;

/** Saves the photo with its grid, as it is drawn on screen, to the device's gallery. */
export async function saveGridPhoto({ viewRef }: SaveRequest): Promise<SaveResult> {
  if (!MediaLibrary || !ViewShot) return "unavailable";
  try {
    const permission = await MediaLibrary.requestPermissionsAsync(true);
    if (!permission.granted) return "denied";
    const file = await ViewShot.captureRef(viewRef, { format: "jpg", quality: 0.95, result: "tmpfile" });
    await MediaLibrary.saveToLibraryAsync(file);
    return "saved";
  } catch {
    return "failed";
  }
}
