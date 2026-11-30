import { expect, test } from "vitest";
import { classFor } from "./series.js";

test("classFor maps each series name to its class id", () => {
  expect(classFor("Buffy the Vampire Slayer (1992 film)")).toBe("movie");
  expect(classFor("Buffy the Vampire Slayer")).toBe("buffy");
  expect(classFor("Angel")).toBe("angel");
});

test("classFor returns empty string for unknown series", () => {
  expect(classFor("Nope")).toBe("");
});
