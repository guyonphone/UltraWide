V83 CENTERED MAXIMIZED HOMEPAGE CANVAS
---------------------------------------
- Caps the scrolling Steam homepage at a centered 4800px content width, which
  preserves the visual density of the approximately 5000px-wide window used to
  design the three-lane layout.
- Maximizing Steam on a 7680px display now creates equal side gutters instead
  of stretching the lanes and widening the space inside/between modules.
- The takeover artwork, Featured & Recommended region, waterfall, and native
  infinite feed share the same centered width.
- Steam's global top header, bottom footer, and full-page background/gradient
  layers remain full-width.
- Individual game pages are unchanged.

V81 REVIEW GRAPH PAINT-ORDER FIX
--------------------------------
- Fixes a graph that remained interactive after re-expanding but whose bars were
  invisible. A live DevTools test proved hiding #uw-review-pin-backdrop made the
  graph immediately reappear, confirming paint occlusion rather than data loss.
- The theme-owned backing plate remains behind the frozen review chrome at
  z-index 110. Steam's remembered graph branch now has a persistent z-index 130
  layer even while Steam changes its collapse/expand classes, and the ordinary
  pinned controls paint above it at z-index 140.
- The graph branch is targeted through UltraWide's own stable
  data-uw-review-graph-branch attribute rather than Steam's generated class names
  or English aria-label text.
- Steam still owns the graph DOM, hover details, dragging, and toggle behavior.
  UltraWide changes only paint order; no graph nodes are cloned or replaced.
- Main Store homepage files are unchanged from v80.

UltraWide 80.0.0
==================

V80 - GRAPH TOGGLE RACE / OBSERVER FEEDBACK FIX
-------------------------------------------------
- Individual game Store pages only. The main Store homepage files are unchanged from V79.
- The hide/show diagnostic exposed a self-triggering MutationObserver loop: UltraWide repeatedly rewrote the same --uw-review-pin-y value on pinned Steam nodes, and Chromium emitted a style mutation for every write. That caused another pin pass and another write every few milliseconds.
- Pin CSS variables are now written only when their value actually changes. Theme-only style mutations on already-pinned pieces are ignored by the review observer.
- Once Steam's native histogram wrapper is identified, UltraWide remembers that exact branch while Steam collapses it to zero height. The graph branch is no longer dropped from the pin set merely because it is temporarily invisible.
- Steam's graph wrapper keeps control of its own clipping/isolation during collapse/expand; UltraWide only applies the inverse-scroll transform needed to keep the section visually pinned.
- Graph-wrapper class changes get a short finite height-settling sequence (0/80/180/360ms) instead of a destructive mid-animation rediscovery. Repeated toggles cancel prior settle timers.
- No permanent polling was added. Language-independent role/DOM/geometry detection remains in place.
- V79 graph late-mount recovery, V77 mouse gutters/page-scroll handoff, V76 tall review viewport, and purchase-column behavior are preserved.

UltraWide 79.0.0
==================

V79 - DETERMINISTIC REVIEW GRAPH PINNING + EARLIER COLD-START FEEDBACK
----------------------------------------------------------------------
- Fixes the remaining intermittent review-graph blank area on individual game Store pages.
- V78 only forced rediscovery when a graph subtree was newly inserted. Steam can instead create the graph at zero size and later reveal/populate it through style/layout changes, so no child insertion is guaranteed.
- V79 enforces a simple invariant: every visible large pre-review role=img graph must be contained by a pinned header branch. If a graph becomes visible outside the cached pin set, UltraWide clears transforms and performs a clean rediscovery.
- Graph branches are explicitly added to pre-review chrome discovery and nested pin candidates are normalized so no element receives the inverse-scroll transform twice.
- A small finite set of post-mount graph-settle checks (120/350/800/1600/3000ms) catches size-only reveals without permanent polling.
- Detection remains language-independent: semantic role, DOM order, dimensions and containment are used; localized graph labels are not read.
- Cold-start feedback now uses a real fixed DOM notice scheduled as soon as home/app theme JavaScript is injected, rather than relying only on a body pseudo-element or waiting for DOMContentLoaded.
- The homepage layout/feed/masonry logic is unchanged; only its cold-start feedback path changed.
- App-page loading feedback can now render before DOMContentLoaded by attaching to body when available or html as a fallback.
- If a future cold launch remains completely black with no V79 notice, that means Millennium has not injected the theme JavaScript during that interval; theme code cannot render a message before it has been injected.
- V77 mouse gutters/page-scroll handoff, V76 tall review viewport/graph-collapse reclamation, and all purchase-column behavior are preserved.

