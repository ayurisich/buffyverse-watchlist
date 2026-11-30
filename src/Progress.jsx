export default function Progress({ watchedCount, total, pct }) {
  return (
    <div className="progress">
      <div
        className="progress-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="progress-text">
        {watchedCount} of {total} episodes watched ({pct}%)
      </p>
    </div>
  );
}
