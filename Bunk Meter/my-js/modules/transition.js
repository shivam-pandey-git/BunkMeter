/**
 * Choreographs button-driven sheet transitions between Phase 1 and Phase 2.
 * - Page switching is strictly triggered by button clicks ("Let's Go" and "Intro");
 *   window scrolling remains locked so scrolling never changes pages.
 * - Forward: Phase 2 rises smoothly from bottom to top, with its bottom-center
 *   "BUNK METER" wordmark rising naturally with the page.
 * - Reverse: Clicking "Intro" slides Phase 2 cleanly back down.
 */
(function (global) {
    'use strict';

    function initPhaseTransition() {
        const ctaBtn = document.getElementById('hero-cta-btn');
        const phaseTwo = document.getElementById('phase-2');
        const phaseTwoLogo = document.getElementById('phase-2-logo');

        if (!ctaBtn || !phaseTwo) return;

        let isTransitioning = false;

        const prefersReducedMotion = () =>
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        const fitPhaseTwo = () => {
            if (global.BunkApp && typeof global.BunkApp.fitPhaseTwoLogo === 'function') {
                global.BunkApp.fitPhaseTwoLogo();
            }
        };

        const showPhaseTwoImmediate = () => {
            phaseTwo.classList.remove('hidden', 'is-entering', 'is-leaving');
            phaseTwo.style.transform = '';
            phaseTwo.style.visibility = '';
            phaseTwo.style.transition = '';
            phaseTwo.scrollTop = 0;
            fitPhaseTwo();
        };

        const showPhaseOneImmediate = () => {
            phaseTwo.classList.add('hidden');
            phaseTwo.classList.remove('is-entering', 'is-leaving');
            phaseTwo.style.transform = '';
            phaseTwo.style.visibility = '';
            phaseTwo.style.transition = '';
        };

        const enterPhaseTwo = () => {
            if (isTransitioning) return;

            if (prefersReducedMotion()) {
                showPhaseTwoImmediate();
                return;
            }

            isTransitioning = true;
            ctaBtn.disabled = true;

            phaseTwo.classList.remove('hidden', 'is-leaving');
            phaseTwo.classList.add('is-entering');
            phaseTwo.style.transition = 'none';
            phaseTwo.style.transform = 'translate3d(0, 100%, 0)';
            phaseTwo.scrollTop = 0;

            fitPhaseTwo();
            void phaseTwo.offsetHeight;

            const sheetDuration = 750;
            phaseTwo.style.transition = `transform ${sheetDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`;
            phaseTwo.style.transform = 'translate3d(0, 0, 0)';

            window.setTimeout(() => {
                phaseTwo.classList.remove('is-entering');
                phaseTwo.style.transition = '';
                phaseTwo.style.transform = '';
                fitPhaseTwo();

                ctaBtn.disabled = false;
                isTransitioning = false;
            }, sheetDuration + 30);
        };

        const exitToPhaseOne = () => {
            if (isTransitioning) return;

            if (prefersReducedMotion()) {
                showPhaseOneImmediate();
                return;
            }

            isTransitioning = true;
            if (phaseTwoLogo) phaseTwoLogo.disabled = true;

            phaseTwo.classList.add('is-leaving');
            phaseTwo.style.transition = 'none';
            phaseTwo.style.transform = 'translate3d(0, 0, 0)';

            void phaseTwo.offsetHeight;

            const sheetDuration = 650;
            phaseTwo.style.transition = `transform ${sheetDuration}ms cubic-bezier(0.22, 1, 0.36, 1)`;
            phaseTwo.style.transform = 'translate3d(0, 100%, 0)';

            window.setTimeout(() => {
                showPhaseOneImmediate();
                if (phaseTwoLogo) phaseTwoLogo.disabled = false;
                isTransitioning = false;
            }, sheetDuration + 30);
        };

        ctaBtn.addEventListener('click', enterPhaseTwo);

        if (phaseTwoLogo) {
            phaseTwoLogo.addEventListener('click', exitToPhaseOne);
        }
    }

    global.BunkApp = global.BunkApp || {};
    global.BunkApp.initPhaseTransition = initPhaseTransition;
})(window);
