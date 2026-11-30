# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
The owner and friends who watch Buffy the Vampire Slayer and Angel together in the recommended interleaved order. They sit down to watch, need to find the next unwatched episode quickly, and tick it off afterwards. No accounts: each viewer's progress lives in their own browser.

## Product Purpose
A watch-order tracker for the Buffyverse: the 1992 film, Buffy (144 episodes) and Angel (110 episodes) in one list in the order they should be watched. Success is that a viewer never loses their place and never has to look up what comes next.

## Positioning
One list that interleaves Buffy and Angel in the recommended viewing order (Warren list), with per-episode check-off and progress, as a sibling of the owner's arrowverse-watchlist.

## Operating Context
Static site on GitHub Pages (https://ayurisich.github.io/buffyverse-watchlist/). Progress and filter choices are stored in the browser's local storage. Each series links out to its Disney+ page (the owner's region). The site is built through an issue-driven workflow with automated Claude sessions; see `docs/issue-workflow.md`.

## Capabilities and Constraints
React 19 + Vite, no backend. Episode data is a committed static JSON (Titles, numbers/air dates from TVmaze under CC BY-SA 4.0, order from the Warren list; see `DATA-LICENSE.md`). Unit tests only, small and fast (`CLAUDE.md`). Features: episode table, watched check-off, series filter (movie, Buffy, Angel), progress, hide watched, mark all / clear all, sticky layout with END and scroll to last watched, series colors, streaming links, navbar, dark and light schemes, Buffy theme. Undecided: nothing recorded.

## Brand Commitments
Site name "Buffyverse Watchlist". No show stills, logos or other copyrighted imagery; ornament is original. Buffy theme direction (approved in issue #21): gothic palette, bone text on near-black, crimson accent, muted gold highlight, system serif headings, Angel rows in a steel-blue noir accent.

## Evidence on Hand
Episode data: `src/episodes.json` (255 entries). Nothing else: no user research, testimonials or analytics, and none may be invented.

## Product Principles
- The next unwatched episode is always easy to find.
- Progress is never lost or silently reset.
- Hide or show any series without losing place.
- Original look only; no borrowed show assets.

## Accessibility & Inclusion
WCAG AA contrast in both color schemes; visible keyboard focus states.
