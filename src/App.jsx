import { useState } from "react";
import episodes from "./episodes.json";
import EpisodeTable from "./EpisodeTable.jsx";
import { loadSet, saveSet } from "./storage.js";

const WATCHED_KEY = "buffyverse-watched";

export default function App() {
  const [watched, setWatched] = useState(() => loadSet(WATCHED_KEY));

  const onToggle = (num) => {
    const next = new Set(watched);
    if (next.has(num)) next.delete(num);
    else next.add(num);
    setWatched(next);
    saveSet(WATCHED_KEY, next);
  };

  return (
    <>
      <h1>Buffyverse Watchlist</h1>
      <EpisodeTable episodes={episodes} watched={watched} onToggle={onToggle} />
    </>
  );
}