UltraWide 78.0.0
==================

V78 - LATE-MOUNT REVIEW GRAPH PIN RECOVERY
-------------------------------------------
- Individual game Store pages only. The main Store homepage files are unchanged from V77.
- Fixes an intermittent review-graph failure caused by Steam mounting the histogram after UltraWide had already discovered and pinned the review header.
- The broken-state diagnostic showed zero graphs at debugger startup, followed by two fully rendered 250px-tall graph widgets later, with no JavaScript errors.
- V78 watches for newly inserted large role=img graph subtrees before the first native review card and performs one clean header rediscovery after they mount.
- Rediscovery first clears UltraWide paint transforms, so the new graph/header geometry is measured from Steam's natural layout rather than already-pinned coordinates.
- Normal review-card lazy loading continues to use the cached fast path; this does not turn ordinary review mutations into repeated full header scans.
- Detection uses semantic role, DOM order and geometry. It does not rely on English graph labels.
- V77 mouse gutters, page-scroll handoff, V76 tall review viewport, and graph-collapse space reclamation are preserved.

UltraWide 77.0.0
==================

V77 - REVIEW MOUSE GUTTERS + NATURAL SCROLL HANDOFF
----------------------------------------------------
- Individual game Store pages only. The main Store homepage files are unchanged.
- Narrows the Customer Reviews viewport slightly to preserve usable pointer space on both the left and right sides.
- Removes the vertical overscroll containment that previously trapped wheel/trackpad scrolling inside the review viewport.
- While the pointer is over reviews, reviews scroll normally. At the top/bottom boundary, continued vertical scrolling naturally chains to the outer Steam page.
- Horizontal overscroll remains contained.
- V76's taller review viewport and live graph-collapse space reclamation are preserved.

UltraWide 76.0.0
=================

V76 - TALLER REVIEW VIEWPORT / GRAPH-COLLAPSE SPACE FIX

- Individual-game Customer Reviews viewport is approximately twice as tall as V75: up to 2560px on tall ultrawide displays.
- The pinned review header remains native and React-owned; only its paint offset and theme-owned backdrop are managed by UltraWide.
- Fixes the large empty gap left after Steam's native Hide graph action. V73-V75 cached the backing-plate height while the graph was expanded; V76 recalculates the actual visible pinned-chrome height live.
- When #review_histograms_container is collapsed, histogram descendants are excluded from backdrop-height measurement while the native summary/filter rows continue to define the frozen header boundary.
- The review MutationObserver also watches inline style changes because Steam can alter graph visibility without replacing DOM nodes.
- Review scroll-padding now follows the measured pinned-header height rather than using a fixed 300px value.
- Main Store homepage files are byte-for-byte unchanged from V75. No homepage layout, feed, masonry, footer, startup, or scrolling code changed.

UltraWide 75.0.0
=================

V75 - COLD-START STATUS WITHOUT HOMEPAGE LAYOUT CHANGES

- Preserves the V74/V71 known-good homepage layout and infinite-scroll behavior.
- Adds only a presentation-layer cold-start status while Valve has painted the Store shell but has not yet mounted meaningful homepage content.
- The status reads "Loading Steam Store… UltraWide is waiting for Steam to finish loading."
- It is non-interactive, does not hide Steam content, and disappears immediately when the existing structural readiness gate detects native Store content.
- No homepage routing, masonry, feed, footer, balancing, or scroll algorithm is changed.
- App-page code is unchanged from V74.

