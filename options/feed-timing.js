(() => {
    'use strict';
    if (location.hostname !== 'store.steampowered.com' || location.pathname !== '/') return;

    function start() {
        const feed = document.getElementById('content_more');
        if (!feed || document.getElementById('uw-feed-timing')) return;
        const panel = document.createElement('aside');
        panel.id = 'uw-feed-timing';
        panel.setAttribute('aria-label', 'Recommendation feed timing');
        panel.style.cssText = 'position:fixed;bottom:12px;right:12px;z-index:100000;background:#182a3b;color:#eee;padding:8px 12px;border-radius:4px;font:13px sans-serif;display:flex;align-items:center;gap:10px';
        const label = document.createElement('span');
        const details = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = 'Timings';
        const readings = document.createElement('pre');
        readings.style.cssText = 'margin:4px 0;user-select:text';
        details.append(summary, readings);
        const save = document.createElement('button');
        save.type = 'button';
        save.textContent = 'Save report';
        const close = document.createElement('button');
        close.type = 'button';
        close.textContent = 'Close';
        panel.append(label, details, save, close);
        document.body.append(panel);

        const samples = [];
        const recent = [];
        const milestones = new Set([5, 25, 50]);
        let batches = 0;
        let previousIndex = Number(feed.index) || 0;
        let lastAppend = performance.now();
        let ended = false;
        const lifetime = new AbortController();
        let pendingImages = 0;
        const marks = [];
        const resources = new PerformanceObserver(list => collect(list.getEntries()));
        resources.observe({ type: 'resource', buffered: true });

        function collect(entries) {
            for (const entry of entries) {
                const url = new URL(entry.name);
                if (url.origin === location.origin && url.pathname.replace(/\/$/, '') === '/explore/render') {
                    recent.push(entry);
                    if (recent.length > 8) recent.shift();
                    for (const mark of marks) matchRequest(mark);
                }
            }
        }
        function matchRequest(mark) {
            const entry = recent.findLast(e => e.responseEnd >= mark.start && e.responseEnd <= mark.appended + 1);
            if (!entry) return;
            mark.sample.response_ms = Math.round(entry.responseEnd - entry.startTime);
            mark.sample.response_to_insert_ms = Math.max(0, Math.round(mark.appended - entry.responseEnd));
            if (mark.ready !== null) mark.sample.request_to_image_frame_ms = Math.round(mark.ready - entry.startTime);
        }
        function status() {
            const detail = pendingImages ? ' · waiting for artwork' : ended ? ' · finished' : '';
            label.textContent = `Feed timing · ${batches} batches${detail}`;
            save.disabled = pendingImages > 0;
            details.hidden = !samples.length;
            if (ended && !pendingImages) {
                collect(resources.takeRecords());
                resources.disconnect();
            }
            if (samples.length) readings.textContent = samples.map(sample => {
                const value = sample.request_to_image_frame_ms;
                return `Batch ${sample.batch}  ${value === null ? '—' : value + ' ms'}`;
            }).join('\n');
        }
        function measure(nodes, start, appended) {
            const sample = { batch: batches, viewport_css_px: window.innerWidth, response_ms: null,
                response_to_insert_ms: null, insert_to_image_frame_ms: null, request_to_image_frame_ms: null };
            samples.push(sample);
            // Only consider artwork from this append. Steam may hide owned games.
            const images = nodes.flatMap(n => Array.from(n.querySelectorAll('.capsule_image_ctn img')))
                .filter(img => !img.closest('.filtered_capsule, [hidden]') && img.getClientRects().length);
            const mark = { sample, start, appended, ready: null };
            marks.push(mark);
            pendingImages++;
            matchRequest(mark);
            const listeners = new AbortController();
            let frame = 0;
            function release() {
                listeners.abort();
                clearTimeout(timeout);
                cancelAnimationFrame(frame);
                lifetime.signal.removeEventListener('abort', release);
                collect(resources.takeRecords());
                matchRequest(mark);
                pendingImages--;
                status();
            }
            function check() {
                if (frame || !images.some(i => i.complete && i.naturalWidth > 1)) return;
                frame = requestAnimationFrame(() => {
                    const ready = performance.now();
                    sample.insert_to_image_frame_ms = Math.round(ready - appended);
                    mark.ready = ready;
                    release();
                });
            }
            const timeout = setTimeout(release, 10000);
            lifetime.signal.addEventListener('abort', release, { once: true });
            for (const img of images) img.addEventListener('load', check, { signal: listeners.signal });
            check();
        }

        const appends = new MutationObserver(records => {
            if (Number.isInteger(feed.index) && feed.index <= previousIndex) return;
            const nodes = records.flatMap(r => Array.from(r.addedNodes)).filter(n =>
                n instanceof HTMLElement && n.matches('.home_pagecontent_ctn, [data-ds-appid], [data-ds-packageid], [data-ds-bundleid]'));
            if (!nodes.length) return;
            // A cache restore can insert dozens of old batches in one mutation.
            if (Number.isInteger(feed.index)) previousIndex = feed.index;
            const now = performance.now();
            batches++;
            if (milestones.has(batches)) measure(nodes, lastAppend, now);
            lastAppend = now;
            if (batches >= 50) finish();
            status();
        });
        appends.observe(feed, { childList: true });
        const end = new MutationObserver(() => {
            if (ends.some(e => e.getClientRects().length)) finish();
        });
        const ends = ['content_out', 'content_none', 'content_login'].map(id => document.getElementById(id)).filter(Boolean);
        for (const e of ends) end.observe(e, { attributes: true, attributeFilter: ['style','class','hidden'] });
        function finish() {
            ended = true;
            appends.disconnect();
            end.disconnect();
            status();
        }
        function dispose() {
            finish();
            lifetime.abort();
            resources.disconnect();
            panel.remove();
        }
        save.onclick = () => {
            const report = { theme: '87.0.0', observed_batches: batches, samples,
                measurement: 'First animation frame after a thumbnail from the new batch is ready. Missing timings are null.' };
            const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = 'UltraWide-feed-timing.json';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
        close.onclick = dispose;
        window.addEventListener('pagehide', e => { if (!e.persisted) dispose(); }, { signal: lifetime.signal });
        window.navigation?.addEventListener('currententrychange', () => {
            if (location.pathname !== '/') dispose();
        }, { signal: lifetime.signal });
        if (ends.some(e => e.getClientRects().length)) finish();
        else status();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
})();
