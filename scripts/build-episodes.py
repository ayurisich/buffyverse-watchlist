#!/usr/bin/env python3
"""Build src/episodes.json from scripts/watch-order.txt and TVmaze.

One-off, run by hand (never in CI):  python3 scripts/build-episodes.py

The order file is the source of truth for the order; TVmaze supplies titles,
numbers and air dates. Fails loudly unless every id in the order file matches
exactly one TVmaze regular episode and every TVmaze regular episode is listed
exactly once.
"""
import json
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ORDER = ROOT / "scripts" / "watch-order.txt"
OUT = ROOT / "src" / "episodes.json"
UA = "buffyverse-watchlist-build"
SHOWS = {"BTVS": (427, "Buffy the Vampire Slayer"), "ANGEL": (428, "Angel")}
FILM = {
    "num": 1,
    "series": "Buffy the Vampire Slayer (1992 film)",
    "episode": "Film",
    "name": "Buffy the Vampire Slayer",
    "airDate": "July 31, 1992",
}


def fetch(show_id):
    url = f"https://api.tvmaze.com/shows/{show_id}/episodes"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def pretty_date(iso):
    d = date.fromisoformat(iso)
    return f"{d.strftime('%B')} {d.day}, {d.year}"


def main():
    tv = {}
    for key, (show_id, series) in SHOWS.items():
        for e in fetch(show_id):
            if e.get("type") != "regular" or e.get("number") is None:
                continue
            tv[f"{key} S{e['season']:02d}E{e['number']:02d}"] = (series, e)

    ids = [l.strip() for l in ORDER.read_text().splitlines() if l.strip()]
    if len(ids) != len(set(ids)):
        raise SystemExit("duplicate ids in watch-order.txt")
    missing = [i for i in ids if i not in tv]
    if missing:
        raise SystemExit(f"ids not in TVmaze: {missing}")
    unlisted = sorted(set(tv) - set(ids))
    if unlisted:
        raise SystemExit(f"TVmaze episodes not in order file: {unlisted}")

    rows = [FILM]
    for i, id_ in enumerate(ids, start=2):
        series, e = tv[id_]
        rows.append(
            {
                "num": i,
                "series": series,
                "episode": f"S{e['season']}E{e['number']}",
                "name": e["name"],
                "airDate": pretty_date(e["airdate"]),
            }
        )
    OUT.write_text(json.dumps(rows, indent=2, ensure_ascii=False) + "\n")
    print(f"wrote {len(rows)} entries to {OUT}")


if __name__ == "__main__":
    main()
