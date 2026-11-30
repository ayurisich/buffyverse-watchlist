import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import Navbar from "./Navbar.jsx";

afterEach(cleanup);

test("renders the site title as a heading", () => {
  render(<Navbar />);
  expect(
    screen.getByRole("heading", { name: "Buffyverse Watchlist" }),
  ).toBeTruthy();
});

test.each([
  [
    "Episode order source",
    "https://josswhedon.blogspot.com/2012/04/buffy-and-angel-episode-viewing-order.html",
  ],
  ["Project on Github", "https://github.com/ayurisich/buffyverse-watchlist"],
])("%s link opens in a new tab with rel=noreferrer", (name, href) => {
  render(<Navbar />);
  const link = screen.getByRole("link", { name });
  expect(link.getAttribute("href")).toBe(href);
  expect(link.getAttribute("target")).toBe("_blank");
  expect(link.getAttribute("rel")).toBe("noreferrer");
});
