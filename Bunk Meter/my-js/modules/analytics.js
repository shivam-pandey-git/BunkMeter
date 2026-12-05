/**
 * Phase 2 Attendance, Forecast & Planned Absences Controller
 * - Uses plain, consistent student-friendly terminology across all states.
 * - On mobile (< 960px), Inputs + Output appear together above the divider,
 *   and up/down directional buttons toggle between Inputs/Output and Forecast.
 */
(function (global) {
    'use strict';

    const pluralClass = (count) => (count === 1 ? 'class' : 'classes');

    function initAnalyticsPanel() {
        const outputEmpty = document.getElementById('p2-output-empty');
        const outputActive = document.getElementById('p2-output-active');
        const statusPill = document.getElementById('p2-status-pill');
        const pctEl = document.getElementById('p2-pct');
        const barFill = document.getElementById('p2-bar-fill');
        const barTarget = document.getElementById('p2-bar-target');
        const ratioEl = document.getElementById('p2-ratio');
        const targetValEl = document.getElementById('p2-target-val');
        const actionLabelEl = document.getElementById('p2-action-label');
        const actionValEl = document.getElementById('p2-action-val');
        const verdictEl = document.getElementById('p2-verdict');

        const toolsCol = document.getElementById('p2-tools-col');
        const slider = document.getElementById('p2-slider');
        const sliderDisplay = document.getElementById('p2-slider-display');
        const simAdvice = document.getElementById('p2-sim-advice');

        const tripInput = document.getElementById('p2-trip-bunks');
        const tripAdvice = document.getElementById('p2-trip-advice');
        const tripStepBtns = document.querySelectorAll('#phase-2 .p2-trip-step');

        const phaseTwoGrid = document.querySelector('#phase-2 .phase-two-grid');
        const dirNav = document.getElementById('p2-dir-nav');
        const dirUpBtn = document.getElementById('p2-dir-up');
        const dirDownBtn = document.getElementById('p2-dir-down');

        if (!outputActive || !slider || !tripInput) return;

        let activeState = null;
        let mobileView = 'main'; // 'main' (Inputs + Output) | 'forecast' (Forecast + Planned Absences)

        const syncMobileView = () => {
            const isForecast = mobileView === 'forecast';
            if (phaseTwoGrid) {
                phaseTwoGrid.classList.toggle('is-mobile-forecast', isForecast);
            }
            if (dirUpBtn) {
                dirUpBtn.classList.toggle('is-at-edge', !isForecast);
                dirUpBtn.setAttribute('aria-disabled', String(!isForecast));
            }
            if (dirDownBtn) {
                dirDownBtn.classList.toggle('is-at-edge', isForecast);
                dirDownBtn.setAttribute('aria-disabled', String(isForecast));
            }
        };

        if (dirUpBtn) {
            dirUpBtn.addEventListener('click', () => {
                if (mobileView === 'forecast') {
                    mobileView = 'main';
                    syncMobileView();
                }
            });
        }

        if (dirDownBtn) {
            dirDownBtn.addEventListener('click', () => {
                if (activeState && mobileView === 'main') {
                    mobileView = 'forecast';
                    syncMobileView();
                }
            });
        }

        syncMobileView();

        const resetTools = () => {
            slider.value = '0';
            if (sliderDisplay) sliderDisplay.textContent = 'No Changes';
            if (simAdvice) {
                simAdvice.className = 'p2-tool-readout';
                simAdvice.textContent = 'No changes to your attendance.';
            }

            tripInput.value = '0';
            if (tripAdvice) {
                tripAdvice.className = 'p2-tool-readout';
                tripAdvice.textContent = 'Enter how many classes in a row you plan to miss.';
            }
        };

        const updateSimulation = () => {
            if (!activeState) return;
            const { present, total, required } = activeState;
            const simValue = parseInt(slider.value, 10) || 0;

            if (simValue === 0) {
                sliderDisplay.textContent = 'No Changes';
                simAdvice.className = 'p2-tool-readout';
                simAdvice.textContent = 'No changes to your attendance.';
                return;
            }

            let simPresent = present;
            let simTotal = total;

            if (simValue > 0) {
                sliderDisplay.textContent = `Attend +${simValue}`;
                simPresent += simValue;
                simTotal += simValue;
            } else {
                sliderDisplay.textContent = `Miss ${Math.abs(simValue)}`;
                simTotal += Math.abs(simValue);
            }

            const simPct = (simPresent / simTotal) * 100;
            const roundedSimPct = Math.round(simPct * 100) / 100;
            const isSimSafe = simPct + 1e-9 >= required;
            const r = required / 100;

            const changeSentence = simValue > 0
                ? `Your attendance will increase to <strong>${roundedSimPct}%</strong>.`
                : `Your attendance will decrease to <strong>${roundedSimPct}%</strong>.`;

            simAdvice.className = 'p2-tool-readout';
            if (isSimSafe) {
                simAdvice.classList.add('is-safe');
                const canMissMore = required === 0
                    ? 1
                    : Math.floor((simPresent - r * simTotal) / r + 1e-9);
                const statusSentence = canMissMore <= 0
                    ? "You're at your minimum required attendance."
                    : "You're still above your required attendance.";
                simAdvice.innerHTML = `${changeSentence} ${statusSentence}`;
            } else {
                simAdvice.classList.add('is-danger');
                simAdvice.innerHTML = `${changeSentence} Your attendance is below the required ${required}%.`;
            }
        };

        const updateTripPlan = () => {
            if (!activeState) return;
            const { present, total, required } = activeState;

            const raw = tripInput.value.trim();
            const tripBunks = raw === '' ? 0 : Number(raw);

            tripAdvice.className = 'p2-tool-readout';

            if (!Number.isInteger(tripBunks) || tripBunks < 0) {
                tripAdvice.textContent = 'Enter a valid whole number of classes.';
                return;
            }

            if (tripBunks === 0) {
                tripAdvice.textContent = 'Enter how many classes in a row you plan to miss.';
                return;
            }

            const simTotal = total + tripBunks;
            const simPct = (present / simTotal) * 100;
            const roundedSimPct = Math.round(simPct * 100) / 100;
            const r = required / 100;

            if (simPct + 1e-9 >= required) {
                tripAdvice.classList.add('is-safe');
                if (required === 0) {
                    tripAdvice.innerHTML = `<strong>${roundedSimPct}%</strong> — You can miss these classes and stay above your required attendance.`;
                    return;
                }
                const maxMissAfter = Math.max(0, Math.floor((present - r * simTotal) / r + 1e-9));
                if (maxMissAfter > 0) {
                    tripAdvice.innerHTML = `<strong>${roundedSimPct}%</strong> — You can miss ${maxMissAfter} more ${pluralClass(maxMissAfter)} and stay above your required attendance.`;
                } else {
                    tripAdvice.innerHTML = `<strong>${roundedSimPct}%</strong> — You'll be right at your minimum required attendance.`;
                }
            } else {
                tripAdvice.classList.add('is-danger');
                if (required === 100) {
                    tripAdvice.innerHTML = `<strong>${roundedSimPct}%</strong> — You're planning to miss too many classes. You cannot reach 100% if you miss these.`;
                } else {
                    const minAttendAfter = Math.max(1, Math.ceil((r * simTotal - present) / (1 - r) - 1e-9));
                    tripAdvice.innerHTML = `<strong>${roundedSimPct}%</strong> — You're planning to miss too many classes. Your attendance will fall below the required level. Attend ${minAttendAfter} ${pluralClass(minAttendAfter)} in a row afterward to recover.`;
                }
            }
        };

        const renderAnalysis = ({ present, total, required }) => {
            activeState = { present, total, required };

            const currentPct = (present / total) * 100;
            const roundedPct = Math.round(currentPct * 100) / 100;
            const r = required / 100;
            const isSafe = currentPct + 1e-9 >= required;

            if (pctEl) pctEl.textContent = `${roundedPct}%`;
            if (barFill) {
                barFill.style.width = `${Math.min(100, Math.max(0, roundedPct))}%`;
                barFill.classList.toggle('is-danger', !isSafe);
            }
            if (barTarget) {
                barTarget.style.left = `${Math.min(100, Math.max(0, required))}%`;
            }

            if (ratioEl) ratioEl.textContent = `${present} / ${total}`;
            if (targetValEl) targetValEl.textContent = `${required}%`;

            statusPill.className = 'p2-status-pill';

            if (isSafe) {
                statusPill.classList.add('is-safe');
                if (actionLabelEl) actionLabelEl.textContent = 'Classes You Can Miss';

                if (required === 0) {
                    statusPill.textContent = 'SAFE';
                    if (actionValEl) actionValEl.textContent = '∞';
                    if (verdictEl) verdictEl.textContent = 'With a 0% requirement, you can miss as many classes as you want.';
                } else {
                    const maxMiss = Math.max(0, Math.floor((present - r * total) / r + 1e-9));
                    if (actionValEl) actionValEl.textContent = String(maxMiss);

                    if (maxMiss > 0) {
                        statusPill.textContent = 'SAFE';
                        if (verdictEl) {
                            verdictEl.textContent = `You can miss up to ${maxMiss} more ${pluralClass(maxMiss)} and still maintain ${required}% attendance.`;
                        }
                    } else {
                        statusPill.textContent = 'AT MINIMUM';
                        if (verdictEl) verdictEl.textContent = "You're at your minimum required attendance. Don't miss the next class.";
                    }
                }
            } else {
                statusPill.classList.add('is-danger');
                if (actionLabelEl) actionLabelEl.textContent = 'Classes Needed';

                if (required === 100) {
                    statusPill.textContent = 'BELOW REQUIRED';
                    if (actionValEl) actionValEl.textContent = '∞';
                    if (verdictEl) verdictEl.textContent = 'You cannot reach 100% attendance once a class has been missed.';
                } else {
                    const minAttend = Math.max(1, Math.ceil((r * total - present) / (1 - r) - 1e-9));
                    statusPill.textContent = 'BELOW REQUIRED';
                    if (actionValEl) actionValEl.textContent = String(minAttend);
                    if (verdictEl) {
                        verdictEl.textContent = `Your attendance is below the required ${required}%. Attend ${minAttend} more ${pluralClass(minAttend)} in a row to catch up.`;
                    }
                }
            }

            if (outputEmpty) outputEmpty.classList.add('hidden');
            outputActive.classList.remove('hidden');
            if (toolsCol) toolsCol.classList.remove('is-disabled');
            if (dirNav) dirNav.classList.remove('hidden');

            mobileView = 'main';
            syncMobileView();

            resetTools();
            updateSimulation();
            updateTripPlan();
        };

        document.addEventListener('bunkmeter:analyze', (e) => {
            if (e && e.detail) {
                renderAnalysis(e.detail);
            }
        });

        document.addEventListener('bunkmeter:inputs-changed', () => {
            resetTools();
        });

        slider.addEventListener('input', updateSimulation);
        tripInput.addEventListener('input', updateTripPlan);

        tripStepBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                if (!activeState) return;
                const action = btn.getAttribute('data-action');
                let current = parseInt(tripInput.value, 10);
                if (isNaN(current)) current = 0;

                if (action === 'inc') {
                    tripInput.value = String(current + 1);
                } else if (action === 'dec') {
                    tripInput.value = String(Math.max(0, current - 1));
                }
                updateTripPlan();
            });
        });
    }

    global.BunkApp = global.BunkApp || {};
    global.BunkApp.initAnalyticsPanel = initAnalyticsPanel;
})(window);
