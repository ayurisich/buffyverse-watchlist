import { expect, test } from "vitest";
import { allNums, nextUnwatched, visibleEpisodes } from "./filters.js";

const eps = [
  { num: 1, series: "A" },
  { num: 2, series: "B" },
  { num: 3, series: "A" },
];

test("returns all when nothing excluded", () => {
  expect(visibleEpisodes(eps, new Set())).toHaveLength(3);
});

test("drops excluded series and keeps order", () => {
  expect(visibleEpisodes(eps, new Set(["A"])).map((e) => e.num)).toEqual([2]);
});

test("hideWatched drops watched episodes", () => {
  const opts = { hideWatched: true, watched: new Set([1]) };
  expect(visibleEpisodes(eps, new Set(), opts).map((e) => e.num)).toEqual([2, 3]);
});

test("hideWatched off keeps watched episodes", () => {
  const opts = { hideWatched: false, watched: new Set([1]) };
  expect(visibleEpisodes(eps, new Set(), opts)).toHaveLength(3);
});

test("allNums returns every episode num, ignoring filters", () => {
  expect(allNums(eps)).toEqual(new Set([1, 2, 3]));
});

test("hideWatched combines with excluded series", () => {
  const opts = { hideWatched: true, watched: new Set([2]) };
  expect(visibleEpisodes(eps, new Set(["A"]), opts)).toEqual([]);
});

test("nextUnwatched returns the first unwatched visible episode", () => {
  expect(nextUnwatched(eps, new Set(), new Set([1]))?.num).toBe(2);
  expect(nextUnwatched(eps, new Set(["B"]), new Set([1]))?.num).toBe(3);
});

test("nextUnwatched is undefined when everything is watched", () => {
  expect(nextUnwatched(eps, new Set(), new Set([1, 2, 3]))).toBeUndefined();
});
