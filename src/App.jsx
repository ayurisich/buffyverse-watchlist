import episodes from "./episodes.json";
import EpisodeTable from "./EpisodeTable.jsx";

export default function App() {
  return (
    <>
      <h1>Buffyverse Watchlist</h1>
      <EpisodeTable episodes={episodes} />
    </>
  );
}
