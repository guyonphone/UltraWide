# UltraWide 85 — installation and validation

## Install

Back up your current UltraWide folder. Replace these five files from this package:
`home.js`, `home.css`, `webkit.js`, `webkit.css`, and `skin.json`.
Restart Steam fully so the previous version's listeners are unloaded. Retain your
existing assets/screenshots folder; screenshots were not included in the supplied
files. CHANGELOG.md documents both performance revisions.

Version 85 fixes review pagination/retry failures and stale filter responses,
adds safe formatted reviews and keyboard-operable collapsed spoilers, coalesces
review geometry updates, and avoids remeasuring a feed whose actual width and
columns have not changed. The three-lane design and 4800 px homepage cap remain.

## Runtime behavior and limits

JavaScript resize work settles 180 ms after the final resize event; CSS continues
responding during dragging. A very long feed still has native browser layout cost.
The runtime guards against duplicate v85 injection, and owns cancellation of its
timers, animation frames, listeners, observers, and pending review requests.
Reinjection into an already active document is deliberately a no-op. Reload the
Store document or restart Steam to activate changed JavaScript bytes.
A runtime stops when a callback detects that its document has left its URL scope.
App teardown restores moved app modules. This change does not add a complete
homepage DOM rollback for a hypothetical same-document router: if Steam reuses
an already-modified document across routes, a full Store reload may be necessary.
Normal document navigation discards the old DOM. Browser-cached suspended pages
retain their runtime so back/forward restoration can resume normally.

Review formatting supports common headings, emphasis, quotes, code, lists, and
spoilers. External review links/images are not activated; their text is preserved.
Spoilers use native details/summary, which supports keyboard activation. Formatting
is shared between the independently injected scripts and tested for consistency.

## Local verification

From this folder run:

```
node --check home.js
node --check webkit.js
node tests/performance.test.cjs
node tests/review.test.cjs
node tests/runtime-and-rendering.test.cjs
```

All checks passed during preparation. The tests use deterministic mock DOM,
network, and scheduling objects; they are not browser benchmarks. They cover:
resize bursts and breakpoints; fixed-canvas geometry and partial measurement
invalidation; batched fitting; network/API retries; out-of-order filter responses;
request cancellation; detached views; homepage pagination; safe review formatting;
spoiler structure; runtime disposal/reinjection; bfcache preservation; and observer
coalescing. No live Steam or real-browser visual verification was available.

## Check in Steam

1. Resize the homepage across 1900 and 3000 px, then maximize. Check for overlaps
   after settling and check the bottom of a long recommendation feed.
2. On a game page, cross 2200 px both ways. Check the trailer, purchase column,
   review viewport, and pinned graph.
3. Load more reviews, change filters during loading, and retry a failed request.
4. Open a formatted review, reveal/collapse a spoiler, and operate its disclosure
   with the keyboard. Confirm the graph toggle and normal Steam links still work.
5. Navigate between the homepage and multiple games, including back/forward.

Restore the backed-up five files and restart Steam if a regression appears.
