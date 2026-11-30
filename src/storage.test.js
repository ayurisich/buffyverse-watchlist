import { afterEach, expect, test, vi } from "vitest";
import { loadSet, saveSet } from "./storage.js";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

test("round-trips a set", () => {
  saveSet("k", new Set([1, 5]));
  expect([...loadSet("k")]).toEqual([1, 5]);
});

test("missing key gives empty set", () => {
  expect(loadSet("nope").size).toBe(0);
});

test("corrupt or non-array JSON gives empty set", () => {
  localStorage.setItem("k", "{oops");
  expect(loadSet("k").size).toBe(0);
  localStorage.setItem("k", "123");
  expect(loadSet("k").size).toBe(0);
});

test("throwing storage never throws", () => {
  vi.stubGlobal("localStorage", {
    getItem: () => {
      throw new Error("denied");
    },
    setItem: () => {
      throw new Error("full");
    },
  });
  expect(loadSet("k").size).toBe(0);
  expect(() => saveSet("k", new Set([1]))).not.toThrow();
});
