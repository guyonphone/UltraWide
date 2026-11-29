(() => {
    "use strict";

    /* V85: one runtime per document. Reinjection reuses the active runtime;
       reload the document to activate updated script bytes. No native API is patched. */
    const runtimeKey = "__uw86_HomeRuntime";
    if (window[runtimeKey]?.active) return;
    function isStoreHome() {
        return location.hostname === "store.steampowered.com" && location.pathname === "/";
    }
    if (!isStoreHome()) return;
    const runtime = (() => {
        const frames = new Set(), observers = new Set();
        const listeners = new AbortController();
        const runtime = { active: true, cleanup: null, signal: listeners.signal };
        const valid = () => {
            if (!runtime.active) return false;
            if (!isStoreHome()) { runtime.dispose(); return false; }
            return true;
        };
        runtime.frame = callback => {
            if (!runtime.active) return 0;
            const id = window.requestAnimationFrame(time => {
                frames.delete(id);
                if (valid()) callback(time);
            });
            frames.add(id);
            return id;
        };
        runtime.on = (target, type, callback, options) => {
            const opts = typeof options === "boolean" ? { capture: options } : (options || {});
            target.addEventListener(type, event => {
                if (valid()) callback(event);
            }, { ...opts, signal: listeners.signal });
        };
        runtime.observe = (Type, callback, options) => {
            const observer = new Type((...args) => { if (valid()) callback(...args); }, options);
            const observe = observer.observe.bind(observer);
            const disconnect = observer.disconnect.bind(observer);
            observer.observe = (...args) => {
                if (!runtime.active) return;
                observers.add(observer);
                return observe(...args);
            };
            observer.disconnect = () => { observers.delete(observer); disconnect(); };
            return observer;
        };
        runtime.dispose = () => {
            if (!runtime.active) return;
            runtime.active = false;
            listeners.abort();
            for (const id of frames) window.cancelAnimationFrame(id);
            for (const observer of observers) observer.disconnect();
            frames.clear(); observers.clear();
            const cleanup = runtime.cleanup;
            runtime.cleanup = null;
            cleanup?.();
        };
        // A bfcache page is suspended, not destroyed; keep its runtime for pageshow.
        window.addEventListener("pagehide", event => {
            if (!event.persisted) runtime.dispose();
        }, { signal: listeners.signal });
        return runtime;
    })();
    window[runtimeKey] = runtime;

    const uw64ReviewCache = new Map();
    const uw64ReviewBypassClicks = new WeakSet();
    let uw64ActiveExpansion = null;
    let uw64InlineReviewsInstalled = false;

    function text(el) {
        return ((el && el.textContent) || "")
            .replace(/\s+/g, " ")
            .trim();
    }

    function isVisible(el) {
        if (!el) return false;

        const s = getComputedStyle(el);

        if (
            s.display === "none" ||
            s.visibility === "hidden"
        ) {
            return false;
        }

        const r = el.getBoundingClientRect();

        return (
            r.width > 4 &&
            r.height > 4
        );
    }

    function uw64CommunityRoot(el) {
        return el?.closest?.(
            ".community_recommendations_by_steam_labs_ctn, .uw25-community-module"
        ) || null;
    }

    function uw64NormalizeReviewText(value) {
        return String(value || "")
            .replace(/&quot;/gi, '"')
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/&amp;/gi, "&")
            .replace(/\[(?:\/?)(?:h[1-6]|b|i|u|strike|spoiler|quote|code|pre|list|olist|table|tr|td|th)(?:=[^\]]*)?\]/gi, " ")
            .replace(/\[(?:url|img)(?:=[^\]]*)?\]/gi, " ")
            .replace(/\[\*\]/g, " ")
            .replace(/[“”]/g, '"')
            .replace(/[‘’]/g, "'")
            .replace(/\.{3,}|…/g, " ")
            .replace(/[^\p{L}\p{N}]+/gu, " ")
            .replace(/\s+/g, " ")
            .trim()
            .toLowerCase();
    }

    function uw64FindReviewScope(trigger, community) {
        const directReview = trigger?.closest?.('[id^="Review"].review_box');
        if (directReview) return directReview;

        let node = trigger;
        let fallback = trigger.parentElement || community;

        for (let i = 0; node && node !== community && i < 10; i += 1) {
            node = node.parentElement;
            if (!node) break;

            if (/^Review\d+$/i.test(node.id || "")) return node;

            const r = node.getBoundingClientRect();
            const t = text(node);

            if (
                r.width >= 260 &&
                r.width <= 1100 &&
                r.height >= 90 &&
                t.length >= 80 &&
                t.length <= 7000
            ) {
                fallback = node;

                if (
                    /played\s+[\d,.]+\s*hrs?/i.test(t) ||
                    node.querySelector('a[href*="steamcommunity.com/profiles/"], a[href*="steamcommunity.com/id/"]')
                ) {
                    return node;
                }
            }
        }

        return fallback || community;
    }

    function uw64FindRecommendationId(scope) {
        if (!scope) return null;

        const own = String(scope.id || "").match(/^Review(\d+)$/i);
        if (own) return own[1];

        const nested = scope.querySelector?.('[id^="Review"]');
        const nestedMatch = String(nested?.id || "").match(/^Review(\d+)$/i);
        return nestedMatch ? nestedMatch[1] : null;
    }

    function uw64FindExcerpt(scope, trigger) {
        if (!scope) return null;

        const triggerRect = trigger?.getBoundingClientRect?.();
        let best = null;
        let bestScore = -Infinity;

        const candidates = Array.from(
            scope.querySelectorAll("p, blockquote, div, span")
        );

        for (const el of candidates) {
            if (el === trigger || el.contains(trigger)) continue;
            if (!isVisible(el)) continue;

            const value = text(el);
            if (value.length < 55 || value.length > 2400) continue;
            if (/read entire review/i.test(value)) continue;
            if (/^played\s+[\d,.]+\s*hrs?/i.test(value)) continue;
            if (/people found this review helpful/i.test(value)) continue;
            if (/^\d+\s+of\s+\d+\s+reviews?$/i.test(value)) continue;

            const r = el.getBoundingClientRect();
            if (r.width < 180 || r.height < 20) continue;

            let score = Math.min(value.length, 1100);

            if (/\.{3}\s*["']?$|…\s*["']?$/.test(value)) score += 500;
            if (/^["“].+["”]?$/s.test(value)) score += 80;

            if (triggerRect && r.bottom <= triggerRect.top + 80) {
                score += Math.max(0, 250 - Math.abs(triggerRect.top - r.bottom));
            }

            const childTextBlocks = Array.from(el.children)
                .filter(child => text(child).length > 45).length;
            score -= childTextBlocks * 120;

            if (score > bestScore) {
                best = el;
                bestScore = score;
            }
        }

        return best;
    }

    function uw64FindAppId(trigger, scope, community) {
        let node = trigger;

        for (let depth = 0; node && depth < 10; depth += 1, node = node.parentElement) {
            const links = node.querySelectorAll?.('a[href*="/app/"]') || [];
            const ids = new Set();

            for (const link of links) {
                const match = String(link.href || "").match(/\/app\/(\d+)/);
                if (match) ids.add(match[1]);
            }

            if (ids.size === 1) return [...ids][0];
            if (node === community) break;
        }

        for (const root of [scope, scope?.closest?.('.community_recommendation_app'), community]) {
            if (!root) continue;

            for (const el of root.querySelectorAll('a[href*="/app/"], img[src*="/steam/apps/"]')) {
                const raw = el.href || el.src || "";
                const match = String(raw).match(/(?:\/app\/|\/steam\/apps\/)(\d+)/);
                if (match) return match[1];
            }
        }

        return null;
    }

    function uw64FindSteamId(scope) {
        if (!scope) return null;

        const profile = scope.querySelector(
            'a[href*="steamcommunity.com/profiles/"]'
        );

        const match = String(profile?.href || "").match(/\/profiles\/(\d{15,20})/);
        return match ? match[1] : null;
    }

    async function uw64FetchReviewPage(
        appid,
        cursor = "*",
        filter = "recent",
        dayRange = null
    ) {
        const params = new URLSearchParams({
            json: "1",
            filter,
            language: "all",
            review_type: "all",
            purchase_type: "all",
            num_per_page: "100",
            filter_offtopic_activity: "0",
            cursor
        });

        if (filter === "all" && dayRange) {
            params.set("day_range", String(dayRange));
        }

        const response = await fetch(
            `/appreviews/${encodeURIComponent(appid)}?${params.toString()}`,
            {
                signal: runtime.signal,
                credentials: "same-origin",
                cache: "no-store"
            }
        );

        if (!response.ok) {
            throw new Error(`Steam reviews request failed (${response.status})`);
        }

        const data = await response.json();
        if (!runtime.active || !isStoreHome()) throw new Error("Review request cancelled");
        if (!data || data.success !== 1 || !Array.isArray(data.reviews)) {
            throw new Error("Steam returned an invalid reviews response");
        }

        return data;
    }

    function uw64ReviewMatches(review, normalizedExcerpt, steamid, recommendationid) {
        if (!review) return false;

        if (
            recommendationid &&
            String(review.recommendationid || "") === String(recommendationid)
        ) {
            return true;
        }

        if (
            steamid &&
            String(review.author?.steamid || "") === String(steamid)
        ) {
            return true;
        }

        if (!normalizedExcerpt || normalizedExcerpt.length < 30) return false;

        const full = uw64NormalizeReviewText(review.review);
        const probeLength = Math.min(180, normalizedExcerpt.length);
        const probe = normalizedExcerpt.slice(0, probeLength);

        if (probe.length >= 30 && full.includes(probe)) return true;

        const shortProbe = normalizedExcerpt.slice(
            0,
            Math.min(85, normalizedExcerpt.length)
        );
        return shortProbe.length >= 40 && full.includes(shortProbe);
    }

    function uw64ReviewCacheFor(appid) {
        const key = String(appid);
        let cache = uw64ReviewCache.get(key);

        if (!cache) {
            cache = {
                reviews: [],
                recommendationIds: new Set(),
                states: new Map()
            };
            uw64ReviewCache.set(key, cache);
        }

        return cache;
    }

    function uw64MergeReviews(cache, reviews) {
        for (const review of reviews || []) {
            const id = String(review?.recommendationid || "");
            if (id && cache.recommendationIds.has(id)) continue;
            if (id) cache.recommendationIds.add(id);
            cache.reviews.push(review);
        }
    }

    async function uw64ResolveFullReview(appid, excerpt, steamid, recommendationid) {
        const normalizedExcerpt = uw64NormalizeReviewText(excerpt);
        const cache = uw64ReviewCacheFor(appid);

        const cachedMatch = cache.reviews.find(review =>
            uw64ReviewMatches(
                review,
                normalizedExcerpt,
                steamid,
                recommendationid
            )
        );
        if (cachedMatch) return cachedMatch;

        /* Exact DOM recommendation ids make the common path very reliable.
           If a review is not in the recent stream, updated/all are cheap
           click-time fallbacks and do not affect page scrolling. */
        const strategies = [
            { filter: "recent", maxPages: recommendationid ? 8 : 4 },
            { filter: "updated", maxPages: recommendationid ? 5 : 2 },
            { filter: "all", maxPages: 1, dayRange: 365 }
        ];

        for (const strategy of strategies) {
            const stateKey = `${strategy.filter}:${strategy.dayRange || 0}`;
            let state = cache.states.get(stateKey);

            if (!state) {
                state = {
                    cursor: "*",
                    cursors: new Set(),
                    exhausted: false,
                    pages: 0
                };
                cache.states.set(stateKey, state);
            }

            for (
                let i = state.pages;
                i < strategy.maxPages && !state.exhausted;
                i += 1
            ) {
                const cursor = state.cursor || "*";
                if (state.cursors.has(cursor)) {
                    state.exhausted = true;
                    break;
                }


                const data = await uw64FetchReviewPage(
                    appid,
                    cursor,
                    strategy.filter,
                    strategy.dayRange || null
                );

                state.cursors.add(cursor);
                state.pages += 1;
                uw64MergeReviews(cache, data.reviews);

                const found = data.reviews.find(review =>
                    uw64ReviewMatches(
                        review,
                        normalizedExcerpt,
                        steamid,
                        recommendationid
                    )
                );
                const next = String(data.cursor || "");
                if (!next || next === cursor || data.reviews.length === 0 || strategy.filter === "all") {
                    state.exhausted = true;
                } else {
                    state.cursor = next;
                }
                if (found) return found;

                if (strategy.filter === "all") {
                    state.exhausted = true;
                    break;
                }

            }
        }

        return cache.reviews.find(review =>
            uw64ReviewMatches(
                review,
                normalizedExcerpt,
                steamid,
                recommendationid
            )
        ) || null;
    }

    /* V85: build only allowlisted elements. Review text never becomes HTML,
       URLs, attributes, or executable markup. Unclosed spoilers stay hidden. */
    function uw85RenderReview(value) {
        const fragment = document.createDocumentFragment();
        const stack = [{ node: fragment, tag: "" }];
        const tags = { b: "strong", i: "em", u: "u", strike: "s", quote: "blockquote",
            code: "pre", pre: "pre", h1: "h3", h2: "h4", h3: "h5",
            list: "ul", olist: "ol" };
        const tokens = String(value || "").split(/(\[\/?[a-z0-9_*]+(?:=[^\]]*)?\])/gi);
        for (const token of tokens) {
            const parent = () => stack[stack.length - 1].node;
            const match = token.match(/^\[(\/)?([a-z0-9_*]+)(?:=[^\]]*)?\]$/i);
            if (!match) { parent().appendChild(document.createTextNode(token)); continue; }
            const closing = !!match[1], tag = match[2].toLowerCase();
            if (closing) {
                for (let i = stack.length - 1; i > 0; i--) {
                    if (stack[i].tag === tag) { stack.length = i; break; }
                    if (stack[i].tag === "spoiler") break;
                }
                continue;
            }
            if (stack.length >= 64) {
                parent().appendChild(document.createTextNode(token));
                continue;
            }
            if (tag === "spoiler") {
                const details = document.createElement("details");
                details.className = "uw85-spoiler";
                const summary = document.createElement("summary");
                summary.textContent = "Reveal spoiler";
                details.appendChild(summary);
                parent().appendChild(details);
                const body = document.createElement("div");
                details.appendChild(body);
                stack.push({node: body, tag});
            } else if (tag === "*") {
                if (stack[stack.length - 1].tag === "*") stack.pop();
                const li = document.createElement("li");
                parent().appendChild(li);
                stack.push({ node: li, tag });
            } else if (tags[tag]) {
                const el = document.createElement(tags[tag]);
                parent().appendChild(el);
                stack.push({node: el, tag});
            }
            // Unsupported URL/image/table wrappers are omitted; their text remains.
        }
        return fragment;
    }

    function uw64SetExpandedGeometry(state, enabled) {
        const community = state?.community;
        const app = state?.app;
        const scope = state?.scope;

        community?.classList.toggle("uw64-review-open", !!enabled);
        app?.classList.toggle("uw64-review-open-card", !!enabled);
        scope?.classList.toggle("uw64-review-open-box", !!enabled);
    }

    function uw64RestoreActiveExpansion() {
        const state = uw64ActiveExpansion;
        uw64ActiveExpansion = null;
        if (!state) return;

        uw64SetExpandedGeometry(state, false);

        if (state.excerpt?.isConnected) {
            state.excerpt.classList.remove("uw64-review-excerpt-hidden");
        }

        if (state.trigger?.isConnected) {
            state.trigger.classList.remove("uw64-review-trigger-expanded");
            if (state.originalLabel) {
                state.trigger.textContent = state.originalLabel;
            }
        }

        state.panel?.remove();
    }

    function uw64MakeInlinePanel(
        trigger,
        excerptEl,
        review,
        originalHref,
        community,
        scope
    ) {
        uw64RestoreActiveExpansion();

        const panel = document.createElement("div");
        panel.className = "uw64-inline-review";

        const body = document.createElement("div");
        body.className = "uw64-inline-review-text";
        body.appendChild(uw85RenderReview(review.review));

        const actions = document.createElement("div");
        actions.className = "uw64-inline-review-actions";

        const collapse = document.createElement("button");
        collapse.type = "button";
        collapse.className = "uw64-inline-review-collapse";
        collapse.textContent = "Collapse Review";
        runtime.on(collapse, "click", event => {
            event.preventDefault();
            event.stopPropagation();
            uw64RestoreActiveExpansion();
        });
        actions.appendChild(collapse);

        if (originalHref) {
            const original = document.createElement("button");
            original.type = "button";
            original.className = "uw64-inline-review-original";
            original.textContent = "Open Original";
            runtime.on(original, "click", event => {
                event.preventDefault();
                event.stopPropagation();
                uw64ReviewBypassClicks.add(trigger);
                trigger.click();
            });
            actions.appendChild(original);
        }

        panel.append(body, actions);

        if (excerptEl?.parentElement) {
            excerptEl.insertAdjacentElement("afterend", panel);
            excerptEl.classList.add("uw64-review-excerpt-hidden");
        } else {
            trigger.parentElement?.insertBefore(panel, trigger);
        }

        const originalLabel = text(trigger) || "Read Entire Review";
        trigger.textContent = "Collapse Review";
        trigger.classList.add("uw64-review-trigger-expanded");

        const app = scope?.closest?.(".community_recommendation_app") || null;

        uw64ActiveExpansion = {
            trigger,
            excerpt: excerptEl,
            panel,
            originalLabel,
            community,
            scope,
            app
        };

        uw64SetExpandedGeometry(uw64ActiveExpansion, true);

        /* Keep the review readable even when it is very long. The module grows
           a little, then the text itself scrolls rather than escaping Steam's
           carousel geometry. */
        runtime.frame(() => {
            if (!panel.isConnected) return;
            body.scrollTop = 0;
            panel.scrollIntoView({
                block: "nearest",
                behavior: "smooth"
            });
        });
    }

    function uw64MakeLoadingPanel(trigger, excerptEl) {
        const panel = document.createElement("div");
        panel.className = "uw64-inline-review uw64-inline-review-loading";
        panel.textContent = "Loading full review…";

        if (excerptEl?.parentElement) {
            excerptEl.insertAdjacentElement("afterend", panel);
        } else {
            trigger.parentElement?.insertBefore(panel, trigger);
        }

        return panel;
    }

    function uw64InlineReviewError(panel, trigger, message) {
        if (!panel?.isConnected) return;

        panel.classList.remove("uw64-inline-review-loading");
        panel.classList.add("uw64-inline-review-error");
        panel.textContent = "Steam did not return this exact review inline. ";

        const original = document.createElement("button");
        original.type = "button";
        original.className = "uw64-inline-review-original";
        original.textContent = "Open Original Review";
        runtime.on(original, "click", event => {
            event.preventDefault();
            event.stopPropagation();
            uw64ReviewBypassClicks.add(trigger);
            trigger.click();
        });

        panel.appendChild(original);
        console.warn("[Ultrawide] Inline review expansion failed:", message);
    }

    async function uw64HandleReviewClick(event, trigger, community) {
        if (uw64ReviewBypassClicks.has(trigger)) {
            uw64ReviewBypassClicks.delete(trigger);
            return;
        }

        if (trigger.classList.contains("uw64-review-trigger-expanded")) {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            uw64RestoreActiveExpansion();
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();

        const scope = uw64FindReviewScope(trigger, community);
        const excerptEl = uw64FindExcerpt(scope, trigger);
        const excerpt = text(excerptEl);
        const appid = uw64FindAppId(trigger, scope, community);
        const steamid = uw64FindSteamId(scope);
        const recommendationid = uw64FindRecommendationId(scope);
        const originalHref = trigger.href || trigger.getAttribute?.("href") || "";

        uw64RestoreActiveExpansion();
        const loading = uw64MakeLoadingPanel(trigger, excerptEl);

        if (!appid || (excerpt.length < 20 && !recommendationid)) {
            uw64InlineReviewError(
                loading,
                trigger,
                `missing ${!appid ? "appid" : "review identity"}`
            );
            return;
        }

        try {
            const review = await uw64ResolveFullReview(
                appid,
                excerpt,
                steamid,
                recommendationid
            );

            if (!loading.isConnected) return;

            if (!review?.review) {
                uw64InlineReviewError(
                    loading,
                    trigger,
                    `matching review not found (recommendationid=${recommendationid || "unknown"})`
                );
                return;
            }

            loading.remove();
            uw64MakeInlinePanel(
                trigger,
                excerptEl,
                review,
                originalHref,
                community,
                scope
            );
        } catch (error) {
            if (!runtime.active || !loading.isConnected) return;
            uw64InlineReviewError(
                loading,
                trigger,
                error?.message || String(error)
            );
        }
    }

    function uw64InstallInlineReviews() {
        if (uw64InlineReviewsInstalled) return;
        uw64InlineReviewsInstalled = true;

        runtime.on(document, 
            "click",
            event => {
                const target = event.target instanceof Element
                    ? event.target
                    : null;
                if (!target) return;

                const trigger = target.closest("a, button, [role='button']");
                if (!trigger) return;

                const community = uw64CommunityRoot(trigger);
                if (!community) return;

                const label = text(trigger);
                if (!/^read entire review$/i.test(label) &&
                    !trigger.classList.contains("uw64-review-trigger-expanded")) {
                    return;
                }

                void uw64HandleReviewClick(event, trigger, community);
            },
            true
        );
    }

    // Remember the clicked game for this history entry. Steam's own cached
    // home_scroll is a pixel offset; a change in column count moves the card.
    const returnKey = 'uw-home-return';
    function entryId() {
        return window.navigation?.currentEntry?.key || location.href;
    }

    runtime.on(document, 'click', event => {
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const link = event.target.closest?.('#content_more a[href]');
        if (!link || (link.target && link.target !== '_self') || link.origin !== location.origin) return;
        const app = link.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1];
        if (!app) return;
        const feed = document.getElementById('content_more');
        const path = [];
        for (let node = link; node !== feed; node = node.parentElement) {
            path.unshift(Array.prototype.indexOf.call(node.parentElement.children, node));
        }
        try {
            sessionStorage.setItem(returnKey, JSON.stringify({ entry: entryId(), app, path, top: link.getBoundingClientRect().top }));
        } catch (_) { /* Steam can restrict session storage. */ }
    }, { capture: true, passive: true });

    let stopReturn;
    function restoreGame() {
        if (stopReturn) return;
        let saved;
        try { saved = JSON.parse(sessionStorage.getItem(returnKey)); } catch (_) { return; }
        const feed = document.getElementById('content_more');
        if (!feed || saved?.entry !== entryId() || !/^\d+$/.test(saved.app) || !Array.isArray(saved.path) ||
            !Number.isFinite(saved.top)) return;
        const controller = new AbortController();
        let frame = 0, settle = 0, finish = 0;
        let link;
        function correct() {
            if (!link?.isConnected) return;
            const rect = link.getBoundingClientRect();
            if (!rect.height) return;
            const delta = rect.top - Math.min(saved.top, window.innerHeight - 48);
            if (Math.abs(delta) > 4) window.scrollBy({ top: delta, behavior: 'instant' });
        }
        function locate() {
            link = saved.path.reduce((node, index) => node?.children[index], feed);
            if (!(link instanceof HTMLAnchorElement) ||
                link.pathname.match(/^\/app\/(\d+)(?:\/|$)/)?.[1] !== saved.app) {
                link = feed.querySelector(`a[href*="/app/${saved.app}/"]`);
            }
            if (!link) return;
            observer.disconnect();
            frame = requestAnimationFrame(correct);
            // Steam also restores home_scroll after 250ms on a feed cache hit.
            settle = setTimeout(correct, 350);
            finish = setTimeout(() => { correct(); stop(); }, 900);
        }
        const observer = new MutationObserver(locate);
        function stop() {
            controller.abort();
            observer.disconnect();
            cancelAnimationFrame(frame);
            clearTimeout(settle);
            clearTimeout(finish);
            clearTimeout(deadline);
            runtime.signal.removeEventListener('abort', stop);
            try { sessionStorage.removeItem(returnKey); } catch (_) {}
            stopReturn = null;
        }
        stopReturn = stop;
        const deadline = setTimeout(stop, 8000);
        for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'pagehide']) {
            window.addEventListener(type, stop, { capture: true, passive: true, signal: controller.signal });
        }
        runtime.signal.addEventListener('abort', stop, { once: true });
        observer.observe(feed, { childList: true });
        locate();
    }
    function isTraversal() {
        return performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    }
    runtime.on(window, 'pageshow', event => {
        if (event.persisted || isTraversal()) restoreGame();
    });
    if (document.readyState === 'complete' && isTraversal()) restoreGame();

    // Only the upper shelves need height measurements. Steam owns the feed and
    // reads its height synchronously immediately after appending each batch.
    const shelfSelector = '.home_page_body_ctn > .main_content_ctn';
    const wide = matchMedia('(min-width: 1901px)');
    const rowPixels = 4; // grid-auto-rows in home.css
    const shelfGap = 16;
    let main = null;
    const observed = new Set();

    const pendingRows = new Map();
    let shelfFrame = 0;
    const sizes = runtime.observe(ResizeObserver, entries => {
        for (const entry of entries) {
            const shelf = entry.target;
            if (!observed.has(shelf)) continue;
            const height = entry.borderBoxSize[0].blockSize;
            pendingRows.set(shelf, height > 0 ? Math.ceil((height + shelfGap) / rowPixels) : 1);
        }
        if (!pendingRows.size || shelfFrame) return;
        shelfFrame = runtime.frame(() => {
            shelfFrame = 0;
            for (const [shelf, rows] of pendingRows) {
                const value = String(rows);
                if (shelf.style.getPropertyValue('--uw-shelf-rows') !== value) {
                    shelf.style.setProperty('--uw-shelf-rows', value);
                }
            }
            if (pendingRows.size && main) main.classList.add('uw-packed');
            pendingRows.clear();
        });
    });

    // The November Store's autoloader caches (feed top + height - 750).
    // It refreshes the cache only after scrolling past the old value. After
    // widening a deep feed that position can be beyond the document bottom.
    // Use the element's own predicate to refresh its cache on contraction.
    // Pagination, request locks, filtering, and retry behavior belong to Steam.
    let lastPageSize;
    let refreshFrame = 0;
    const pageSize = runtime.observe(ResizeObserver, ([entry]) => {
        const size = entry.borderBoxSize[0];
        const changed = !lastPageSize || size.inlineSize !== lastPageSize.inlineSize ||
            size.blockSize < lastPageSize.blockSize;
        lastPageSize = size;
        if (!changed || refreshFrame) return;
        refreshFrame = runtime.frame(() => {
            refreshFrame = 0;
            const feed = document.getElementById('content_more');
            if (typeof feed?.BShouldTrigger !== 'function' ||
                typeof feed.BCheckAndLogView !== 'function' || !feed.getClientRects().length) return;
            feed.BShouldTrigger(Number.MAX_SAFE_INTEGER);
            if (!feed.bTriggerActive && feed.BShouldTrigger(window.scrollY + window.innerHeight)) {
                document.dispatchEvent(new Event('scroll'));
            }
        });
    });

    function watchShelf(node) {
        if (!(node instanceof HTMLElement) || node.matches('script, style, link, template, input[type="hidden"]')) return;
        if (observed.has(node)) return;
        observed.add(node);
        sizes.observe(node, { box: 'border-box' });
    }

    function forgetShelf(node) {
        if (!observed.delete(node)) return;
        sizes.unobserve(node);
        pendingRows.delete(node);
        node.style.removeProperty('--uw-shelf-rows');
    }

    function clearShelves() {
        sizes.disconnect();
        pendingRows.clear();
        for (const node of observed) node.style.removeProperty('--uw-shelf-rows');
        observed.clear();
        main?.classList.remove('uw-packed');
    }

    // Follow direct ancestors for whole-container replacement. After mount,
    // carousel, image, and recommendation subtree mutations never enter here.
    const mounts = runtime.observe(MutationObserver, records => {
        if (!main?.isConnected) {
            if (main || records.some(record => Array.from(record.addedNodes).some(node =>
                node instanceof Element && (node.matches(shelfSelector) || node.querySelector(shelfSelector))
            ))) bind();
            return;
        }
        for (const record of records) {
            if (record.target !== main) continue;
            for (const node of record.removedNodes) forgetShelf(node);
            for (const node of record.addedNodes) watchShelf(node);
        }
    });

    function bind() {
        mounts.disconnect();
        clearShelves();
        main = null;
        pageSize.disconnect();
        lastPageSize = null;
        main = document.querySelector(shelfSelector);
        if (!main) {
            // A cold or partially mounted document has no shelf container yet.
            mounts.observe(document.documentElement, { childList: true, subtree: true });
            return;
        }
        pageSize.observe(main.parentElement, { box: 'border-box' });
        for (let node = wide.matches ? main : main.parentElement; node; node = node.parentElement) {
            mounts.observe(node, { childList: true });
        }
        if (wide.matches) for (const shelf of main.children) watchShelf(shelf);
    }

    runtime.on(wide, 'change', bind);
    runtime.cleanup = () => {
        clearShelves();
        uw64RestoreActiveExpansion();
        document.documentElement?.classList.remove('uw-home');
    };
    function start() {
        document.documentElement.classList.add('uw-home');
        uw64InstallInlineReviews();
        bind();
    }
    if (document.documentElement) {
        start();
    } else {
        const rootMount = runtime.observe(MutationObserver, () => {
            if (!document.documentElement) return;
            rootMount.disconnect();
            start();
        });
        rootMount.observe(document, { childList: true });
    }
    function checkRoute() {
        if (!isStoreHome()) runtime.dispose();
    }
    window.addEventListener('popstate', checkRoute, { signal: runtime.signal });
    window.navigation?.addEventListener('currententrychange', checkRoute, { signal: runtime.signal });
})();
