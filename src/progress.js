import { visibleEpisodes } from "./filters.js";

export function progress(episodes, excluded, watched) {
  const shown = visibleEpisodes(episodes, excluded);
  const total = shown.length;
  const watchedCount = shown.filter((e) => watched.has(e.num)).length;
  const pct = total === 0 ? 0 : Math.round((watchedCount / total) * 100);
  return { watchedCount, total, pct };
}
