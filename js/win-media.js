// Loads the decorative background video only where it is affordable: a wide screen, no data-saver, no
// slow connection and no reduced-motion preference. Everyone else keeps the poster still, so a phone on
// mobile data does not download the 15 MB clip.
//
// Blazor Server replaces the prerendered markup with fresh elements once its circuit connects, so
// attaching the video straight away would download it twice (once per element). Instead we wait for
// the DOM to go quiet (or ~4 s at most) and attach to whatever <video> is on the page then. The poster
// covers the short wait. Later in-app navigations render new videos and are handled the same way.
(function () {
    var QUIET_MS = 900, MAX_WAIT_MS = 4000, started = Date.now(), timer = 0;

    function allowed() {
        try {
            var c = navigator.connection || {};
            if (c.saveData) return false;
            if (/(^|-)2g$/.test(c.effectiveType || '')) return false;
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
            return window.matchMedia('(min-width: 768px)').matches;
        } catch (e) { return false; }
    }

    function attach() {
        timer = 0;
        var vids = document.querySelectorAll('video[data-hero-src]');
        for (var i = 0; i < vids.length; i++) {
            var v = vids[i];
            if (v.getAttribute('data-state')) continue;
            if (!allowed()) { v.setAttribute('data-state', 'poster'); continue; }
            v.setAttribute('data-state', 'video');
            var s = document.createElement('source');
            s.src = v.getAttribute('data-hero-src');
            s.type = 'video/mp4';
            v.appendChild(s);
            try { v.load(); var p = v.play(); if (p && p.catch) p.catch(function () { }); } catch (e) { }
        }
    }

    function schedule() {
        if (!document.querySelector('video[data-hero-src]:not([data-state])')) return;   // nothing waiting
        if (timer) clearTimeout(timer);
        var overdue = Date.now() - started > MAX_WAIT_MS;    // long after load (in-app navigation): no need to wait
        timer = setTimeout(attach, overdue ? 0 : QUIET_MS);
        if (!overdue && !maxTimer) maxTimer = setTimeout(function () { maxTimer = 0; if (timer) { clearTimeout(timer); attach(); } }, MAX_WAIT_MS - (Date.now() - started));
    }
    var maxTimer = 0;

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', schedule); else schedule();
    try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) { }
})();
