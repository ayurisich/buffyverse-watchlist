import { SERIES } from "./series.js";

export default function SeriesFilter({ excluded, onToggle }) {
  return (
    <div className="series-filter">
      {SERIES.map((s) => {
        const off = excluded.has(s.name);
        return (
          <button
            key={s.id}
            type="button"
            className={off ? "excluded" : ""}
            aria-pressed={!off}
            title={`${off ? "Show" : "Hide"} ${s.label}`}
            onClick={() => onToggle(s.name)}
          >
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
