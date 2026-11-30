export const SERIES = [
  { name: "Buffy the Vampire Slayer (1992 film)", label: "Movie", id: "movie" },
  { name: "Buffy the Vampire Slayer", label: "Buffy", id: "buffy" },
  { name: "Angel", label: "Angel", id: "angel" },
];

export function classFor(seriesName) {
  return SERIES.find((s) => s.name === seriesName)?.id ?? "";
}
