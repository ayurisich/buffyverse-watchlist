import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import EpisodeTable from "./EpisodeTable.jsx";

afterEach(cleanup);

const episodes = [
  { num: 1, series: "Film Series", episode: "Film", name: "First" },
  { num: 2, series: "Show A", episode: "S1E1", name: "Second" },
  { num: 3, series: "Show A", episode: "S1E2", name: "Third" },
];

test("renders one row per episode in num order with cell text", () => {
  render(<EpisodeTable episodes={[episodes[2], episodes[0], episodes[1]]} />);
  const rows = screen.getAllByRole("row").slice(1);
  expect(rows.length).toBe(3);
  expect(rows.map((r) => r.getAttribute("data-num"))).toEqual(["1", "2", "3"]);
  const cells = [...rows[1].querySelectorAll("td")].map((c) => c.textContent);
  expect(cells).toEqual(["", "2", "Show A", "S1E1", "Second", ""]);
});

test("rows carry series class when colorEnabled, none when disabled", () => {
  const real = [
    { num: 1, series: "Buffy the Vampire Slayer", episode: "S1E1", name: "A" },
    { num: 2, series: "Angel", episode: "S1E1", name: "B" },
  ];
  const { unmount } = render(<EpisodeTable episodes={real} colorEnabled />);
  let rows = screen.getAllByRole("row").slice(1);
  expect(rows.map((r) => r.className)).toEqual(["buffy", "angel"]);
  unmount();
  render(<EpisodeTable episodes={real} colorEnabled={false} />);
  rows = screen.getAllByRole("row").slice(1);
  expect(rows.map((r) => r.className)).toEqual(["", ""]);
});

test("checkbox calls onToggle with num; watched row has is-watched", () => {
  const calls = [];
  render(
    <EpisodeTable
      episodes={episodes}
      watched={new Set([2])}
      onToggle={(n) => calls.push(n)}
    />,
  );
  fireEvent.click(screen.getByLabelText("Mark Show A S1E2 Third as watched"));
  expect(calls).toEqual([3]);
  const rows = screen.getAllByRole("row").slice(1);
  expect(rows[1].className).toBe("is-watched");
  expect(rows[0].className).toBe("");
});

test("Watch column links known series in a new tab, blank otherwise", () => {
  const eps = [
    { num: 1, series: "Angel", episode: "S1E1", name: "A" },
    { num: 2, series: "Show A", episode: "S1E1", name: "B" },
  ];
  render(<EpisodeTable episodes={eps} />);
  const links = screen.getAllByRole("link", { name: "Watch Angel on Disney+ (opens in a new tab)" });
  expect(links.length).toBe(1);
  expect(links[0].getAttribute("href")).toMatch(/disneyplus\.com/);
  expect(links[0].getAttribute("target")).toBe("_blank");
  expect(links[0].getAttribute("rel")).toBe("noreferrer");
});

test("link keeps visible text; every header has scope=col", () => {
  render(<EpisodeTable episodes={[{ num: 1, series: "Angel", episode: "S1E1", name: "A" }]} />);
  expect(screen.getByRole("link").textContent).toBe("Watch on Disney+");
  const ths = screen.getAllByRole("columnheader");
  expect(ths.length).toBe(6);
  ths.forEach((th) => expect(th.getAttribute("scope")).toBe("col"));
});
