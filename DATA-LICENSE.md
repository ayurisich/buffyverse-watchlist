# Data sources and license

## Episode data

Episode titles, season/episode numbers and air dates in `src/episodes.json`
come from [TVmaze](https://www.tvmaze.com), licensed under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The data was
reformatted (air dates rewritten as "Month D, YYYY") and reordered; it is
redistributed here under the same license.

## Watch order

The interleaved Buffy / Angel viewing order in `scripts/watch-order.txt` follows
the "Buffy and Angel episode viewing order" list published on the Joss Whedon
fan blog (https://josswhedon.blogspot.com/2012/04/buffy-and-angel-episode-viewing-order.html).
Only the order is taken from that page.

## Regenerating

`python3 scripts/build-episodes.py` rebuilds `src/episodes.json` from the order
file and TVmaze. It is run by hand, never in CI.
