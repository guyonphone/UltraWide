# Changelog

## 87.1.1 — Empty account shelf spacing

- Remove the account shelf’s reserved minimum height and vertical padding while it contains no game capsules. An empty wishlist/DLC response can otherwise leave a large invisible block in the packed homepage.
- Restore normal native sizing automatically when Steam inserts sale or store capsules. The existing ResizeObserver repacks the shelves.
- Keep native hidden states and narrow-window layout intact.
- Verified at six window widths; user confirmed the installed Steam-client layout and continued recommendation scrolling work.

## 87.1.0 — Adaptable homepage shelves

- Give every upper homepage grid item a definite column width, including native wrappers without `home_pagecontent_ctn`. Size their immediate content wrapper from the same column so carousel modules cannot shrink to a narrow strip.
- Use fixed four-pixel packing rows to match the existing measured shelf spans.
- Center the native no-recommendations, exhausted-feed, loading and sign-in messages and their links under the homepage canvas.
- Retain Steam’s recommendation requests, filters, loading locks and terminal states. A recommendation failure that also occurs with the theme disabled remains a Steam-side issue.

## 87.0.0 — Tighter Store homepage spacing

- Stack related two-game and four-game tag shelves in one feed tile, reduce gutters, and let Community and Creator shelves use available columns.
- Reserve space for game artwork while it downloads so new batches hold their position.
- Add optional four-column recommendations at widths of 4200 CSS pixels and up, and optional compact seasonal promotions. Both settings default to on.
- Restore the clicked game when returning to a cached feed after a window resize. Manual input cancels the position correction.
- Add an optional local loading-time report for batches 5, 25 and 50. Timing is off by default.

## 86.0.2 — Recommendation message alignment

- Center the end-of-recommendations message and its random-game link above the footer.

## 86.0.1 — Personal Calendar width

- Give the Personal Calendar the full width of the first homepage column from its initial placeholder through carousel load and window resize.

## 86.0.0 — Store homepage and infinite scroll

- Lay out the upper Store shelves in their native containers. Only shelves that change size receive a new row span.
- Present the native recommendation batches in wrapping columns as Steam appends them. Preserve native visibility, links, filters, and load markers.
- Place the footer after the feed using normal layout. Exclude the footer and loading messages from scroll anchoring so an append does not pull the reader to the new bottom.
- Refresh Steam’s cached scroll threshold when viewport changes or page contraction would strand the next batch.
- Recognize homepage URLs with a tab fragment and release homepage styling on same-document navigation.

## 85.0.0 — review fixes and performance hardening

- Keep failed review requests retryable; commit pagination cursors only after successful responses.
- Abort superseded app review requests and reject stale responses before changing results or cursor state.
- Advance homepage review pagination even when a matching review is found.
- Render both review views through the same DOM-only formatting allowlist, with native collapsed spoiler disclosures and keyboard focus styles.
- Measure actual feed grid geometry before scheduling a full resize measurement; partial image batches cannot mark the whole feed current.
- Merge review observer mutation batches into one pending animation frame.
- Add scoped, per-document runtime ownership, duplicate-injection guards, and disposal of theme listeners, observers, frames, timers, and review requests.
- Retain suspended runtimes for browser back/forward cache restoration.
- Preserve the existing three-lane design and 4800 px homepage cap.
- Validation: all three local regression suites and JavaScript syntax checks pass. Live Steam visual and performance verification is still required.

## 84.0.0 — performance revision

- Debounce homepage and app-page resize work until 180 ms after the last event.
- Remove per-resize-event full-feed timers and routine homepage rescans/reflows.
- Batch homepage module width reads, style writes, height reads, and slot-height writes.
- Retain dirty module fits during resizing; skip feed remeasurement on height-only changes.
- Update app-page dimensions without rerouting sections unless the activation breakpoint is crossed or native content changed.
- Pause the broad app observer during synchronous theme DOM changes; continue observing native asynchronous updates.
- Refresh pinned review geometry after app-page resizing.
- Skip homepage scrollHeight reads when the native feed is already active.
- CSS, homepage width cap, purchase routing, and review features are unchanged.
- Validation: JavaScript syntax and deterministic regression tests; real Steam performance and visual verification remain pending.

## 81.0.0

- Fixed Steam review histogram bars becoming visually hidden after collapsing and re-expanding the graph.
- Confirmed through DevTools that the graph remained live and interactive; the issue was paint-order occlusion from UltraWide's pinned-header backdrop.
- The backing plate remains behind the frozen review chrome, the native Steam graph paints above it, and pinned review controls paint above the graph.
- Main Store homepage files are unchanged from v80.

## 80.0.0

- Removed a self-triggering `MutationObserver` feedback loop in the pinned review header.
- Pin CSS variables are only written when their value actually changes.
- Theme-generated style mutations on already pinned pieces are ignored.
- The native graph branch remains remembered while Steam temporarily collapses it.
- Replaced destructive mid-animation rediscovery with a short finite height-settling sequence.

## 79.0.0

- Improved graph discovery for graphs that mount at zero size and become visible later.
- Added finite post-mount checks without permanent polling.
- Moved cold-start feedback earlier in the injection lifecycle.

## 78.0.0

- Added recovery for review histograms that mount after UltraWide has already discovered the review header.
- Kept ordinary lazy-loaded review mutations on the cached fast path.

## 77.0.0

- Added left and right mouse gutters around the review viewport.
- Restored natural vertical scroll chaining to the outer Steam page at review-scroll boundaries.

## 76.0.0

- Increased the individual-game review viewport to as much as 2560px on tall ultrawide displays.
- Fixed unused vertical space remaining after Steam's review graph was collapsed.
- Review scroll padding now follows the measured pinned-header height.

## 75.0.0

- Added non-interactive cold-start Store status feedback without changing the known-good homepage feed/layout behavior.

## 74.0.0

- Restored the known-good v71 homepage files exactly.
- Added a hard individual-app URL runtime guard so app-page logic cannot continue operating after navigation to another Store page.

## 73.0.0

- Reworked frozen review chrome to cache multiple native pre-review branches instead of guessing a single header container.
- Added a theme-owned backing plate behind frozen controls.
- Added cold-start status handling to individual app pages.

## 72.0.0

- Added a localization-safe geometry fallback for Steam review controls that are rendered as generated clickable `div` elements rather than semantic form controls.

## 71.0.0

- Added a cold-start readiness gate to the main Store homepage so UltraWide waits for meaningful Steam content before activating its layout.
- Standardized the theme name as **UltraWide**.

## 70.0.0

- Reworked frozen review controls around the actual Steam review-root structure.

## 69.0.0

- First sticky-review-header implementation. Superseded by later review-header work.

## 68.0.0

- Millennium compliance/maintenance pass.
- Removed obsolete review-card reparenting logic.
- Kept Steam's native review module React-owned while adding in-page continuation.
- Documented language-independent selector preferences and same-origin-only review fetching.
