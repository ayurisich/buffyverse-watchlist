const label = "Watch on Disney+";

export const STREAMING = {
  "Buffy the Vampire Slayer (1992 film)": {
    label,
    url: "https://www.disneyplus.com/browse/entity-d4d5d896-f367-4d09-9117-1587de07b317",
  },
  "Buffy the Vampire Slayer": {
    label,
    url: "https://www.disneyplus.com/browse/entity-f2c277c5-62b4-417c-b277-8435b70176dd",
  },
  Angel: {
    label,
    url: "https://www.disneyplus.com/browse/entity-8034c900-f242-4cea-96ba-1c6f61f812af",
  },
};

export function streamingFor(series) {
  return Object.hasOwn(STREAMING, series) ? STREAMING[series] : null;
}
