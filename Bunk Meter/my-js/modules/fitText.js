/**
 * Fits display wordmarks and right-column headings cleanly inside their containers:
 * - Phase 1 (#hero-logo): full-width single line on desktop; stacked Bunk/Meter on mobile.
 * - Phase 1 copy (#hero-kicker, #hero-headline): exact width alignment on desktop (> 768px).
 * - Phase 2 (#phase-2-logo): proportional left-to-right fit inside the bottom black band without clipping.
 */
(function (global) {
    'use strict';

    function fitSingleLineWordmark(el, bunkWord, meterWord, targetWidth, minPx, maxPx) {
        if (targetWidth <= 0) return;

        bunkWord.style.fontSize = 'inherit';
        meterWord.style.fontSize = 'inherit';
        el.style.fontSize = '100px';

        const wordsWidth = bunkWord.getBoundingClientRect().width + meterWord.getBoundingClientRect().width;
        const gapPx = 100 * 0.28;
        const totalAt100 = wordsWidth + gapPx;
        if (!totalAt100) return;

        let fittedSize = Math.max(minPx, Math.min(maxPx, (100 * targetWidth) / totalAt100));
        el.style.fontSize = `${fittedSize}px`;

        // Safety pass: prevent any horizontal clipping from tracking or sub-pixel rounding
        const actualWidth = bunkWord.getBoundingClientRect().width + meterWord.getBoundingClientRect().width + (fittedSize * 0.28);
        if (actualWidth > targetWidth && actualWidth > 0) {
            fittedSize = Math.max(minPx, fittedSize * (targetWidth / actualWidth));
            el.style.fontSize = `${fittedSize}px`;
        }
    }

    function fitExactLine(el, targetWidth, minPx, maxPx) {
        if (!el || targetWidth <= 0) return;
        el.style.width = 'max-content';
        el.style.fontSize = '100px';
        const measured = el.getBoundingClientRect().width;
        el.style.width = '';
        if (!measured) return;
        const fittedSize = Math.max(minPx, Math.min(maxPx, (100 * targetWidth) / measured));
        el.style.fontSize = `${fittedSize}px`;
    }

    function fitPhaseOneCopy() {
        const copyBox = document.getElementById('hero-copy');
        const kicker = document.getElementById('hero-kicker');
        const headline = document.getElementById('hero-headline');
        if (!copyBox || !kicker || !headline) return;

        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        if (isMobile) {
            kicker.style.fontSize = '';
            headline.style.fontSize = '';
            return;
        }

        const copyWidth = copyBox.clientWidth;
        if (!copyWidth) return;

        fitExactLine(kicker, copyWidth, 10, 17);
        fitExactLine(headline, copyWidth, 16, 36);
    }

    function fitPhaseTwoLogo() {
        const logo = document.getElementById('phase-2-logo');
        if (!logo || !logo.parentElement) return;

        const bunkWord = logo.querySelector('.logo-word--bunk');
        const meterWord = logo.querySelector('.logo-word--meter');
        if (!bunkWord || !meterWord) return;

        const style = window.getComputedStyle(logo);
        const padLeft = parseFloat(style.paddingLeft) || 0;
        const padRight = parseFloat(style.paddingRight) || 0;
        const innerWidth = logo.clientWidth - padLeft - padRight;
        if (innerWidth <= 0) return;

        const isMobile = window.matchMedia('(max-width: 768px)').matches;
        const targetWidth = innerWidth * (isMobile ? 0.88 : 0.78);
        const maxSize = isMobile ? 48 : 88;

        fitSingleLineWordmark(logo, bunkWord, meterWord, targetWidth, 12, maxSize);
    }

    function initHeroLogoFit() {
        const logo = document.getElementById('hero-logo');
        if (!logo) return;

        const bunkWord = logo.querySelector('.logo-word--bunk');
        const meterWord = logo.querySelector('.logo-word--meter');
        if (!bunkWord || !meterWord) return;

        const fitWord = (el, targetWidth, minPx, maxPx) => {
            el.style.fontSize = '100px';
            const measured = el.getBoundingClientRect().width;
            if (!measured) return 100;
            const nextSize = Math.max(minPx, Math.min(maxPx, (100 * targetWidth) / measured));
            el.style.fontSize = `${nextSize}px`;
            return nextSize;
        };

        const updateLayoutSize = () => {
            const availableWidth = logo.parentElement.clientWidth;
            if (availableWidth) {
                const isMobile = window.matchMedia('(max-width: 768px)').matches;

                if (isMobile) {
                    logo.style.fontSize = '';
                    const meterSize = fitWord(meterWord, availableWidth * 0.94, 34, 170);
                    const bunkSize = fitWord(bunkWord, availableWidth * 0.72, 26, meterSize * 0.84);
                    if (bunkSize >= meterSize) {
                        bunkWord.style.fontSize = `${meterSize * 0.82}px`;
                    }
                } else {
                    fitSingleLineWordmark(logo, bunkWord, meterWord, availableWidth * 0.98, 32, 360);
                }
            }

            fitPhaseOneCopy();
            fitPhaseTwoLogo();
        };

        updateLayoutSize();

        if (document.fonts) {
            if (document.fonts.ready) {
                document.fonts.ready.then(updateLayoutSize);
            }
            if (typeof document.fonts.addEventListener === 'function') {
                document.fonts.addEventListener('loadingdone', updateLayoutSize);
            }
        }

        if (typeof ResizeObserver === 'function') {
            const observer = new ResizeObserver(updateLayoutSize);
            observer.observe(logo.parentElement);
            const copyBox = document.getElementById('hero-copy');
            if (copyBox) observer.observe(copyBox);
            const phaseTwoLogo = document.getElementById('phase-2-logo');
            if (phaseTwoLogo) observer.observe(phaseTwoLogo);
        } else {
            window.addEventListener('resize', updateLayoutSize);
        }
    }

    global.BunkApp = global.BunkApp || {};
    global.BunkApp.initHeroLogoFit = initHeroLogoFit;
    global.BunkApp.fitPhaseTwoLogo = fitPhaseTwoLogo;
})(window);
