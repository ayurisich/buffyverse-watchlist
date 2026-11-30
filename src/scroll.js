export function scrollTarget(watched) {
  return watched.size === 0 ? null : Math.max(...watched);
}
