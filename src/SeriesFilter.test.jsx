import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import SeriesFilter from "./SeriesFilter.jsx";

afterEach(cleanup);

test("click calls handler with the series name", () => {
  const onToggle = vi.fn();
  render(<SeriesFilter excluded={new Set()} onToggle={onToggle} />);
  fireEvent.click(screen.getByText("Angel"));
  expect(onToggle).toHaveBeenCalledWith("Angel");
});

test("excluded state is reflected", () => {
  render(<SeriesFilter excluded={new Set(["Angel"])} onToggle={() => {}} />);
  const angel = screen.getByText("Angel");
  expect(angel.className).toBe("angel excluded");
  expect(angel.title).toBe("Show Angel");
  expect(screen.getByText("Buffy").title).toBe("Hide Buffy");
});
