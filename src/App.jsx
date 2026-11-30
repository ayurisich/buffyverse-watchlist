import { useState } from "react";
import episodes from "./episodes.json";
import EpisodeTable from "./EpisodeTable.jsx";
import Progress from "./Progress.jsx";
import SeriesFilter from "./SeriesFilter.jsx";
import { progress } from "./progress.js";
import { visibleEpisodes } from "./filters.js";
import { loadSet, saveSet } from "./storage.js";

const WATCHED_KEY = "buffyverse-watched";
const EXCLUDED_KEY = "buffyverse-excluded";

function toggled(set, value) {
  const next = new Set(set);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export default function App() {
  const [watched, setWatched] = useState(() => loadSet(WATCHED_KEY));
  const [excluded, setExcluded] = useState(() => loadSet(EXCLUDED_KEY));
  const [hideWatched, setHideWatched] = useState(false);

  const onToggle = (num) => {
    const next = toggled(watched, num);
    setWatched(next);
    saveSet(WATCHED_KEY, next);
  };

  const onToggleSeries = (name) => {
    const next = toggled(excluded, name);
    setExcluded(next);
    saveSet(EXCLUDED_KEY, next);
  };

  return (
    <>
      <h1>Buffyverse Watchlist</h1>
      <SeriesFilter excluded={excluded} onToggle={onToggleSeries} />
      <Progress {...progress(episodes, excluded, watched)} />
      <button type="button" onClick={() => setHideWatched(!hideWatched)}>
        {hideWatched ? "SHOW ALL" : "HIDE WATCHED"}
      </button>
      <EpisodeTable
        episodes={visibleEpisodes(episodes, excluded, { hideWatched, watched })}
        watched={watched}
        onToggle={onToggle}
      />
    </>
  );
}
