document.addEventListener('DOMContentLoaded', () => {
    if (window.BunkApp) {
        if (typeof window.BunkApp.initHeroLogoFit === 'function') {
            window.BunkApp.initHeroLogoFit();
        }
        if (typeof window.BunkApp.initPhaseTransition === 'function') {
            window.BunkApp.initPhaseTransition();
        }
        if (typeof window.BunkApp.initInputsPanel === 'function') {
            window.BunkApp.initInputsPanel();
        }
        if (typeof window.BunkApp.initAnalyticsPanel === 'function') {
            window.BunkApp.initAnalyticsPanel();
        }
    }
});
