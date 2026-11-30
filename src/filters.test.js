import { expect, test } from "vitest";
import { visibleEpisodes } from "./filters.js";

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
