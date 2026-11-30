import { useEffect, useRef, useState } from "react";
import episodes from "./episodes.json";
import Navbar from "./Navbar.jsx";
import EpisodeTable from "./EpisodeTable.jsx";
import Progress from "./Progress.jsx";
import SeriesFilter from "./SeriesFilter.jsx";
import { progress } from "./progress.js";
import { allNums, nextUnwatched, visibleEpisodes } from "./filters.js";
import { scrollTarget } from "./scroll.js";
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
  const [colorEnabled, setColorEnabled] = useState(true);

  const wrapRef = useRef(null);

  useEffect(() => {
    const target = scrollTarget(watched);
    if (target === null) return;
    const row = wrapRef.current?.querySelector(`tr[data-num="${target}"]`);
    row?.scrollIntoView?.({ block: "center" });
    // Runs once on mount to scroll to the saved position.
  }, []);

  const onScrollEnd = () => {
    const el = wrapRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  };

  const next = nextUnwatched(episodes, excluded, watched);

  const onFindNext = () => {
    const row = wrapRef.current?.querySelector(`tr[data-num="${next.num}"]`);
    row?.scrollIntoView?.({ block: "center" });
  };

  const onToggle = (num) => {
    const updated = toggled(watched, num);
    setWatched(updated);
    saveSet(WATCHED_KEY, updated);
  };

  const onToggleSeries = (name) => {
    const updated = toggled(excluded, name);
    setExcluded(updated);
    saveSet(EXCLUDED_KEY, updated);
  };

  const replaceWatched = (message, updated) => {
    if (!window.confirm(message)) return;
    setWatched(updated);
    saveSet(WATCHED_KEY, updated);
  };

  const onMarkAll = () =>
    replaceWatched("Mark all episodes as watched? Your progress is saved in this browser.", allNums(episodes));
  const onClearAll = () =>
    replaceWatched("Clear watched status for all episodes? This removes your saved progress from this browser and cannot be undone.", new Set());

  return (
    <div className="app">
      <Navbar />
      <section className="up-next" aria-label="Up next">
        {next ? (
          <>
            <p className="up-next-title">
              <span className="up-next-label">Up next</span>
              <strong>
                {next.series} {next.episode}: {next.name}
              </strong>
            </p>
            <div className="up-next-actions">
              <button
                type="button"
                className="primary"
                onClick={() => onToggle(next.num)}
              >
                Mark watched
              </button>
              <button type="button" onClick={onFindNext}>
                Find in list
              </button>
            </div>
          </>
        ) : (
          <p className="up-next-title">All caught up.</p>
        )}
      </section>
      <div className="secondary">
        <Progress {...progress(episodes, excluded, watched)} />
        <SeriesFilter
          excluded={excluded}
          onToggle={onToggleSeries}
          colorEnabled={colorEnabled}
        />
        <div className="list-actions">
          <button type="button" onClick={() => setHideWatched(!hideWatched)}>
            {hideWatched ? "Show watched episodes" : "Hide watched episodes"}
          </button>
          <button type="button" onClick={() => setColorEnabled(!colorEnabled)}>
            {colorEnabled ? "Turn off series colors" : "Turn on series colors"}
          </button>
          <button type="button" onClick={onScrollEnd}>
            Jump to last episode
          </button>
          <details className="bulk">
            <summary>Bulk actions</summary>
            <button type="button" onClick={onMarkAll}>
              Mark all episodes watched
            </button>
            <button type="button" onClick={onClearAll}>
              Clear watched progress
            </button>
          </details>
        </div>
      </div>
      <div className="table-wrap" ref={wrapRef}>
        <EpisodeTable
          episodes={visibleEpisodes(episodes, excluded, { hideWatched, watched })}
          watched={watched}
          onToggle={onToggle}
          colorEnabled={colorEnabled}
          nextNum={next?.num}
        />
      </div>
    </div>
  );
}
