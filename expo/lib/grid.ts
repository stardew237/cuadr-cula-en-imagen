// Pure grid maths for the photo grid: no react-native imports, so `bun test` can run it.

export const MIN_COUNT = 1;
export const MAX_COUNT = 50;

/** Line colours the person can pick; the first is the drafter's non-photo blue. */
export const LINE_COLORS = [
  { id: "azul", label: "Azul lápiz", value: "#6fd0f2" },
  { id: "blanco", label: "Blanco", value: "#ffffff" },
  { id: "negro", label: "Negro", value: "#000000" },
  { id: "rojo", label: "Rojo", value: "#ff3b30" },
  { id: "amarillo", label: "Amarillo", value: "#ffd60a" },
] as const;

export type LineColorId = (typeof LINE_COLORS)[number]["id"];

export function lineColor(id: string): string {
  return (LINE_COLORS.find((c) => c.id === id) ?? LINE_COLORS[0]).value;
}

/** Line thicknesses the person can pick, in points on screen. */
export const LINE_WIDTHS = [
  { id: "fina", label: "Fina", value: 1 },
  { id: "media", label: "Media", value: 2 },
  { id: "gruesa", label: "Gruesa", value: 4 },
  { id: "extra", label: "Extra", value: 7 },
] as const;

export type LineWidthId = (typeof LINE_WIDTHS)[number]["id"];

export function lineWidth(id: string): number {
  return (LINE_WIDTHS.find((w) => w.id === id) ?? LINE_WIDTHS[1]).value;
}

/** The line's thickness in the full-size photo, so the saved image looks like the one on screen. */
export function scaledThickness(thickness: number, shownWidth: number, imageWidth: number): number {
  if (shownWidth <= 0) return Math.max(1, Math.round(thickness));
  return Math.max(1, Math.round((thickness * imageWidth) / shownWidth));
}

export function clampCount(n: number): number {
  if (!Number.isFinite(n)) return MIN_COUNT;
  return Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(n)));
}

/** Reads a typed count ("12", " 8 ", "6 col"); null while the field holds no digits. */
export function parseCount(text: string): number | null {
  const digits = text.replace(/\D/g, "");
  if (!digits) return null;
  return clampCount(Number(digits));
}

/** The largest size with the photo's proportions that fits inside the box. */
export function fitRect(imageW: number, imageH: number, boxW: number, boxH: number) {
  if (imageW <= 0 || imageH <= 0 || boxW <= 0 || boxH <= 0) return { width: 0, height: 0 };
  const scale = Math.min(boxW / imageW, boxH / imageH);
  return { width: imageW * scale, height: imageH * scale };
}

/** Offsets of the lines between `count` equal parts of `length`: count - 1 of them. */
export function linePositions(count: number, length: number): number[] {
  const out: number[] = [];
  for (let i = 1; i < count; i++) out.push((length * i) / count);
  return out;
}

/** Rows that make the cells as square as possible for this many columns. */
export function squareRows(cols: number, imageW: number, imageH: number): number {
  if (imageW <= 0 || imageH <= 0) return clampCount(cols);
  return clampCount((cols * imageH) / imageW);
}
