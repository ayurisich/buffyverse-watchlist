import { expect, test } from "vitest";
import { streamingFor } from "./streaming.js";

test("each series maps to its Disney+ url", () => {
  expect(streamingFor("Angel").url).toMatch(/entity-8034c900/);
  expect(streamingFor("Buffy the Vampire Slayer").url).toMatch(/entity-f2c277c5/);
  expect(streamingFor("Buffy the Vampire Slayer (1992 film)").url).toMatch(
    /entity-d4d5d896/,
  );
  expect(streamingFor("Angel").label).toBe("Watch on Disney+");
});

test("unknown series returns null", () => {
  expect(streamingFor("Nope")).toBeNull();
  expect(streamingFor("toString")).toBeNull();
});
