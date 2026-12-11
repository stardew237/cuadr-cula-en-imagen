import type { RefObject } from "react";
import type { ViewInstance } from "react-native";

export interface SaveRequest {
  /** The on-screen view holding the photo and its grid (native capture). */
  viewRef: RefObject<ViewInstance | null>;
  uri: string;
  width: number;
  height: number;
  cols: number;
  rows: number;
  color: string;
  /** Line thickness in points as drawn on screen, and the photo's width on screen. */
  thickness: number;
  shownWidth: number;
}

export type SaveResult = "saved" | "denied" | "unavailable" | "failed";
