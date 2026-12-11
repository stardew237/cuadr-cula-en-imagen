import { requireOptionalNativeModule } from "expo";
import type * as ImagePickerModule from "expo-image-picker";
import { Platform } from "react-native";

// A plain import crashes an installed app that was built before this package was added.
const ImagePicker: typeof ImagePickerModule | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExponentImagePicker") ? require("expo-image-picker") : null;

export const pickerAvailable = ImagePicker != null;

export interface PickedPhoto {
  uri: string;
  width: number;
  height: number;
}

/** Opens the system photo picker; an empty list when the person cancels. */
export async function pickPhotos(): Promise<PickedPhoto[]> {
  if (!ImagePicker) return [];
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: true,
    quality: 1,
  });
  if (result.canceled) return [];
  return result.assets.map((a) => ({ uri: a.uri, width: a.width || 4, height: a.height || 3 }));
}
