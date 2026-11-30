import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import App from "./App.jsx";
import episodes from "./episodes.json";

const stored = () => JSON.parse(localStorage.getItem("buffyverse-watched"));

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("renders the app title as a heading", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "Buffyverse Watchlist" }),
  ).toBeTruthy();
});

test("Mark all watched marks every episode when confirmed", () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Mark all episodes watched" }));
  expect(confirm).toHaveBeenCalledWith("Mark all episodes as watched? Your progress is saved in this browser.");
  expect(stored()).toHaveLength(episodes.length);
});

test("Mark all watched does nothing when declined", () => {
  vi.spyOn(window, "confirm").mockReturnValue(false);
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Mark all episodes watched" }));
  expect(localStorage.getItem("buffyverse-watched")).toBeNull();
});

test("Clear all empties progress when confirmed", () => {
  localStorage.setItem("buffyverse-watched", JSON.stringify([1, 2]));
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Clear watched progress" }));
  expect(confirm).toHaveBeenCalledWith("Clear watched status for all episodes? This removes your saved progress from this browser and cannot be undone.");
  expect(stored()).toEqual([]);
});

test("Clear all keeps progress when declined", () => {
  localStorage.setItem("buffyverse-watched", JSON.stringify([1, 2]));
  vi.spyOn(window, "confirm").mockReturnValue(false);
  render(<App />);
  fireEvent.click(screen.getByRole("button", { name: "Clear watched progress" }));
  expect(stored()).toEqual([1, 2]);
});
