export default function EpisodeTable({ episodes }) {
  const sorted = [...episodes].sort((a, b) => a.num - b.num);
  return (
    <table className="ep-table">
      <thead>
        <tr>
          <th className="col-num">#</th>
          <th className="col-series">Series</th>
          <th className="col-episode">Episode</th>
          <th className="col-name">Name</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map((ep) => (
          <tr key={ep.num} data-num={ep.num}>
            <td className="col-num">{ep.num}</td>
            <td className="col-series">{ep.series}</td>
            <td className="col-episode">{ep.episode}</td>
            <td className="col-name">{ep.name}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
