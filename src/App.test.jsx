import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import App from "./App.jsx";

test("renders the app title as a heading", () => {
  render(<App />);
  expect(
    screen.getByRole("heading", { name: "Buffyverse Watchlist" }),
  ).toBeTruthy();
});
