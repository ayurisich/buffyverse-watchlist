import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import EpisodeTable from "./EpisodeTable.jsx";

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
  expect(cells).toEqual(["2", "Show A", "S1E1", "Second"]);
});
