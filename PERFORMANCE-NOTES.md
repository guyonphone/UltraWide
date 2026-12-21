# UltraWide 87.1.1 verification

Replayed the captured Winter Sale DOM and native styles with representative populated shelves and an empty account section retaining Steam’s inline 456px minimum height. This isolates the empty-placeholder layout case; it does not capture the user’s live account state.

- Checked 1900, 1901, 2400, 3001, 5120 and 7680 CSS-pixel widths.
- On wide layouts, the empty account section shrinks from 456px to zero height. Inserting a sale or store capsule restores native sizing; removing it reclaims the space again.
- Clearing the native inline minimum after insertion lets the shelf follow its actual content height. Native display:none stays respected in both populated and empty states.
- The 1900px layout retains Steam’s original placeholder behavior.
- No shelf overlaps, horizontal overflow or JavaScript errors occurred in the tested states.
- In the representative 5120px replay, Under $10 moved upward by 328px after repacking. The exact movement depends on the account’s other shelves.
- Homepage JavaScript, individual-app files and theme options are unchanged from 87.1.0.
- The user verified the installed 87.1.1 theme in the signed-in Steam desktop client and confirmed the layout and continued recommendation scrolling work. No new recommendation-fetching or infinite-scroll code was added.

# UltraWide 87.1.0 verification

The current Winter Sale homepage HTML and native styles were replayed locally in Chromium 158 with the uploaded 87.0.0 homepage script. Valve’s scripts were disabled and artwork used representative placeholders, so this checks layout rather than account-specific recommendations or live carousel interactions.

- Reproduced the original Top New Releases collapse: at 5120 CSS pixels, the outer and inner module were only 100 pixels wide on a 4800-pixel homepage canvas.
- The patched outer and inner module fill their 1588-pixel column at the same viewport width.
- Checked 1900, 1901, 2400, 3001, 5120 and 7680 CSS-pixel window widths: no overlapping visible direct shelves, horizontal overflow or JavaScript errors.
- The native no-recommendations message uses centered text; its wrapper center is within 0.008 pixels of the viewport center at each checked width.
- The homepage JavaScript and both individual-app page files are byte-for-byte unchanged. Recommendation requests, feed visibility, native loading locks and filters retain their existing behavior.
- The user confirmed the recommendation stop also occurs with UltraWide disabled. This patch improves layout; it does not claim to resolve Steam’s empty/error response.

Final visual and carousel-interaction verification in the signed-in Steam desktop client remains necessary. Shared wrapper handling improves adaptation across the regular and seasonal homepage structures; wholly different future markup may need additional support.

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
