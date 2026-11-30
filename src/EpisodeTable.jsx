import { classFor } from "./series.js";
import { streamingFor } from "./streaming.js";

export default function EpisodeTable({
  episodes,
  watched = new Set(),
  onToggle = () => {},
  colorEnabled = true,
  nextNum = null,
}) {
  const sorted = [...episodes].sort((a, b) => a.num - b.num);
  return (
    <table className="ep-table">
      <thead>
        <tr>
          <th scope="col" className="col-watch">Watched</th>
          <th scope="col" className="col-num">#</th>
          <th scope="col" className="col-series">Series</th>
          <th scope="col" className="col-episode">Episode</th>
          <th scope="col" className="col-name">Name</th>
          <th scope="col" className="col-stream">Watch</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((ep) => (
          <tr
            key={ep.num}
            data-num={ep.num}
            className={[
              colorEnabled ? classFor(ep.series) : "",
              watched.has(ep.num) ? "is-watched" : "",
              ep.num === nextNum ? "is-next" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <td className="col-watch">
              <input
                type="checkbox"
                aria-label={`Mark ${ep.series} ${ep.episode} ${ep.name} as watched`}
                checked={watched.has(ep.num)}
                onChange={() => onToggle(ep.num)}
              />
            </td>
            <td className="col-num">{ep.num}</td>
            <td className="col-series">{ep.series}</td>
            <td className="col-episode">{ep.episode}</td>
            <td className="col-name">{ep.name}</td>
            <td className="col-stream">
              {streamingFor(ep.series) && (
                <a
                  href={streamingFor(ep.series).url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Watch ${ep.series} on Disney+ (opens in a new tab)`}
                >
                  {streamingFor(ep.series).label}
                </a>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
