/**
 * VitalAI Client-Side URL Router
 * 
 * Provides dedicated, unique URL paths for all VitalAI pages and features,
 * completely distinct from other systems running on localhost or shared hosts.
 * 
 * Supported URL Patterns:
 *   - #/vitalai/landing      -> Landing / Homepage
 *   - #/vitalai/dashboard    -> Health Analytics Dashboard
 *   - #/vitalai/prediction   -> AI Health Prediction View
 *   - #/vitalai/diet         -> Smart Nutrition & Diet Modal
 *   - #/vitalai/exercise     -> Personalized Fitness Modal
 *   - #/vitalai/risk         -> Clinical Risk Assessment Modal
 *   - #/vitalai/twin         -> Digital Health Twin Simulator
 *   - #/vitalai/wellness     -> Daily Wellness Tracker Modal
 *   - #/vitalai/chat         -> AI Doctor Consultation Assistant
 *   - #/vitalai/profile      -> User Health Profile & Metrics
 *   - #/vitalai/auth         -> Login & Registration Portal
 */

(function (window) {
    'use strict';

    class VitalRouter {
        constructor() {
            this.prefix = '/vitalai';
            this.isRouting = false;
            this.routes = {
                '': { view: 'landing' },
                'landing': { view: 'landing' },
                'home': { view: 'landing' },
                'dashboard': { view: 'dashboard' },
                'prediction': { view: 'prediction' },
                'prediction/health': { view: 'prediction', modal: 'prediction' },
                'diet': { modal: 'diet' },
                'exercise': { modal: 'exercise' },
                'risk': { modal: 'risk' },
                'twin': { modal: 'twin' },
                'wellness': { modal: 'wellness' },
                'chat': { action: 'chat' },
                'profile': { view: 'profile' },
                'auth': { view: 'auth' },
                'login': { view: 'auth' }
            };

            this.initListeners();
        }

        initListeners() {
            window.addEventListener('hashchange', () => this.handleLocationChange());
            window.addEventListener('popstate', () => this.handleLocationChange());
        }

        /**
         * Parses current hash or pathname to extract the clean route name.
         */
        getCurrentRoute() {
            let hash = window.location.hash || '';
            if (hash.startsWith('#')) {
                hash = hash.substring(1);
            }
            if (hash.startsWith('/')) {
                hash = hash.substring(1);
            }
            if (hash.startsWith('vitalai/')) {
                hash = hash.substring('vitalai/'.length);
            } else if (hash === 'vitalai') {
                hash = '';
            }

            // Remove trailing slash
            if (hash.endsWith('/')) {
                hash = hash.slice(0, -1);
            }

            return hash.toLowerCase();
        }

        /**
         * Navigates to a route and updates the browser URL bar.
         */
        navigate(routePath, replaceState = false) {
            let clean = routePath.replace(/^#?\/?(vitalai\/)?/, '').replace(/\/$/, '').toLowerCase();
            const targetHash = `#/vitalai/${clean}`;

            if (window.location.hash !== targetHash) {
                this.isRouting = true;
                if (replaceState) {
                    history.replaceState(null, '', targetHash);
                } else {
                    window.location.hash = targetHash;
                }
                setTimeout(() => { this.isRouting = false; }, 100);
            }

            this.resolveRoute(clean);
        }

        /**
         * Closes all active popups and modal overlays.
         */
        closeAllModals() {
            const modals = [
                'prediction-modal', 'dashboard-modal', 'diet-modal',
                'exercise-modal', 'risk-modal', 'future-health-modal',
                'wellness-tracker-modal'
            ];
            modals.forEach(id => {
                const el = document.getElementById(id);
                if (el && !el.classList.contains('hidden')) {
                    el.classList.add('hidden');
                }
            });
            document.body.style.overflow = 'auto';
        }

        /**
         * Resolves the route and activates the corresponding view or modal.
         */
        resolveRoute(routeKey) {
            const target = this.routes[routeKey] || this.routes[''];
            if (!target) return;

            // If navigating to a main view without a modal, close open modals
            if (!target.modal) {
                this.closeAllModals();
            }

            if (window.app) {
                // If route specifies a primary view
                if (target.view) {
                    window.app.navigate(target.view, false);
                }

                // If route specifies a modal to trigger
                if (target.modal) {
                    setTimeout(() => {
                        this.openModal(target.modal);
                    }, target.view ? 450 : 50);
                }

                // If route specifies a special action like opening chat
                if (target.action === 'chat') {
                    setTimeout(() => {
                        if (window.chatbotPlugin && window.chatbotPlugin.toggleDrawer) {
                            window.chatbotPlugin.toggleDrawer(true);
                        } else if (window.app.toggleChat) {
                            window.app.toggleChat();
                        }
                    }, 200);
                }
            }
        }

        openModal(modalType) {
            if (!window.app) return;
            switch (modalType) {
                case 'prediction':
                    if (window.app.openPredictionModal) window.app.openPredictionModal();
                    break;
                case 'diet':
                    if (window.app.openDietModal) window.app.openDietModal();
                    break;
                case 'exercise':
                    if (window.app.openExerciseModal) window.app.openExerciseModal();
                    break;
                case 'risk':
                    if (window.app.openRiskModal) window.app.openRiskModal();
                    break;
                case 'twin':
                    if (window.app.openFutureHealthModal) window.app.openFutureHealthModal();
                    break;
                case 'wellness':
                    if (window.app.openWellnessTracker) window.app.openWellnessTracker();
                    break;
            }
        }

        /**
         * Handles back/forward browser navigation or direct URL load.
         */
        handleLocationChange() {
            if (this.isRouting) return;
            const current = this.getCurrentRoute();
            this.resolveRoute(current);
        }

        /**
         * Synchronizes URL when app.navigate is called from within the UI
         */
        syncRouteFromView(viewName) {
            if (this.isRouting) return;
            const targetHash = `#/vitalai/${viewName}`;
            if (window.location.hash !== targetHash) {
                this.isRouting = true;
                history.pushState(null, '', targetHash);
                setTimeout(() => { this.isRouting = false; }, 100);
            }
        }

        /**
         * Restores route to current active view when a modal is closed.
         */
        restoreActiveViewRoute() {
            if (this.isRouting) return;
            let activeView = 'landing';
            if (window.app && window.app.views) {
                for (const [name, el] of Object.entries(window.app.views)) {
                    if (el.classList.contains('active')) {
                        activeView = name;
                        break;
                    }
                }
            }
            this.syncRouteFromView(activeView);
        }

        /**
         * Initializes routing on initial application boot.
         */
        init() {
            const current = this.getCurrentRoute();
            if (current && current !== 'landing') {
                this.resolveRoute(current);
            } else if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/') {
                // Set default unique VitalAI URL path
                history.replaceState(null, '', '#/vitalai/landing');
            }
        }
    }

    // Attach singleton to window
    window.VitalRouter = new VitalRouter();

})(window);