DIAGNOSTIC NOTE
---------------
The V74 homepage debug capture showed the native feed continuing to append cards and grow document height with no captured runtime errors. V75 therefore treats the remaining black screen as a cold-start presentation gap rather than an infinite-scroll/layout failure.

UltraWide 74.0.0
=================

V74 - HOMEPAGE REGRESSION SAFETY / APP-PAGE ISOLATION

- The main Store homepage is restored to the exact known-good V71 home.js and home.css bytes.
- No homepage layout, infinite-feed, masonry, footer, or scroll behavior was modified in V74.
- webkit.js now has a hard URL guard in addition to Millennium's skin.json patch routing.
- If Steam reuses an app-page browser view and navigates it away from /app/<numeric-id>, UltraWide restores moved app-page nodes and disconnects its app observer instead of touching the new page.
- The app-page MatchRegexString is tightened to numeric Steam app URLs.
- V73 app-page review work is otherwise preserved.

IMPORTANT: V71 and V72 shipped byte-identical home.js/home.css files. The extra runtime isolation in V74 addresses the remaining plausible cross-page failure mode without changing the validated homepage implementation.

ULTRAWIDE
Version 73.0.0
Author: guyonphone

WHAT THIS THEME DOES
--------------------
UltraWide is a Steam Store theme for very wide displays. It provides a multi-lane
homepage, an expanded individual-game layout, deterministic purchase placement,
and a large in-page Customer Reviews viewport.


V73 REVIEW CHROME + COLD-START STATUS
-------------------------------------
- Replaces the single guessed review-header wrapper with a cached set of native
  pre-review chrome branches. This handles current Steam pages that split the
  review score, dropdown bar, active-filter row, and summary into separate
  generated DIV trees.
- The detector is localization-safe: it finds the first real review card using
  long-lived review hooks, Steam Community profile links, and data-miniprofile;
  then collects DOM branches that occur before that review stream.
- Pinned branches are cached until Steam actually replaces them. This prevents
  the v72 failure where a React mutation could re-run geometry detection after
  the header had already been transformed and cause the pin to disappear.
- A theme-owned, pointer-events-none backing plate sits behind the frozen native
  controls so scrolling reviews cannot show through gaps between Steam's
  separate header branches. Native controls remain in Steam's React tree.
- Cold starts now show a small "Loading Steam Store…" status card after a short
  grace period if Valve has only painted the empty dark Store canvas. The card
  never hides Steam content and disappears immediately when native content is
  ready. The same protection is present on individual app pages.


V72 REVIEW HEADER — NON-SEMANTIC STEAM CONTROL FALLBACK
--------------------------------------------------------
- Fixes a current Steam review template where the visible Review Type, Purchase
  Type, Language, Date Range, Playtime, and Display controls are generated
  clickable DIVs with no select/role/aria control metadata.
- The v70/v71 semantic detector therefore found zero native filter anchors and
  never applied the pinned-header class, allowing the entire header to scroll.
- V72 remains localization-safe: semantic controls are still preferred, but when
  none exist it identifies the compact full-width review chrome using DOM
  geometry rather than matching English labels.
- The existing native header is translated once per animation frame to cancel
  the internal review viewport's scroll offset. Steam retains React ownership;
  nothing in the native review header is cloned, removed, wrapped, or reparented.
- The chosen header is marked with data-uw-review-pin-source="semantic" or
  "geometry" to make future debugging straightforward.
- Main Store homepage files and the V71 cold-start behavior are unchanged.

V71 COLD-START / FIRST-PAINT SAFETY
-----------------------------------
- Theme display name is now "UltraWide".
- Fixes the intimidating black/empty Store canvas that could appear during a
  cold Steam launch after replacing theme files.
- The homepage now leaves Valve's native Store DOM untouched until Chromium has
  had a native paint opportunity and meaningful Store content is actually
  mounted.
- Mutation bursts during that boot window only schedule a tiny readiness check;
  they do not run waterfall discovery, deep scanning, fitting, or reflow work.
- Heavy rescue/deep-discovery jobs are staggered until after the first UltraWide
  layout frame instead of all running in the initial startup task.
