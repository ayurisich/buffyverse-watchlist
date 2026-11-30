export function visibleEpisodes(
  episodes,
  excluded,
  { hideWatched = false, watched = new Set() } = {},
) {
  return episodes.filter(
    (e) => !excluded.has(e.series) && !(hideWatched && watched.has(e.num)),
  );
}

export function allNums(episodes) {
  return new Set(episodes.map((e) => e.num));
}
