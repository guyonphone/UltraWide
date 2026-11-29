# UltraWide 87 performance and verification

## Card spacing and loading stability

At 3160 × 1626 CSS pixels, the vertical distance from a group’s last visible price or capsule to the next heading in that column fell from a median of 62 px to 46 px. The largest gap fell from 279 px to 67 px. Eight copies of the same public Steam batch, with two related tag shelves and a group of individual titles, supplied both layouts. At 7680 CSS pixels, the largest measured gap fell from 370 px in three columns to 76 px in four. Different recommendation mixes can leave different gaps.

Holding back all eight batches’ artwork showed why a feed can move while scrolling. In v86.0.2 the feed grew from 6423 px to 7017 px when the images arrived. In v87, reserving Steam’s usual header ratio held both measurements at 6632 px. An image with a different intrinsic ratio uses its own dimensions after loading.

## Scrolling and appending 50 batches

Local Chromium 158 replay at 3160 × 1626 CSS pixels used the same Store HTML, native styles and captured batch markup for both versions. Capsule and screenshot placeholders used representative aspect ratios. Default homepage options were enabled and the timing panel was off. These tests exclude Steam CDN latency and desktop-client GPU or monitor performance.

A steady-scroll test loaded 50 batches, then scrolled 180 CSS pixels on each of 120 animation frames from the start of the feed. A separate test ran Steam’s native autoloader and supplied 50 same-origin render responses with a controlled delay. Its driver scrolled to the bottom after each response. Each new layout can change when the native loader requests another batch. Browser timings cover the full workload, including Valve’s loader. Three paired steady-scroll runs and five paired append runs supplied the medians below.

| Workload | v86.0.2 | v87.0.0 |
| --- | ---: | ---: |
| Steady scroll, browser layout | 0.0 ms | 0.0 ms |
| Steady scroll, main-thread tasks | 868.1 ms | 747.1 ms |
| 50 appends, JavaScript | 316.6 ms | 245.3 ms |
| 50 appends, layout | 57.4 ms | 62.6 ms |
| 50 appends, style recalculation | 76.9 ms | 75.3 ms |
| 50 appends, main-thread tasks | 716.6 ms | 772.7 ms |

The median frame interval during steady scrolling was 16.7 ms in both versions. One v87 run peaked at 33.3 ms. Main-thread tasks include painting and hit-testing in addition to JavaScript and layout. The growing feed uses CSS and has no theme scroll listener or per-card size observer.

## Navigation and compatibility

A Chromium history test opened the 50th individual game. Steam’s cached-feed code restored its saved pixel offset after 250 ms. Returning at 3160 CSS pixels, resizing from 3160 to 5120, and resizing from 5120 to 2400 put the clicked game within one pixel of its original viewport position. The correction only runs on a history return and stops on user input or when the saved game is unavailable after eight seconds.

Additional checks covered the native Personal Calendar layout, the centered end-of-feed text, filtered games, native pagination, late upper shelves, viewport changes from 1900 to 7680 CSS pixels, toggling compact banners and a fourth column, and a local timing report with samples at batches 5, 25 and 50. The signed-in Windows Steam client and its account-specific recommendation mix are outside the replay.

## Version 86 baseline

### Measured homepage cost

Three paired Chromium 158 replays used the same saved November 29, 2026 public Steam homepage, native stylesheets, and 3160 × 1626 CSS-pixel viewport. Results are medians. The timing run isolated the theme by disabling Valve scripts, using placeholder images, and appending the same captured Steam render fragment 12 times while scrolling. The browser's Performance domain supplied cumulative JavaScript, style, and layout durations.

| Workload and measurement | v85 | v86 |
| --- | ---: | ---: |
| Startup JavaScript | 138.3 ms | 1.4 ms |
| Startup calls to getBoundingClientRect | 21,355 | 0 |
| 12 appends and scrolls, JavaScript | 9.6 ms | 0.5 ms |
| 12 appends and scrolls, layout | 43.4 ms | 24.2 ms |
| 12 appends and scrolls, style recalculation | 45.8 ms | 19.9 ms |

These figures measure local processing. Steam response time, image downloads, GPU work, and end-to-end desktop-client frame rate are outside this benchmark.

### How the layout works

The upper shelves share a CSS grid. A ResizeObserver tracks only direct shelf children, and writes their row spans together in an animation frame. Valve can insert, replace, hide, or resize shelves in place. The homepage recognizes the sections by their containers and feature identifiers.

The growing feed uses wrapping CSS columns. Its height is available synchronously when Steam appends results and checks whether another batch would fit. Flex placement also tolerates old inline grid spans in Steam's saved feed HTML. The footer's own wrapper follows the feed in visual flow. Normal scrolling runs no theme scroll handler.

The November Steam loader caches the bottom-of-feed trigger. Widening a deep feed can leave the old trigger below the new document bottom. A single observer reads browser-supplied page dimensions. On contraction or width change, the theme rechecks the threshold through the native feed element's predicate if present. When the visible viewport already qualifies, the native document scroll handler gets one opportunity to continue. Steam retains its in-flight guard, request parameters, filters, and end-of-feed handling.

### Verification

- Opened the public Steam Store in Chromium with the homepage patch and checked shelf placement, native tabs, the sign-in state, and the footer.
- Opened Portal 2's public app page and checked its middle column, purchase container in the right column, and review viewport.
- Replayed Steam's actual homepage autoloader with controlled recommendation data and captured render markup. Eight trips to the end at the recording size loaded 16 batches with at most one request in flight. Fetches settled while idle.
- Tested 1850, 1900, 1901, 2400, 3000, 3001, 3160, and 7680 CSS pixels across two browser runs. Verified column counts, a 4800-pixel maximum canvas, the footer below results, and continued loading after resize.
- Checked late and resized upper shelves, absence of overlapping measured shelves, hidden items, restored inline feed display, cached v85 spans, root replacement, duplicate injection, and same-document navigation.

The personalized feed in a signed-in Windows Steam client remains the final environment-specific check. Network conditions and the availability of account recommendations affect how quickly new games appear.

## Install and roll back

Fully exit Steam, back up the installed UltraWide folder, and extract the ZIP contents into that folder. Relaunch Steam with UltraWide selected. If needed, exit Steam, restore the backup, and relaunch.