- If Steam itself is slow to populate the page, the native Steam page remains
  visible and usable rather than activating an empty theme scaffold.
- The validated homepage placement/balancing algorithms are otherwise unchanged.
- App-page layout, purchase routing, and the V70 frozen review-header behavior
  are unchanged.

V70 FROZEN REVIEW HEADER FIX
----------------------------
- Fixes the v69 pinning bug seen on Steam templates where the review filters are
  siblings above #app_reviews_hash rather than descendants inside it.
- Review-header discovery now searches the complete native review root and stays
  language-independent by using controls, ids/classes, structure, and geometry.
- The Customer Reviews title/summary/filter chrome is visually frozen at the top
  while the existing internal viewport scrolls the review stream underneath it.
- Pinning uses one requestAnimationFrame-coalesced transform update per review
  scroll frame, avoiding position:sticky failures caused by Steam overflow or
  containment wrappers.
- Steam keeps ownership of every React review/header child. Nothing is cloned,
  wrapped, removed, or individually reparented.
- Main Store homepage files remain byte-for-byte unchanged from v69.

V69 STICKY REVIEW CONTROLS (SUPERSEDED BY V70)
------------------------------------------------
- The native Customer Reviews summary/filter header now remains pinned to the
  top of the internal review viewport while the review cards scroll beneath it.
- The sticky behavior is language-independent: it discovers actual filter/menu
  controls and structural containers rather than matching visible English text.
- No React-owned review/header nodes are cloned, wrapped, removed, or reparented.
  The theme adds only a CSS class to Steam's existing header ancestor.
- Filter changes are observed so a React-rebuilt header is automatically marked
  sticky again.
- Main Store homepage files remain unchanged from v68.

V68 COMPLIANCE / MAINTENANCE PASS
---------------------------------
- Theme identity is maintained by author "guyonphone".
- Uses vanilla browser-ready CSS; no Sass/Stylus/Less source is required.
- Uses custom Millennium Patches in skin.json. Do not combine this theme with
  UseDefaultPatches or Steam-WebKit entries.
- All JavaScript and CSS shipped by the theme is local. No foreign JS/CSS is
  imported or executed.
- The review continuation fetches JSON only from Steam's same-origin /appreviews
  endpoint and links only to Steam/Steam Community pages.
- No telemetry, analytics, cookies, private-information collection, or third-party
  user-data collection is implemented.

INDIVIDUAL GAME PAGE CHANGES
----------------------------
- Purchase information remains pinned to the right/AUX lane.
- Removed the obsolete V14/V15 review-card reparenting implementation. Individual
  review cards are never moved out of Steam's React-owned DOM tree.
- Steam's native review module remains intact inside a dedicated scroll viewport.
- "See More Reviews" loads additional Steam review batches inside that viewport.
- Steam's original full-reviews destination is preserved as "Open Full Reviews".
- Review filter detection is URL/value/structure-first. Visible English UI text is
  used only as a documented last-resort compatibility fallback.
- Review scrolling/lazy loading is throttled/coalesced to protect performance.

MAIN STORE HOMEPAGE
-------------------
The validated homepage layout remains functionally frozen in v68. home.js and
home.css received documentation/comment updates only; their layout algorithm was
not intentionally changed.

The homepage does still contain some English heading regexes because several Steam
homepage modules do not expose stable semantic identifiers in every build. Those
selectors are isolated to module discovery and existing structural/geometry checks
continue to serve as fallbacks where available. A future localization pass should
be validated separately so the stable homepage is not regressed.

FILES
-----
skin.json   Millennium metadata and URL patch mapping.
webkit.css  Styles for individual Steam app pages.
webkit.js   Layout/review behavior for individual Steam app pages.
home.css    Main Store homepage styles (stable/frozen behavior).
home.js     Main Store homepage behavior (stable/frozen behavior).
README.txt  This file.

MILLENNIUM SUBMISSION ITEMS STILL TO ADD
----------------------------------------
Before an official SteamBrew/Millennium website submission, add the listing-only
metadata once those assets/details exist:
- header_image
- splash_image
- github { owner, repo_name }

The GitHub repository must be public for submission.
