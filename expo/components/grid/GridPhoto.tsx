import { Image, type ImageSource } from "expo-image";
import type { Ref } from "react";
import { View, type ViewInstance } from "react-native";

import { linePositions } from "@/lib/grid";

interface GridPhotoProps {
  source: ImageSource | number;
  width: number;
  height: number;
  cols: number;
  rows: number;
  color: string;
  thickness?: number;
  ref?: Ref<ViewInstance>;
}

/** A photo at an exact size with the grid drawn over it, edge to edge. */
export function GridPhoto({ source, width, height, cols, rows, color, thickness = 1.5, ref }: GridPhotoProps) {
  const t = thickness;
  return (
    // collapsable={false}: the view is captured to save the photo, and Android would flatten it away.
    <View
      ref={ref}
      collapsable={false}
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Foto con cuadrícula de ${cols} columnas y ${rows} filas`}
      style={{ width, height, overflow: "hidden" }}
    >
      <Image source={source} contentFit="fill" style={{ width, height }} />
      <View pointerEvents="none" style={{ position: "absolute", left: 0, top: 0, width, height }}>
        {linePositions(cols, width).map((x) => (
          <View key={`c${x}`} style={{ position: "absolute", left: x - t / 2, top: 0, width: t, height, backgroundColor: color }} />
        ))}
        {linePositions(rows, height).map((y) => (
          <View key={`r${y}`} style={{ position: "absolute", top: y - t / 2, left: 0, height: t, width, backgroundColor: color }} />
        ))}
        <View style={{ position: "absolute", left: 0, top: 0, width, height, borderWidth: t, borderColor: color }} />
      </View>
    </View>
  );
}
