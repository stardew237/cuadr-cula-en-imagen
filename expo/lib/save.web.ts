import { linePositions, scaledThickness } from "./grid";
import type { SaveRequest, SaveResult } from "./save.types";

export const saveAvailable = true;

/** In the browser there is no gallery: the photo with its grid is drawn at full size and downloaded. */
export async function saveGridPhoto({ uri, width, height, cols, rows, color, thickness, shownWidth }: SaveRequest): Promise<SaveResult> {
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("image"));
      img.src = uri;
    });
    const w = img.naturalWidth || width;
    const h = img.naturalHeight || height;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return "failed";
    ctx.drawImage(img, 0, 0, w, h);
    const t = scaledThickness(thickness, shownWidth, w);
    ctx.fillStyle = color;
    for (const x of linePositions(cols, w)) ctx.fillRect(Math.round(x - t / 2), 0, t, h);
    for (const y of linePositions(rows, h)) ctx.fillRect(0, Math.round(y - t / 2), w, t);
    ctx.strokeStyle = color;
    ctx.lineWidth = t;
    ctx.strokeRect(t / 2, t / 2, w - t, h - t);
    const link = document.createElement("a");
    link.download = `cuadricula-${cols}x${rows}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.95);
    link.click();
    return "saved";
  } catch {
    return "failed";
  }
}
