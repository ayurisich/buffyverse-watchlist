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
      <h1>
        <svg
          className="title-mark"
          viewBox="0 0 16 16"
          aria-hidden="true"
          focusable="false"
        >
          <path
            fill="currentColor"
            d="M7 0h2v5h4v2H9v9H7V7H3V5h4z"
          />
        </svg>
        Buffyverse Watchlist
      </h1>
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
