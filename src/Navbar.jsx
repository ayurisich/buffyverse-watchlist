const LINKS = [
  {
    label: "Episode order source",
    href: "https://josswhedon.blogspot.com/2012/04/buffy-and-angel-episode-viewing-order.html",
  },
  {
    label: "Project on Github",
    href: "https://github.com/ayurisich/buffyverse-watchlist",
  },
];

export default function Navbar() {
  return (
    <nav className="navbar">
      <h1>Buffyverse Watchlist</h1>
      <ul>
        {LINKS.map(({ label, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noreferrer">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
