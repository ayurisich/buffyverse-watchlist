import { expect, test } from "vitest";
import { scrollTarget } from "./scroll.js";

test("null when nothing is watched", () => {
  expect(scrollTarget(new Set())).toBeNull();
});

test("single watched entry", () => {
  expect(scrollTarget(new Set([7]))).toBe(7);
});

test("highest number among many", () => {
  expect(scrollTarget(new Set([3, 40, 12]))).toBe(40);
});
