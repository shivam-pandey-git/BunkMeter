/**
 * Phase 2 Input Panel Interactions:
 * - +/- stepper buttons for Present & Total lectures
 * - Preset target threshold chips (75%, 80%, 85%, 90%) synced with manual input
 * - Validation on Generate Analysis submit (dispatches 'bunkmeter:analyze' for Phase 3+)
 * - LocalStorage persistence
 */
(function (global) {
    'use strict';

    const STORAGE_KEYS = {
        present: 'bunkmeter_present',
        total: 'bunkmeter_total',
        required: 'bunkmeter_required'
    };

    function initInputsPanel() {
        const form = document.getElementById('p2-form');
        const presentInput = document.getElementById('p2-present');
        const totalInput = document.getElementById('p2-total');
        const requiredInput = document.getElementById('p2-required');
        const errorBox = document.getElementById('p2-error');
        const chips = document.querySelectorAll('#phase-2 .p2-chip');
        const stepBtns = document.querySelectorAll('#phase-2 .p2-step-btn');

        if (!form || !presentInput || !totalInput || !requiredInput) return;

        const showError = (msg) => {
            if (!errorBox) return;
            errorBox.textContent = msg;
            errorBox.classList.remove('hidden');
        };

        const hideError = () => {
            if (!errorBox) return;
            errorBox.textContent = '';
            errorBox.classList.add('hidden');
        };

        const syncChips = (val) => {
            const trimmed = String(val).trim();
            chips.forEach((chip) => {
                if (chip.getAttribute('data-value') === trimmed) {
                    chip.classList.add('active');
                } else {
                    chip.classList.remove('active');
                }
            });
        };

        const saveInputs = () => {
            try {
                localStorage.setItem(STORAGE_KEYS.present, presentInput.value);
                localStorage.setItem(STORAGE_KEYS.total, totalInput.value);
                localStorage.setItem(STORAGE_KEYS.required, requiredInput.value);
            } catch (_) {
                // Ignore storage quota / privacy mode errors
            }
        };

        const loadInputs = () => {
            try {
                const savedPresent = localStorage.getItem(STORAGE_KEYS.present);
                const savedTotal = localStorage.getItem(STORAGE_KEYS.total);
                const savedRequired = localStorage.getItem(STORAGE_KEYS.required);

                if (savedPresent !== null) presentInput.value = savedPresent;
                if (savedTotal !== null) totalInput.value = savedTotal;
                if (savedRequired !== null) {
                    requiredInput.value = savedRequired;
                    syncChips(savedRequired);
                }
            } catch (_) {
                // Ignore storage errors
            }
        };

        // Stepper button handlers
        stepBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const targetId = btn.getAttribute('data-input');
                const action = btn.getAttribute('data-action');
                const targetEl = document.getElementById(targetId);
                if (!targetEl) return;

                let current = parseInt(targetEl.value, 10);
                if (isNaN(current)) current = 0;

                if (action === 'inc') {
                    targetEl.value = String(current + 1);
                } else if (action === 'dec') {
                    targetEl.value = String(Math.max(0, current - 1));
                }

                hideError();
                saveInputs();
                document.dispatchEvent(new CustomEvent('bunkmeter:inputs-changed'));
            });
        });

        // Preset chip handlers
        chips.forEach((chip) => {
            chip.addEventListener('click', () => {
                const value = chip.getAttribute('data-value');
                requiredInput.value = value;
                syncChips(value);
                hideError();
                saveInputs();
                document.dispatchEvent(new CustomEvent('bunkmeter:inputs-changed'));
            });
        });

        // Direct input listeners
        [presentInput, totalInput].forEach((input) => {
            input.addEventListener('input', () => {
                hideError();
                saveInputs();
                document.dispatchEvent(new CustomEvent('bunkmeter:inputs-changed'));
            });
        });

        requiredInput.addEventListener('input', () => {
            syncChips(requiredInput.value);
            hideError();
            saveInputs();
            document.dispatchEvent(new CustomEvent('bunkmeter:inputs-changed'));
        });

        // Validate and emit analysis event on submit
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            hideError();

            const presentStr = presentInput.value.trim();
            const totalStr = totalInput.value.trim();
            const requiredStr = requiredInput.value.trim();

            if (!presentStr || !totalStr) {
                showError('Enter both classes attended and total classes held.');
                return;
            }

            const present = Number(presentStr);
            const total = Number(totalStr);
            const required = requiredStr === '' ? 75 : Number(requiredStr);

            if (!Number.isInteger(present) || present < 0) {
                showError('Classes attended must be 0 or a whole number.');
                return;
            }
            if (!Number.isInteger(total) || total <= 0) {
                showError('Total classes held must be a positive whole number.');
                return;
            }
            if (present > total) {
                showError('Classes attended cannot be more than total classes held.');
                return;
            }
            if (isNaN(required) || required < 0 || required > 100) {
                showError('Required attendance must be between 0% and 100%.');
                return;
            }

            saveInputs();

            document.dispatchEvent(new CustomEvent('bunkmeter:analyze', {
                detail: { present, total, required }
            }));
        });

        loadInputs();
    }

    global.BunkApp = global.BunkApp || {};
    global.BunkApp.initInputsPanel = initInputsPanel;
})(window);
