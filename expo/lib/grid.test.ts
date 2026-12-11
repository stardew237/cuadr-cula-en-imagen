import { expect, test } from "bun:test";

import { fitRect, lineWidth, linePositions, parseCount, scaledThickness, squareRows } from "./grid";

test("a grid of N columns draws N - 1 evenly spaced lines", () => {
  expect(linePositions(4, 400)).toEqual([100, 200, 300]);
  expect(linePositions(1, 400)).toEqual([]);
});

test("typed counts are read as whole numbers between 1 and 50", () => {
  expect(parseCount("12")).toBe(12);
  expect(parseCount(" 8 col")).toBe(8);
  expect(parseCount("0")).toBe(1);
  expect(parseCount("99")).toBe(50);
  expect(parseCount("")).toBeNull();
});

test("the photo keeps its proportions inside the box", () => {
  expect(fitRect(400, 300, 800, 800)).toEqual({ width: 800, height: 600 });
  expect(fitRect(300, 400, 800, 800)).toEqual({ width: 600, height: 800 });
});

test("square cells: rows follow the photo's proportions", () => {
  expect(squareRows(4, 400, 300)).toBe(3);
  expect(squareRows(6, 300, 600)).toBe(12);
});

test("a thicker choice draws a thicker line", () => {
  expect(lineWidth("fina")).toBeLessThan(lineWidth("media"));
  expect(lineWidth("media")).toBeLessThan(lineWidth("gruesa"));
  expect(lineWidth("gruesa")).toBeLessThan(lineWidth("extra"));
});

test("the saved photo keeps the thickness seen on screen", () => {
  expect(scaledThickness(4, 600, 3000)).toBe(20);
  expect(scaledThickness(1, 800, 400)).toBe(1);
});
