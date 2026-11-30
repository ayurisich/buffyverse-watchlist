export function visibleEpisodes(episodes, excluded) {
  return episodes.filter((e) => !excluded.has(e.series));
}
