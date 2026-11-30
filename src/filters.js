export function visibleEpisodes(
  episodes,
  excluded,
  { hideWatched = false, watched = new Set() } = {},
) {
  return episodes.filter(
    (e) => !excluded.has(e.series) && !(hideWatched && watched.has(e.num)),
  );
}

export function nextUnwatched(episodes, excluded, watched) {
  return [...episodes]
    .sort((a, b) => a.num - b.num)
    .find((e) => !excluded.has(e.series) && !watched.has(e.num));
}

export function allNums(episodes) {
  return new Set(episodes.map((e) => e.num));
}
