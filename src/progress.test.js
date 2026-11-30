import { expect, test } from "vitest";
import { progress } from "./progress.js";

const eps = [
  { num: 1, series: "A" },
  { num: 2, series: "B" },
  { num: 3, series: "A" },
];

test("counts watched over all episodes", () => {
  expect(progress(eps, new Set(), new Set([1]))).toEqual({
    watchedCount: 1,
    total: 3,
    pct: 33,
  });
});

test("ignores excluded series, including their watched episodes", () => {
  expect(progress(eps, new Set(["A"]), new Set([1, 2]))).toEqual({
    watchedCount: 1,
    total: 1,
    pct: 100,
  });
});

test("all watched is 100%", () => {
  expect(progress(eps, new Set(), new Set([1, 2, 3])).pct).toBe(100);
});

test("empty list gives 0%", () => {
  expect(progress([], new Set(), new Set())).toEqual({
    watchedCount: 0,
    total: 0,
    pct: 0,
  });
});
