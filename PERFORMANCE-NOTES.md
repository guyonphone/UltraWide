# UltraWide 84 performance revision

## Install

Back up your current UltraWide theme folder. Copy `home.js`, `webkit.js`, and
`skin.json` from this package into that folder, replacing the existing files.
`CHANGELOG.md` documents the changes. Reload the theme or restart Steam to unload
the old JavaScript listeners. The CSS is included unchanged. The package uses the
canonical filenames referenced by skin.json, without the upload suffix `(2)`.
Keep your existing assets/screenshots folder; those images were not supplied.

## What caused unnecessary work

The homepage resize listener scheduled scans, deep sweeps, fitting, waterfall
reflow, feed marking, and a separate uncancelled full-feed measurement timer for
every event. Existing throttles did not eliminate that accumulated work.
The app-page resize listener scheduled its complete section-routing routine.
Module fitting also interleaved style changes and geometry reads per module,
which can repeatedly force browser layout. The broad app observer could schedule
extra passes in response to the theme's own synchronous DOM moves.

## Behavior now

CSS responds while dragging; JavaScript fitting and app column sizing settle
180 ms after the last resize event. There can be temporary gaps or stale scaling
while dragging. Homepage modules retain their lane assignments. Width changes
still remeasure feed cards once per settled resize; a very long feed still has
real browser layout cost. CSS painting, Steam's own scripts, and the existing
startup discovery work are not eliminated by this patch.

The app's 2200 px activation boundary still triggers full restoration or setup.
Height changes still update app media sizing. Native mutations received during
an app resize request a structural pass when the resize ends. Pinned review
header geometry is refreshed after sizing changes.

## Validation

Run `node tests/performance.test.cjs` from this folder.
Checks cover 100-event resize bursts, a single settling timer, height-only
resizing, crossing the app breakpoint in both directions, retaining native
changes during resizing, fitting dimensions, protected-module cleanup, and
observer disconnect/reconnect ordering. Both JavaScript files pass `node --check`.
The geometry test instruments mock reads/writes to confirm batching; it is not
a browser benchmark. No live Steam session or measured speedup was available.

## Check in Steam

- On the homepage, resize through 1900 and 3000 px and maximize again. Check for
  overlaps after settling, including at the end of a long recommendation feed.
- On a game page, resize across 2200 px in both directions. Check the trailer,
  purchase column, reviews, and pinned review graph after resizing stops.
- Load more recommendations/reviews, toggle the review graph, and navigate
  between the homepage and several games.
- Compare the same drag on the same loaded page before and after the patch.
  Restore the backed-up files and restart Steam if you encounter a regression.
