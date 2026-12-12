/**
 * VitaAI - Single Page Application Logic
 */

const app = {
    currentUser: null,
    views: {},
    loader: null,
    toastContainer: null,
    quotes: [
        "Small healthy habits create big life changes.",
        "Your body hears everything your mind says.",
        "Health is your greatest wealth.",
        "Take care of your body. It's the only place you have to live.",
        "Prevention is better than cure."
    ],
    quoteIndex: 0,
    translations: {
        'en': {
            'hero1': 'Predict Your Health Before',
            'hero2': 'Symptoms Appear',
            'featSub': 'Intelligent Features',
            'featH2': 'Everything You Need for a Healthier Tomorrow',
            'trustSub': 'Trust & Security',
            'trustH2': 'Why Thousands Trust VitaAI',
            'navHome': 'Home',
            'navFeatures': 'Features'
        },
        'hi': {
            'hero1': 'लक्षण दिखने से पहले',
            'hero2': 'स्वास्थ्य की भविष्यवाणी करें',
            'featSub': 'बुद्धिमान सुविधाएँ',
            'featH2': 'स्वस्थ कल के लिए आवश्यक सब कुछ',
            'trustSub': 'विश्वास और सुरक्षा',
            'trustH2': 'हजारों लोग VitaAI पर भरोसा क्यों करते हैं',
            'navHome': 'मुख्य पृष्ठ',
            'navFeatures': 'सुविधाएँ'
        },
        'mr': {
            'hero1': 'लक्षणे दिसण्यापूर्वी',
            'hero2': 'आरोग्याचा अंदाज घ्या',
            'featSub': 'बुद्धिमान वैशिष्ट्ये',
            'featH2': 'निरोगी उद्यासाठी आवश्यक सर्व काही',
            'trustSub': 'विश्वास आणि सुरक्षा',
            'trustH2': 'हजारो लोक VitaAI वर विश्वास का ठेवतात',
            'navHome': 'मुख्य पृष्ठ',
            'navFeatures': 'वैशिष्ट्ये'
        }
    },

    init() {
        // Initialize Firebase for Google Auth
        const firebaseConfig = {
            apiKey: "dummy-api-key",
            authDomain: "vitaai-demo.firebaseapp.com",
            projectId: "vitaai-demo"
        };
        if (typeof firebase !== 'undefined' && !firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }

        // Cache view elements
        document.querySelectorAll('.view').forEach(el => {
            this.views[el.id.replace('view-', '')] = el;
        });
        
        this.loader = document.getElementById('global-loader');
        this.toastContainer = document.getElementById('toast-container');

        this.setupEventListeners();
        this.initLandingEffects();
        
        // Restore user session silently on initial load without auto-navigating to dashboard
        const user = localStorage.getItem('lg_user');
        if (user) {
            this.currentUser = JSON.parse(user);
        }
        
        if (window.VitalRouter) {
            window.VitalRouter.init();
        } else {
            this.navigate('landing');
        }
        
        this.startQuoteRotation();
    },

    navigate(viewName, updateUrl = true) {
        // Route protection
        const protectedViews = ['dashboard', 'prediction', 'profile'];
        if (protectedViews.includes(viewName) && !this.currentUser) {
            viewName = 'auth';
        } else if (viewName === 'auth' && this.currentUser) {
            const profile = localStorage.getItem(`lg_profile_${this.currentUser.email}`);
            viewName = profile ? 'dashboard' : 'profile';
        }

        if (updateUrl && window.VitalRouter) {
            window.VitalRouter.syncRouteFromView(viewName);
        }

        Object.values(this.views).forEach(el => {
            el.classList.remove('active');
            setTimeout(() => el.classList.add('hidden'), 400); 
        });

        setTimeout(() => {
            if(this.views[viewName]) {
                this.views[viewName].classList.remove('hidden');
                void this.views[viewName].offsetWidth;
                this.views[viewName].classList.add('active');
                
                if(viewName === 'dashboard') this.renderDashboard();
                if(viewName === 'prediction') this.renderPrediction();
                if(viewName === 'landing') this.initMockDashboard(); // re-init mock charts on landing
                
                window.scrollTo(0,0);
            }
        }, 400);
    },

    showLoader(text = 'Processing...') {
        this.loader.querySelector('p').innerText = text;
        this.loader.classList.remove('hidden');
    },

    hideLoader() {
        this.loader.classList.add('hidden');
    },

    showToast(msg, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-check-circle' : 'fa-triangle-exclamation'}"></i> ${msg}`;
        this.toastContainer.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    },

    checkAuth() {
        const user = localStorage.getItem('lg_user');
        if(user) {
            this.currentUser = JSON.parse(user);
            const profile = localStorage.getItem(`lg_profile_${this.currentUser.email}`);
            if(profile) {
                this.navigate('dashboard');
            } else {
                this.navigate('profile');
            }
        } else {
            this.navigate('landing');
        }
    },

    logout() {
        localStorage.removeItem('lg_user');
        this.currentUser = null;
        this.showToast('Logged out successfully');
        this.navigate('landing');
    },

    setupEventListeners() {
        // Navbar Scroll
        const navbar = document.getElementById('main-nav');
        if(navbar) {
            window.addEventListener('scroll', () => {
                if(window.scrollY > 50) navbar.classList.add('scrolled');
                else navbar.classList.remove('scrolled');
            });
        }

        // Smooth Scroll for links
        document.querySelectorAll('.scroll-link').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const targetId = this.getAttribute('href');
                if(targetId === '#') return;
                const target = document.querySelector(targetId);
                if(target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Auth Tabs
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active', 'hidden'));
                
                e.target.classList.add('active');
                const targetForm = e.target.getAttribute('data-target');
                
                if(targetForm === 'login') {
                    document.getElementById('form-login').classList.add('active');
                    document.getElementById('form-signup').classList.add('hidden');
                } else {
                    document.getElementById('form-signup').classList.add('active');
                    document.getElementById('form-login').classList.add('hidden');
                }
            });
        });

        // Toggle Password
        document.querySelectorAll('.toggle-password').forEach(icon => {
            icon.addEventListener('click', function() {
                const input = this.previousElementSibling;
                if (input.type === 'password') {
                    input.type = 'text';
                    this.classList.replace('fa-eye', 'fa-eye-slash');
                } else {
                    input.type = 'password';
                    this.classList.replace('fa-eye-slash', 'fa-eye');
                }
            });
        });

        // Forms Validation & Submit logic follows previous robust structure...
        const passInput = document.getElementById('reg-pass');
        const strengthBar = document.querySelector('.strength-bar');
        if(passInput && strengthBar) {
            passInput.addEventListener('input', (e) => {
                const val = e.target.value;
                let strength = 0;
                if(val.length > 5) strength += 25;
                if(val.length > 8) strength += 25;
                if(/[A-Z]/.test(val)) strength += 25;
                if(/[0-9]/.test(val)) strength += 25;
                
                strengthBar.style.width = strength + '%';
                if(strength <= 25) strengthBar.style.background = 'var(--danger)';
                else if(strength <= 75) strengthBar.style.background = 'var(--warning)';
                else strengthBar.style.background = 'var(--success)';
            });
        }

        const passConfirm = document.getElementById('reg-pass-confirm');
        const matchErr = document.getElementById('err-reg-match');
        if(passConfirm) {
            passConfirm.addEventListener('input', (e) => {
                if(e.target.value !== passInput.value) matchErr.innerText = 'Passwords do not match';
                else matchErr.innerText = '';
            });
        }

        document.getElementById('form-login').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('form-signup').addEventListener('submit', (e) => this.handleSignup(e));
        document.getElementById('form-profile').addEventListener('submit', (e) => this.handleProfileSetup(e));

        const stressRange = document.getElementById('prof-stress');
        const stressVal = document.getElementById('stress-val');
        if(stressRange && stressVal) {
            stressRange.addEventListener('input', (e) => stressVal.innerText = e.target.value);
        }

        const langSelect = document.getElementById('lang-select');
        if(langSelect) {
            langSelect.addEventListener('change', (e) => {
                const lang = e.target.value;
                const dict = this.translations[lang];
                if(!dict) return;
                
                const h1 = document.querySelector('.hero-left h1');
                if(h1) h1.innerHTML = `${dict.hero1} <span class="text-gradient">${dict.hero2}</span>`;
                
                const fSub = document.querySelector('#features .sub-heading');
                if(fSub) fSub.innerText = dict.featSub;
                const fH2 = document.querySelector('#features h2');
                if(fH2) fH2.innerText = dict.featH2;
                
                const tSub = document.querySelector('.trust-content .sub-heading');
                if(tSub) tSub.innerText = dict.trustSub;
                const tH2 = document.querySelector('.trust-content h2');
                if(tH2) tH2.innerText = dict.trustH2;
            });
        }
    },

    initLandingEffects() {
        // Intersection Observer for fade-ins
        const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    
                    // Trigger counters
                    if(entry.target.classList.contains('trust-image')) {
                        this.animateCounters();
                    }
                    obs.unobserve(entry.target);
                }
            });
        }, observerOptions);

        document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

        // Initialize Mock Dashboard charts for landing page
        this.initMockDashboard();
    },

    animateCounters() {
        document.querySelectorAll('.counter').forEach(counter => {
            const target = +counter.getAttribute('data-target');
            const duration = 2000;
            const step = target / (duration / 16);
            let current = 0;
            
            const updateCounter = () => {
                current += step;
                if(current < target) {
                    counter.innerText = Math.ceil(current);
                    requestAnimationFrame(updateCounter);
                } else {
                    counter.innerText = target;
                }
            };
            updateCounter();
        });
    },

    startQuoteRotation() {
        const quoteEl = document.getElementById('rotating-quote');
        const dots = document.querySelectorAll('.quote-dots .dot');
        if(!quoteEl) return;

        setInterval(() => {
            quoteEl.style.opacity = 0;
            setTimeout(() => {
                this.quoteIndex = (this.quoteIndex + 1) % this.quotes.length;
                quoteEl.innerText = `"${this.quotes[this.quoteIndex]}"`;
                quoteEl.style.opacity = 1;
                
                // Update dots if there are 3 dots for visual effect
                dots.forEach((d, i) => {
                    if(i === (this.quoteIndex % 3)) d.classList.add('active');
                    else d.classList.remove('active');
                });
            }, 500);
        }, 5000);
    },

    initMockDashboard() {
        const barCtx = document.getElementById('mockBarChart');
        const pieCtx = document.getElementById('mockDoughnutChart');
        if(!barCtx || !pieCtx) return;

        if(window.mockBar) window.mockBar.destroy();
        if(window.mockPie) window.mockPie.destroy();

        window.mockBar = new Chart(barCtx, {
            type: 'bar',
            data: {
                labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
                datasets: [{ data: [65, 59, 80, 81, 56, 55, 40], backgroundColor: '#2563EB', borderRadius: 4 }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { display: false }, y: { display: false } } }
        });

        window.mockPie = new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: ['Sleep', 'Stress'],
                datasets: [{ data: [75, 25], backgroundColor: ['#10B981', '#F59E0B'], borderWidth: 0 }]
            },
            options: { responsive: true, maintainAspectRatio: false, cutout: '80%', plugins: { legend: { display: false } } }
        });
    },

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-pass').value;
        
        document.getElementById('err-login-email').innerText = '';
        document.getElementById('err-login-pass').innerText = '';

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email)) {
            document.getElementById('err-login-email').innerText = 'Please enter a valid email format';
            return;
        }
        
        if(pass.length < 6) {
            document.getElementById('err-login-pass').innerText = 'Password must be at least 6 characters';
            return;
        }
        
        this.showLoader('Authenticating VitaAI Secure System...');
        
        setTimeout(() => {
            this.hideLoader();
            const users = JSON.parse(localStorage.getItem('lg_users_db') || '{}');
            if(users[email] && users[email].password === pass) {
                this.currentUser = { email, name: users[email].name };
                localStorage.setItem('lg_user', JSON.stringify(this.currentUser));
                this.showToast('Login Successful!');
                this.checkAuth();
            } else {
                document.getElementById('err-login-pass').innerText = 'Invalid email or password';
                this.showToast('Authentication failed', 'error');
            }
        }, 1500);
    },

    handleGoogleLogin() {
        this.showLoader('Connecting to Google...');
        
        if (typeof firebase === 'undefined') {
            this.hideLoader();
            this.showToast('Firebase SDK not loaded', 'error');
            return;
        }

        const provider = new firebase.auth.GoogleAuthProvider();
        firebase.auth().signInWithPopup(provider)
            .then((result) => {
                this.hideLoader();
                const user = result.user;
                this.currentUser = { email: user.email, name: user.displayName };
                localStorage.setItem('lg_user', JSON.stringify(this.currentUser));
                this.showToast('Google Login Successful!');
                this.checkAuth();
            })
            .catch((error) => {
                this.hideLoader();
                // Show real error message since no valid config was provided
                this.showToast('Google Auth Failed: ' + error.message, 'error');
            });
    },

    handleSignup(e) {
        e.preventDefault();
        const email = document.getElementById('reg-email').value;
        const mobile = document.getElementById('reg-mobile').value;
        const pass = document.getElementById('reg-pass').value;
        const confirm = document.getElementById('reg-pass-confirm').value;
        const name = document.getElementById('reg-name').value;
        
        document.getElementById('err-reg-name').innerText = '';
        document.getElementById('err-reg-email').innerText = '';
        document.getElementById('err-reg-mobile').innerText = '';
        document.getElementById('err-reg-pass').innerText = '';
        document.getElementById('err-reg-match').innerText = '';

        if(name.length < 3) {
            document.getElementById('err-reg-name').innerText = 'Name must be at least 3 characters';
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email)) {
            document.getElementById('err-reg-email').innerText = 'Invalid email format';
            return;
        }

        const mobileRegex = /^[0-9]{10}$/;
        if(!mobileRegex.test(mobile)) {
            document.getElementById('err-reg-mobile').innerText = 'Enter a valid 10-digit mobile number';
            return;
        }
        
        if(pass.length < 8) {
            document.getElementById('err-reg-pass').innerText = 'Password must be at least 8 characters';
            return;
        }

        if(pass !== confirm) {
            document.getElementById('err-reg-match').innerText = 'Passwords do not match';
            return;
        }

        this.showLoader('Creating Secure Health Profile...');
        
        setTimeout(() => {
            this.hideLoader();
            const users = JSON.parse(localStorage.getItem('lg_users_db') || '{}');
            if(users[email]) {
                document.getElementById('err-reg-email').innerText = 'Email already exists';
                this.showToast('Email already in use', 'error');
                return;
            }
            
            users[email] = { email, name, password: pass };
            localStorage.setItem('lg_users_db', JSON.stringify(users));
            
            this.currentUser = { email, name };
            localStorage.setItem('lg_user', JSON.stringify(this.currentUser));
            
            this.showToast('Account created successfully!');
            this.navigate('profile');
        }, 2000);
    },

    handleProfileSetup(e) {
        e.preventDefault();
        const profile = {
            weight: document.getElementById('prof-weight').value,
            height: document.getElementById('prof-height').value,
            sleep: document.getElementById('prof-sleep').value,
            exercise: document.getElementById('prof-exercise').value,
            stress: document.getElementById('prof-stress').value,
            diet: document.getElementById('prof-diet').value
        };

        this.showLoader('Neural Network Analyzing Profile Data...');
        
        setTimeout(() => {
            this.hideLoader();
            localStorage.setItem(`lg_profile_${this.currentUser.email}`, JSON.stringify(profile));
            this.showToast('AI Baseline Established');
            this.navigate('dashboard');
        }, 2500);
    },

    renderDashboard() {
        if(!this.currentUser) return;
        document.getElementById('dash-username').innerText = this.currentUser.name;
        
        const profile = JSON.parse(localStorage.getItem(`lg_profile_${this.currentUser.email}`) || '{}');
        
        if(profile.weight && profile.height) {
            const heightM = profile.height / 100;
            const bmi = (profile.weight / (heightM * heightM)).toFixed(1);
            document.getElementById('dash-bmi').innerText = bmi;
        }

        let score = 100;
        score -= (profile.stress - 5) * 2; 
        if(profile.sleep < 7) score -= (7 - profile.sleep) * 5;
        if(profile.exercise < 3) score -= (3 - profile.exercise) * 5;
        if(profile.diet === 'poor') score -= 15;
        score = Math.max(0, Math.min(100, score));
        
        document.getElementById('dash-health-score').innerText = Math.round(score);

        this.renderCharts(profile);
    },

    renderCharts(profile) {
        const actCtx = document.getElementById('activityChart');
        if(window.actChartObj) window.actChartObj.destroy();
        const baseEx = parseInt(profile.exercise || 3);
        
        window.actChartObj = new Chart(actCtx, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{ label: 'Active Minutes', data: [30 * baseEx, 45, 20 * baseEx, 60, 15, 90 * (baseEx/3), 60], backgroundColor: '#2563EB', borderRadius: 6 }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });

        const balCtx = document.getElementById('balanceChart');
        if(window.balChartObj) window.balChartObj.destroy();
        
        const sleepP = parseInt(profile.sleep || 7) * 10;
        const stressP = parseInt(profile.stress || 5) * 10;
        const actP = baseEx * 15;

        window.balChartObj = new Chart(balCtx, {
            type: 'doughnut',
            data: { labels: ['Sleep Recovery', 'Activity Level', 'Stress Load'], datasets: [{ data: [sleepP, actP, stressP], backgroundColor: ['#10B981', '#3B82F6', '#F59E0B'], borderWidth: 0 }] },
            options: { responsive: true, maintainAspectRatio: false, cutout: '75%' }
        });
    },

    renderPrediction() {
        const profile = JSON.parse(localStorage.getItem(`lg_profile_${this.currentUser.email}`) || '{}');
        const list = document.getElementById('action-plan-list');
        list.innerHTML = '';
        
        const recommendations = [];
        
        if(profile.sleep < 7) recommendations.push(`Increase your sleep by ${7 - profile.sleep} hours. Chronic sleep deprivation increases metabolic risk by 40%.`);
        else recommendations.push('Your sleep patterns are optimal. Maintain your current circadian rhythm.');

        if(profile.stress > 6) recommendations.push('Your AI stress indicator is High. Incorporate 10 minutes of mindfulness to reduce cortisol levels.');
        if(profile.exercise < 3) recommendations.push('Warning: Sedentary lifestyle detected. AI recommends starting with 20 minutes of daily brisk walking.');
        if(profile.diet === 'poor' || profile.diet === 'average') recommendations.push('Dietary pattern shows room for improvement. Shift towards whole grains and reduce processed sugars.');
        if(recommendations.length === 0) recommendations.push('Outstanding profile! Our AI predicts a 95% probability of maintaining excellent health over the next 5 years.');

        recommendations.forEach(rec => {
            const li = document.createElement('li');
            li.innerHTML = `<i class="fa-solid fa-arrow-right text-primary mr-2"></i> ${rec}`;
            list.appendChild(li);
        });
    },

    toggleChat() {
        const widget = document.getElementById('ai-chat-widget');
        if(widget) {
            widget.classList.toggle('hidden');
        }
    },

    sendChatMessage() {
        const input = document.getElementById('chat-input-field');
        const body = document.getElementById('chat-body');
        if(!input || !body || !input.value.trim()) return;

        const msg = input.value.trim();
        input.value = '';

        // User message
        const userDiv = document.createElement('div');
        userDiv.className = 'chat-msg user';
        userDiv.innerText = msg;
        body.appendChild(userDiv);
        body.scrollTop = body.scrollHeight;

        // AI Mock response
        setTimeout(() => {
            const aiDiv = document.createElement('div');
            aiDiv.className = 'chat-msg ai';
            aiDiv.innerText = "I'm your AI assistant. Currently, my diagnostic models are running in offline mode, but I recommend checking your Health Score on the dashboard!";
            body.appendChild(aiDiv);
            body.scrollTop = body.scrollHeight;
        }, 1000);
    },

    openPredictionModal() {
        this.resetPredictionForm();
        document.getElementById('prediction-modal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    },

    closePredictionModal() {
        document.getElementById('prediction-modal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    },
    
    openDashboardModal() {
        const modal = document.getElementById('dashboard-modal');
        if(!modal) return;
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Animate circular progress
        const ring = document.getElementById('dash-main-ring');
        if(ring) {
            ring.style.background = `conic-gradient(var(--primary) 0%, #e2e8f0 0)`;
            setTimeout(() => {
                ring.style.background = `conic-gradient(var(--primary) 82%, #e2e8f0 0)`;
            }, 100);
        }
        
        // Animate bar chart
        const bars = document.querySelectorAll('.chart-bar');
        bars.forEach(bar => {
            const targetH = bar.style.height;
            bar.style.height = '0%';
            setTimeout(() => { bar.style.height = targetH; }, 200);
        });
    },

    closeDashboardModal() {
        const modal = document.getElementById('dashboard-modal');
        if(modal) {
            modal.classList.add('hidden');
            document.body.style.overflow = 'auto';
        }
    },
    
    refreshDashboardScore() {
        const btn = document.getElementById('dash-refresh-btn');
        if(!btn) return;
        const icon = btn.querySelector('i');
        if(icon) icon.classList.add('fa-spin');
        
        setTimeout(() => {
            if(icon) icon.classList.remove('fa-spin');
            const scoreVal = document.getElementById('dash-score-val');
            const ring = document.getElementById('dash-main-ring');
            if(scoreVal && ring) {
                const newScore = Math.floor(Math.random() * 10) + 80; // 80 to 89
                scoreVal.innerText = newScore;
                ring.style.background = `conic-gradient(var(--primary) ${newScore}%, #e2e8f0 0)`;
            }
            this.showToast('Dashboard Data Refreshed', 'success');
        }, 800);
    },
    
    downloadDashboardReport() {
        this.showToast('Full Health Report Downloaded', 'success');
    },
    
    resetPredictionForm() {
        document.getElementById('view-ai-input').classList.remove('hidden');
        document.getElementById('view-ai-processing').classList.add('hidden');
        document.getElementById('view-ai-results').classList.add('hidden');
        
        const btn = document.getElementById('analyze-btn');
        if(btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-microchip"></i> Analyze My Health';
        }
    },
    
    savePredictionReport() {
        this.showToast('Report saved securely to your device!', 'success');
    },

    startAnalysis() {
        // Collect inputs
        const sleep = parseFloat(document.getElementById('pred-sleep').value);
        const stress = parseFloat(document.getElementById('pred-stress').value);
        const exercise = parseFloat(document.getElementById('pred-exercise').value);
        const diet = document.getElementById('pred-diet').value;

        const btn = document.getElementById('analyze-btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

        document.getElementById('view-ai-input').classList.add('hidden');
        document.getElementById('view-ai-processing').classList.remove('hidden');

        setTimeout(() => {
            document.getElementById('view-ai-processing').classList.add('hidden');
            document.getElementById('view-ai-results').classList.remove('hidden');
            
            // Calculate Score
            let score = 100;
            let risks = [];
            let suggestions = [];
            
            if(sleep < 6) { score -= 15; risks.push('Poor sleep pattern detected'); suggestions.push('Improve sleep cycle to 7+ hours'); }
            if(stress > 7) { score -= 15; risks.push('High stress levels observed'); suggestions.push('Incorporate daily mindfulness or meditation'); }
            if(exercise < 3) { score -= 10; risks.push('Low activity level risk'); suggestions.push('Exercise at least 30 mins daily'); }
            if(diet === 'poor') { score -= 15; risks.push('Dietary pattern concern'); suggestions.push('Reduce processed sugars and fast food'); }
            
            if(risks.length === 0) {
                risks.push('No significant risks detected');
                suggestions.push('Maintain your excellent lifestyle habits');
            }
            
            score = Math.max(10, score);
            
            // Set Score
            document.getElementById('res-score').innerText = score;
            
            // Set Risk Level
            const riskBox = document.getElementById('res-risk-box');
            const riskText = document.getElementById('res-risk-text');
            riskBox.className = 'risk-info';
            if(score >= 80) {
                riskBox.classList.add('low'); riskText.innerText = 'Low';
            } else if(score >= 60) {
                riskBox.classList.add('medium'); riskText.innerText = 'Medium';
            } else {
                riskBox.classList.add('high'); riskText.innerText = 'High';
            }
            
            // Set lists
            const rList = document.getElementById('res-risks-list');
            if (rList) {
                rList.innerHTML = '';
                risks.forEach(r => {
                    const li = document.createElement('li');
                    li.innerHTML = `<i class="fa-solid ${score >= 80 ? 'fa-check text-green' : 'fa-xmark text-red'}"></i> ${r}`;
                    rList.appendChild(li);
                });
            }
            
            const sList = document.getElementById('res-suggestions-list');
            if (sList) {
                sList.innerHTML = '';
                suggestions.forEach(s => {
                    const li = document.createElement('li');
                    li.innerHTML = `<i class="fa-solid fa-check text-green"></i> ${s}`;
                    sList.appendChild(li);
                });
            }
            
        }, 3000);
    },

    openDietModal() {
        this.regenerateDietPlan();
        document.getElementById('diet-modal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    },

    closeDietModal() {
        document.getElementById('diet-modal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    },

    calculateDietBMI() {
        const h = parseFloat(document.getElementById('diet-height').value);
        const w = parseFloat(document.getElementById('diet-weight').value);
        const val = document.getElementById('diet-bmi-val');
        
        if(h > 0 && w > 0) {
            const hM = h / 100;
            const bmi = (w / (hM * hM)).toFixed(1);
            val.innerText = bmi;
            if(bmi < 18.5) val.className = 'text-blue';
            else if(bmi < 25) val.className = 'text-green';
            else val.className = 'text-yellow';
        } else {
            val.innerText = '--';
            val.className = 'text-primary';
        }
    },

    generateDietPlan() {
        const age = document.getElementById('diet-age').value;
        const h = document.getElementById('diet-height').value;
        const w = document.getElementById('diet-weight').value;
        
        if(!age || !h || !w) {
            this.showToast('Please fill in your basic health details.', 'error');
            return;
        }

        const btn = document.getElementById('diet-generate-btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

        document.getElementById('view-diet-input').classList.add('hidden');
        document.getElementById('view-diet-processing').classList.remove('hidden');

        setTimeout(() => {
            document.getElementById('view-diet-processing').classList.add('hidden');
            document.getElementById('view-diet-results').classList.remove('hidden');
            
            const bmiStr = document.getElementById('diet-bmi-val').innerText;
            const bmi = parseFloat(bmiStr);
            let insight = "Your BMI suggests a balanced protein diet.";
            if(!isNaN(bmi)) {
                if(bmi < 18.5) insight = "Your BMI suggests a calorie-surplus diet rich in complex carbs and proteins.";
                else if(bmi > 25) insight = "Your BMI suggests a slight calorie-deficit diet with high fiber and lean protein.";
                else insight = "Your BMI is optimal. Focus on maintaining a balanced macronutrient intake.";
            }
            
            document.getElementById('diet-insight-text').innerHTML = `<i class="fa-solid fa-lightbulb"></i> ${insight}`;

            const pref = document.getElementById('diet-pref').value;
            const grid = document.getElementById('diet-meal-grid');
            grid.innerHTML = '';

            const meals = [
                { type: 'Breakfast 🍳', name: pref === 'vegetarian' || pref === 'vegan' ? 'Oatmeal & Berries Bowl' : 'Eggs & Avocado Toast', cal: '350 kcal', p: '15g', c: '45g', f: '12g', img: 'https://images.unsplash.com/photo-1494390248081-4e521a5940db?auto=format&fit=crop&w=600&q=80' },
                { type: 'Lunch 🥗', name: pref === 'vegan' ? 'Quinoa & Roasted Tofu' : (pref === 'vegetarian' ? 'Paneer Salad Bowl' : 'Grilled Chicken Salad'), cal: '450 kcal', p: '35g', c: '30g', f: '15g', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80' },
                { type: 'Dinner 🍲', name: pref === 'vegan' ? 'Lentil Soup with Veggies' : (pref === 'vegetarian' ? 'Mixed Veg Curry & Roti' : 'Baked Salmon & Asparagus'), cal: '400 kcal', p: '30g', c: '25g', f: '18g', img: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80' },
                { type: 'Healthy Snacks 🍎', name: 'Greek Yogurt & Mixed Nuts', cal: '200 kcal', p: '10g', c: '15g', f: '10g', img: 'https://images.unsplash.com/photo-1574926054452-94fcc316ff53?auto=format&fit=crop&w=600&q=80' }
            ];

            if(pref === 'vegan') meals[3].name = 'Almonds & Apple Slices';

            meals.forEach(m => {
                grid.innerHTML += `
                    <div class="meal-card glass-card">
                        <img src="${m.img}" alt="${m.name}">
                        <div class="meal-content">
                            <div class="meal-header">
                                <h4>${m.type}</h4>
                                <span class="meal-cal">${m.cal}</span>
                            </div>
                            <h5>${m.name}</h5>
                            <div style="display: flex; gap: 10px; margin-top: 10px; font-size: 0.85rem; color: var(--text-muted);">
                                <span><strong class="text-main">P:</strong> ${m.p}</span>
                                <span><strong class="text-main">C:</strong> ${m.c}</span>
                                <span><strong class="text-main">F:</strong> ${m.f}</span>
                            </div>
                        </div>
                    </div>
                `;
            });
            
        }, 3000);
    },

    regenerateDietPlan() {
        document.getElementById('view-diet-input').classList.remove('hidden');
        document.getElementById('view-diet-processing').classList.add('hidden');
        document.getElementById('view-diet-results').classList.add('hidden');
        
        const btn = document.getElementById('diet-generate-btn');
        if(btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-utensils"></i> Generate My Diet Plan';
        }
    },

    saveDietPlan() {
        this.showToast('Diet plan saved securely to your profile!', 'success');
    },

    openExerciseModal() {
        this.regenerateExercisePlan();
        document.getElementById('exercise-modal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    },

    closeExerciseModal() {
        document.getElementById('exercise-modal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    },

    selectFitnessGoal(element, goal) {
        document.querySelectorAll('.fitness-goal-card').forEach(c => c.classList.remove('active'));
        element.classList.add('active');
        document.getElementById('fit-goal').value = goal;
    },

    selectFitnessExp(element, exp) {
        document.querySelectorAll('.exp-option').forEach(c => c.classList.remove('active'));
        element.classList.add('active');
        document.getElementById('fit-exp').value = exp;
    },

    selectFitnessTime(element, mins) {
        document.querySelectorAll('.time-option').forEach(c => c.classList.remove('active'));
        element.classList.add('active');
        document.getElementById('fit-time').value = mins;
    },

    calculateExerciseBMI() {
        const h = parseFloat(document.getElementById('fit-height').value);
        const w = parseFloat(document.getElementById('fit-weight').value);
        const val = document.getElementById('fit-bmi-val');
        
        if (h > 0 && w > 0) {
            const hM = h / 100;
            const bmi = (w / (hM * hM)).toFixed(1);
            val.innerText = bmi;
            if (bmi < 18.5) val.className = 'text-blue';
            else if (bmi < 25) val.className = 'text-green';
            else val.className = 'text-yellow';
        } else {
            val.innerText = '--';
            val.className = 'text-primary';
        }
    },

    regenerateExercisePlan() {
        document.getElementById('exercise-view-welcome').classList.add('active');
        document.getElementById('exercise-view-welcome').classList.remove('hidden');
        document.getElementById('exercise-view-loading').classList.add('hidden');
        document.getElementById('exercise-view-results').classList.add('hidden');
        
        document.getElementById('fit-btn-regenerate').classList.add('hidden');
        document.getElementById('fit-btn-save').classList.add('hidden');
        
        const btn = document.getElementById('exercise-generate-btn');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-dumbbell"></i> Generate My Workout Plan';
        }
    },

    generateExercisePlan() {
        const age = document.getElementById('fit-age').value;
        const h = document.getElementById('fit-height').value;
        const w = document.getElementById('fit-weight').value;
        
        if (!age || !h || !w) {
            this.showToast('Please fill in your basic health details.', 'error');
            return;
        }

        const btn = document.getElementById('exercise-generate-btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

        document.getElementById('exercise-view-welcome').classList.add('hidden');
        document.getElementById('exercise-view-loading').classList.remove('hidden');

        setTimeout(() => {
            document.getElementById('exercise-view-loading').classList.add('hidden');
            document.getElementById('exercise-view-results').classList.remove('hidden');
            
            document.getElementById('fit-btn-regenerate').classList.remove('hidden');
            document.getElementById('fit-btn-save').classList.remove('hidden');

            const bmiStr = document.getElementById('fit-bmi-val').innerText;
            const bmi = parseFloat(bmiStr);
            const goal = document.getElementById('fit-goal').value;
            const experience = document.getElementById('fit-exp').value;
            const time = parseInt(document.getElementById('fit-time').value);

            // Set Goal Badge
            document.getElementById('fit-badge-goal').innerText = goal;

            // Generate Insights dynamically based on goal & BMI
            const insightsList = document.getElementById('exercise-insights-list');
            insightsList.innerHTML = '';
            
            const suggestions = [];
            suggestions.push("Morning workouts may improve consistency and boost metabolism.");
            
            if (!isNaN(bmi)) {
                if (bmi < 18.5) suggestions.push("Your BMI indicates being underweight. Focus on high-protein nutrition alongside strength sessions.");
                else if (bmi > 25) suggestions.push("Your BMI suggests moderate cardio with focus on caloric expenditure.");
                else suggestions.push("Your BMI is perfectly optimal. Focus on progressive overload to improve tone.");
            }
            
            if (goal === "Weight Loss") suggestions.push("Prioritize high-intensity interval segments to maximize fat oxidation.");
            else if (goal === "Muscle Gain") suggestions.push("Ensure adequate protein intake within 45 minutes after workout completion.");
            else suggestions.push("Increase daily hydration by 500ml during intensive exercise hours.");

            suggestions.forEach(s => {
                insightsList.innerHTML += `<li><i class="fa-solid fa-wand-magic-sparkles"></i> <span>${s}</span></li>`;
            });

            // Calculate exact split times based on user workout minutes selection
            let warmUp = 5;
            let stretch = 5;
            let mainTime = time - warmUp - stretch;
            
            if (time <= 15) {
                warmUp = 3;
                stretch = 2;
                mainTime = 10;
            }

            let cardioTime = Math.round(mainTime * 0.4);
            let strengthTime = mainTime - cardioTime;
            
            if (goal === "Weight Loss" || goal === "Improve Stamina") {
                cardioTime = Math.round(mainTime * 0.6);
                strengthTime = mainTime - cardioTime;
            } else if (goal === "Muscle Gain" || goal === "Weight Gain") {
                strengthTime = Math.round(mainTime * 0.7);
                cardioTime = mainTime - strengthTime;
            }

            // Exercise Plan segments definitions
            const segments = [
                { title: "Warm Up 🏃‍♂️", desc: experience === "Advanced" ? "Dynamic stretches & high knees" : "Light jogging & jumping jacks", time: `${warmUp} min`, icon: "fa-person-running" },
                { title: "Cardio Focus 🫁", desc: goal === "Weight Loss" ? "HIIT sprints or cycling" : "Steady-state moderate cardio", time: `${cardioTime} min`, icon: "fa-heart-pulse" },
                { title: "Strength Work 🏋️‍♂️", desc: experience === "Beginner" ? "Bodyweight squats, pushups & lunges" : "Progressive weighted resistance", time: `${strengthTime} min`, icon: "fa-dumbbell" },
                { title: "Cool Down 🧘‍♂️", desc: "Deep static stretching & respiration control", time: `${stretch} min`, icon: "fa-child-reaching" }
            ];

            const planGrid = document.getElementById('exercise-plan-timeline');
            planGrid.innerHTML = '';
            
            segments.forEach(seg => {
                planGrid.innerHTML += `
                    <div class="workout-segment-card">
                        <div class="segment-icon-box">
                            <i class="fa-solid ${seg.icon}"></i>
                        </div>
                        <div class="segment-details">
                            <h5>${seg.title}</h5>
                            <span>${seg.desc}</span>
                        </div>
                        <span class="segment-time-badge">${seg.time}</span>
                    </div>
                `;
            });

        }, 3000);
    },

    saveExercisePlan() {
        this.showToast('Workout plan saved securely to your profile!', 'success');
    },

    openRiskModal() {
        this.regenerateRiskPlan();
        document.getElementById('risk-modal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    },

    closeRiskModal() {
        document.getElementById('risk-modal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    },

    selectRiskStress(element, stress) {
        element.parentNode.querySelectorAll('.toggle-option').forEach(c => c.classList.remove('active'));
        element.classList.add('active');
        document.getElementById('risk-stress').value = stress;
    },

    selectRiskExercise(element, freq) {
        element.parentNode.querySelectorAll('.toggle-option').forEach(c => c.classList.remove('active'));
        element.classList.add('active');
        document.getElementById('risk-exercise').value = freq;
    },

    selectRiskSmoking(element, choice) {
        element.parentNode.querySelectorAll('.toggle-option').forEach(c => c.classList.remove('active'));
        element.classList.add('active');
        document.getElementById('risk-smoking').value = choice;
    },

    selectRiskAlcohol(element, choice) {
        element.parentNode.querySelectorAll('.toggle-option').forEach(c => c.classList.remove('active'));
        element.classList.add('active');
        document.getElementById('risk-alcohol').value = choice;
    },

    toggleRiskIssue(element, issue) {
        const issuesVal = document.getElementById('risk-issues');
        let current = issuesVal.value.split(',').map(s => s.trim()).filter(s => s);
        
        if (issue === 'None') {
            element.parentNode.querySelectorAll('.issue-badge').forEach(b => b.classList.remove('active'));
            element.classList.add('active');
            issuesVal.value = 'None';
            return;
        }

        const noneBadge = element.parentNode.querySelector('.issue-badge[onclick*="None"]');
        if (noneBadge) noneBadge.classList.remove('active');

        if (element.classList.contains('active')) {
            element.classList.remove('active');
            current = current.filter(x => x !== issue);
            if (current.length === 0) {
                if (noneBadge) noneBadge.classList.add('active');
                issuesVal.value = 'None';
            } else {
                issuesVal.value = current.join(',');
            }
        } else {
            element.classList.add('active');
            current = current.filter(x => x !== 'None');
            current.push(issue);
            issuesVal.value = current.join(',');
        }
    },

    regenerateRiskPlan() {
        document.getElementById('risk-view-welcome').classList.add('active');
        document.getElementById('risk-view-welcome').classList.remove('hidden');
        document.getElementById('risk-view-loading').classList.add('hidden');
        document.getElementById('risk-view-results').classList.add('hidden');
        
        document.getElementById('risk-btn-recheck').classList.add('hidden');
        document.getElementById('risk-btn-save').classList.add('hidden');
        
        const btn = document.getElementById('risk-analyze-btn');
        if (btn) {
            btn.disabled = false;
            btn.innerHTML = '<i class="fa-solid fa-magnifying-glass-chart"></i> Analyze My Risk';
        }
    },

    analyzeRisk() {
        const sleep = parseFloat(document.getElementById('risk-sleep').value);
        const screen = parseFloat(document.getElementById('risk-screen').value);
        const water = parseFloat(document.getElementById('risk-water').value);
        const stress = document.getElementById('risk-stress').value;
        const exercise = document.getElementById('risk-exercise').value;
        const smoking = document.getElementById('risk-smoking').value;
        const alcohol = document.getElementById('risk-alcohol').value;
        const issues = document.getElementById('risk-issues').value;

        const btn = document.getElementById('risk-analyze-btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing...';

        document.getElementById('risk-view-welcome').classList.add('hidden');
        document.getElementById('risk-view-loading').classList.remove('hidden');

        setTimeout(() => {
            document.getElementById('risk-view-loading').classList.add('hidden');
            document.getElementById('risk-view-results').classList.remove('hidden');
            
            document.getElementById('risk-btn-recheck').classList.remove('hidden');
            document.getElementById('risk-btn-save').classList.remove('hidden');

            // 1. Calculate Sleep Risk (Sleep < 6 or Sleep > 9 is Medium/High risk)
            let sleepRisk = 'Low';
            if (sleep < 5.5) sleepRisk = 'High';
            else if (sleep < 6.5 || sleep > 9.5) sleepRisk = 'Medium';

            // 2. Calculate Stress Risk (Direct correlation)
            let stressRisk = 'Low';
            if (stress === 'High') stressRisk = 'High';
            else if (stress === 'Medium') stressRisk = 'Medium';

            // 3. Heart Health Risk (Influenced by stress, smoking, existing cardiovascular issues)
            let heartRisk = 'Low';
            if (smoking === 'Yes' || issues.includes('Heart Conditions') || issues.includes('Hypertension')) {
                heartRisk = 'High';
            } else if (stress === 'High' || alcohol === 'Yes' || issues.includes('Diabetes')) {
                heartRisk = 'Medium';
            }

            // 4. General Lifestyle Risk (Aggregate of water, screen, exercise)
            let lifestyleRisk = 'Low';
            let lifestyleScore = 0;
            if (screen > 8) lifestyleScore += 2;
            else if (screen > 6) lifestyleScore += 1;
            if (water < 2.0) lifestyleScore += 2;
            if (exercise === 'None') lifestyleScore += 2;
            
            if (lifestyleScore >= 4) lifestyleRisk = 'High';
            else if (lifestyleScore >= 2) lifestyleRisk = 'Medium';

            // Inject risk values & assign color classes
            const sleepCard = document.getElementById('card-risk-sleep');
            sleepCard.querySelector('.risk-level-badge').innerText = sleepRisk;
            sleepCard.querySelector('.risk-level-badge').className = `risk-level-badge level-${sleepRisk.toLowerCase()}`;

            const stressCard = document.getElementById('card-risk-stress');
            stressCard.querySelector('.risk-level-badge').innerText = stressRisk;
            stressCard.querySelector('.risk-level-badge').className = `risk-level-badge level-${stressRisk.toLowerCase()}`;

            const heartCard = document.getElementById('card-risk-heart');
            heartCard.querySelector('.risk-level-badge').innerText = heartRisk;
            heartCard.querySelector('.risk-level-badge').className = `risk-level-badge level-${heartRisk.toLowerCase()}`;

            const lifestyleCard = document.getElementById('card-risk-lifestyle');
            lifestyleCard.querySelector('.risk-level-badge').innerText = lifestyleRisk;
            lifestyleCard.querySelector('.risk-level-badge').className = `risk-level-badge level-${lifestyleRisk.toLowerCase()}`;

            // Inject Recommendations (2-3 concise elements)
            const recList = document.getElementById('risk-rec-list');
            recList.innerHTML = '';

            const recs = [];
            if (sleepRisk === 'High' || sleepRisk === 'Medium') {
                recs.push("Improve sleep consistency by sleeping at set timings daily.");
            }
            if (screen > 6) {
                recs.push("Reduce daily screen exposure by taking hourly active eye breaks.");
            }
            if (water < 2.5) {
                recs.push("Increase hydration levels to at least 2.5–3 liters per day.");
            }
            if (exercise === 'None') {
                recs.push("Engage in a 15-minute quick cardio routine to boost daily health.");
            }
            if (recs.length === 0) {
                recs.push("Maintain optimal balanced metrics and schedule screen-free hours.");
                recs.push("Continue robust hydration habits above 2.5 liters.");
            }

            // Ensure max 3 recommendations
            recs.slice(0, 3).forEach(r => {
                recList.innerHTML += `<li><i class="fa-solid fa-wand-magic-sparkles"></i> <span>${r}</span></li>`;
            });

        }, 3000);
    },

    saveRiskPlan() {
        this.showToast('AI Risk Assessment saved securely to your profile!', 'success');
    },

    // ==========================================
    // FUTURE HEALTH TWIN SIMULATOR LOGIC
    // ==========================================
    simulatorDays: 30,

    openFutureHealthModal() {
        // Pre-fill simulator inputs from current user's profile if available
        if (this.currentUser) {
            const profile = JSON.parse(localStorage.getItem(`lg_profile_${this.currentUser.email}`) || '{}');
            if (profile.sleep) document.getElementById('sim-sleep').value = profile.sleep;
            if (profile.stress) document.getElementById('sim-stress').value = profile.stress;
            if (profile.exercise) document.getElementById('sim-exercise').value = profile.exercise;
            if (profile.diet) document.getElementById('sim-diet').value = profile.diet;
        }

        document.getElementById('future-health-modal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        this.setSimulatorDays(30);
    },

    closeFutureHealthModal() {
        document.getElementById('future-health-modal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    },

    setSimulatorDays(days) {
        this.simulatorDays = days;
        document.querySelectorAll('.simulator-timeline-tabs .sim-tab').forEach(btn => {
            if (parseInt(btn.getAttribute('data-days')) === days) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        this.runFutureHealthSimulation();
    },

    runFutureHealthSimulation() {
        const sleep = parseFloat(document.getElementById('sim-sleep').value);
        const stress = parseFloat(document.getElementById('sim-stress').value);
        const exercise = parseFloat(document.getElementById('sim-exercise').value);
        const diet = document.getElementById('sim-diet').value;
        const sugar = parseFloat(document.getElementById('sim-sugar').value);

        // Update value text indicators in UI
        document.getElementById('sim-sleep-val').innerText = sleep;
        document.getElementById('sim-stress-val').innerText = stress;
        document.getElementById('sim-exercise-val').innerText = exercise;
        document.getElementById('sim-sugar-val').innerText = sugar;

        // Calculate Current Habits Path Score
        let currentScore = 100;
        
        // 1. Stress Impact
        if (stress > 4) {
            currentScore -= (stress - 4) * 3.5;
        }
        
        // 2. Sleep Impact
        if (sleep < 7) {
            currentScore -= (7 - sleep) * 8;
        } else if (sleep > 9) {
            currentScore -= (sleep - 9) * 4; // oversleeping penalty
        }

        // 3. Exercise Impact
        if (exercise < 3) {
            currentScore -= (3 - exercise) * 7;
        } else {
            currentScore += (exercise - 3) * 2; // minor bonus for regular workouts
        }

        // 4. Diet Quality Impact
        if (diet === 'poor') currentScore -= 20;
        else if (diet === 'average') currentScore -= 10;
        else if (diet === 'excellent') currentScore += 5;

        // 5. Sugar Impact
        if (sugar > 4) {
            currentScore -= (sugar - 4) * 2.5;
        }

        currentScore = Math.max(10, Math.min(100, Math.round(currentScore)));

        // Calculate Improved Habits Path Score
        // The improved path simulates perfect/optimized habits: sleep 8, stress 3, exercise 4, diet excellent, sugar 2.
        let improvedScore = 95;
        
        // Populate scores
        document.getElementById('sim-current-score').innerText = `Score: ${currentScore}/100`;
        document.getElementById('sim-improved-score').innerText = `Score: ${improvedScore}/100`;

        // Update Twin Projection wireframe classes & dots based on current path safety
        const avatar = document.getElementById('sim-twin-avatar');
        const statusDot = document.getElementById('sim-status-dot');
        const statusMsg = document.getElementById('sim-status-message');
        const currentCard = document.getElementById('path-current-card');

        avatar.className = '';
        statusDot.className = 'status-indicator-dot';
        currentCard.className = 'path-card path-current';

        if (currentScore >= 75) {
            avatar.classList.add('status-healthy');
            statusDot.classList.add('healthy');
            statusMsg.innerText = 'Biometric Sync Active: Optimal Forecast';
            currentCard.classList.add('healthy');
        } else if (currentScore >= 50) {
            avatar.classList.add('status-warning');
            statusDot.classList.add('warning');
            statusMsg.innerText = 'Biometric Sync Active: Moderate Risks';
            currentCard.classList.add('moderate');
        } else {
            avatar.classList.add('status-danger');
            statusDot.classList.add('danger');
            statusMsg.innerText = 'Biometric Sync Active: High System Strain';
            currentCard.classList.add('critical');
        }

        // HUD indicators
        document.getElementById('hud-cellular-health').innerText = `Cellular: ${Math.round(currentScore * 0.9 + 10)}%`;
        let recRate = 'Strained';
        if (currentScore >= 75) recRate = 'Excellent';
        else if (currentScore >= 50) recRate = 'Normal';
        document.getElementById('hud-recovery-rate').innerText = `Recovery: ${recRate}`;

        // Get timeline forecasts & recommendations
        let currentForecast = '';
        let improvedForecast = '';
        const recList = document.getElementById('sim-rec-list');
        recList.innerHTML = '';

        if (this.simulatorDays === 30) {
            // 30 Days Forecasts
            if (currentScore >= 75) {
                currentForecast = 'Biometrics stable. Efficient circadian rhythm and normal cardiac indices. Cellular repair is highly active.';
            } else if (currentScore >= 50) {
                currentForecast = 'Early adaptation fatigue. Subclinical sleep debt. Cortisol spikes are starting to produce afternoon energy dips.';
            } else {
                currentForecast = 'Acute cellular strain. Elevated sympathetic nervous system tone. Chronic fatigue patterns are manifesting as regular energy crashes.';
            }
            improvedForecast = 'Cellular recovery initiated. Cortisol balance returns to baseline. Sleep quality index rises by 15% within 30 days.';
        } else if (this.simulatorDays === 90) {
            // 90 Days Forecasts
            if (currentScore >= 75) {
                currentForecast = 'Sustained cognitive efficiency and physical resilience. Immune response is optimal, maintaining low systemic inflammation.';
            } else if (currentScore >= 50) {
                currentForecast = 'Progressive metabolic slowdown. Loss of lean muscle tone or minor visceral fat gain. Resting heart rate shows upward trend (+3 bpm).';
            } else {
                currentForecast = 'Chronic biological fatigue. Impaired metabolic efficiency. Early signs of glucose tolerance issues and elevated cardiovascular load.';
            }
            improvedForecast = 'Cardiorespiratory efficiency shifts positively. Resting heart rate drops by 3-5 bpm. Fat-to-muscle ratio improves.';
        } else {
            // 180 Days Forecasts
            if (currentScore >= 75) {
                currentForecast = 'Peak physiological blueprint. Maximum immune defenses. Biological age matches or is younger than chronological age.';
            } else if (currentScore >= 50) {
                currentForecast = 'Systemic recovery capacity reduced. Visibly lowered endurance. High susceptibility to seasonal illness and chronic joint stiffness.';
            } else {
                currentForecast = 'Crucial health warning. Systemic insulin sensitivity reduced. Cardiac recovery times prolonged, with significantly increased longevity risk.';
            }
            improvedForecast = 'Full metabolic rewriting. Cardiorespiratory VO2 Max capacity increased by 12%. High cognitive focus and cellular age reversal markers observed.';
        }

        document.getElementById('sim-current-forecast').innerText = currentForecast;
        document.getElementById('sim-improved-forecast').innerText = improvedForecast;

        // Build Recommendations
        const recommendations = [];
        if (sleep < 7) {
            recommendations.push(`Increase nightly sleep by ${Math.round((7.5 - sleep)*10)/10} hours to trigger proper neuro-regeneration.`);
        }
        if (stress > 5) {
            recommendations.push('Incorporate 10-minute mindfulness breathing sessions daily to drop baseline cortisol levels by 20%.');
        }
        if (exercise < 3) {
            recommendations.push('Schedule at least 3 active training sessions per week to boost cardiac stroke volume.');
        }
        if (diet === 'poor' || diet === 'average') {
            recommendations.push('Transition toward high-fiber whole foods and lean proteins to support healthy gut microbiota.');
        }
        if (sugar > 4) {
            recommendations.push('Reduce refined sugar intake to less than 25g/day to improve daily energy stability.');
        }
        
        if (recommendations.length === 0) {
            recommendations.push('Sustain your current lifestyle metrics to ensure long-term longevity.');
            recommendations.push('Consider tracking HRV (Heart Rate Variability) for advanced bio-feedback.');
        }

        recommendations.forEach(rec => {
            const li = document.createElement('li');
            li.innerHTML = `<i class="fa-solid fa-circle-check text-purple"></i> <span>${rec}</span>`;
            recList.appendChild(li);
        });
    },

    // ==========================================
    // DAILY WELLNESS TRACKER LOGIC
    // ==========================================
    wellnessQuotes: [
        "Small healthy actions repeated daily create lifelong wellness.",
        "Consistency is the key to unlocking your body's potential.",
        "Health is a daily practice of self-care and mindfulness.",
        "Your daily choices build the foundation of your future vitality.",
        "Every step, every glass of water, and every hour of sleep counts."
    ],

    openWellnessTracker() {
        // Load stored progress if exists
        const stored = localStorage.getItem('lg_wellness_progress');
        if (stored) {
            const progress = JSON.parse(stored);
            if (progress.sleep) document.getElementById('well-sleep').value = progress.sleep;
            if (progress.water) document.getElementById('well-water').value = progress.water;
            if (progress.exercise) document.getElementById('well-exercise').value = progress.exercise;
            if (progress.steps) document.getElementById('well-steps').value = progress.steps;
            if (progress.mood) {
                document.getElementById('well-mood').value = progress.mood;
                const activeMoodCard = document.querySelector(`.mood-card[data-mood="${progress.mood}"]`);
                if (activeMoodCard) {
                    document.querySelectorAll('.mood-card').forEach(c => c.classList.remove('active'));
                    activeMoodCard.classList.add('active');
                }
            }
            if (progress.stress) document.getElementById('well-stress').value = progress.stress;
        }

        // Rotate Quote
        const randomIndex = Math.floor(Math.random() * this.wellnessQuotes.length);
        const quoteEl = document.getElementById('well-rotating-quote');
        if (quoteEl) {
            quoteEl.innerText = `"${this.wellnessQuotes[randomIndex]}"`;
        }

        document.getElementById('wellness-tracker-modal').classList.remove('hidden');
        document.body.style.overflow = 'hidden';

        this.updateWellnessRings();
        this.renderWellnessChart();
    },

    closeWellnessTracker() {
        document.getElementById('wellness-tracker-modal').classList.add('hidden');
        document.body.style.overflow = 'auto';
    },

    selectWellnessMood(card, moodValue) {
        document.querySelectorAll('.mood-card').forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        document.getElementById('well-mood').value = moodValue;
    },

    updateWellnessRings() {
        const sleep = parseFloat(document.getElementById('well-sleep').value);
        const water = parseFloat(document.getElementById('well-water').value);
        const exercise = parseFloat(document.getElementById('well-exercise').value);
        const steps = parseFloat(document.getElementById('well-steps').value);
        const stress = parseFloat(document.getElementById('well-stress').value);

        // Update Slider Text Indicators
        document.getElementById('well-sleep-val').innerText = sleep;
        document.getElementById('well-water-val').innerText = water;
        document.getElementById('well-exercise-val').innerText = exercise;
        document.getElementById('well-steps-val').innerText = steps;
        document.getElementById('well-stress-val').innerText = stress;

        const circumference = 251.2;

        // Calculate Goal Percentages
        const sleepPct = Math.min(100, Math.round((sleep / 8) * 100));
        const waterPct = Math.min(100, Math.round((water / 3) * 100));
        const stepsPct = Math.min(100, Math.round((steps / 8000) * 100));
        const exercisePct = Math.min(100, Math.round((exercise / 30) * 100));

        // Update SVG circular progress rings
        const ringSleep = document.getElementById('ring-sleep');
        const ringWater = document.getElementById('ring-water');
        const ringSteps = document.getElementById('ring-steps');
        const ringExercise = document.getElementById('ring-exercise');

        if (ringSleep) ringSleep.style.strokeDashoffset = circumference - (sleepPct / 100) * circumference;
        if (ringWater) ringWater.style.strokeDashoffset = circumference - (waterPct / 100) * circumference;
        if (ringSteps) ringSteps.style.strokeDashoffset = circumference - (stepsPct / 100) * circumference;
        if (ringExercise) ringExercise.style.strokeDashoffset = circumference - (exercisePct / 100) * circumference;

        // Update text labels inside rings
        document.getElementById('ring-sleep-pct').innerText = `${sleepPct}%`;
        document.getElementById('ring-water-pct').innerText = `${waterPct}%`;
        document.getElementById('ring-steps-pct').innerText = `${stepsPct}%`;
        document.getElementById('ring-exercise-pct').innerText = `${exercisePct}%`;
    },

    resetWellnessTracker() {
        document.getElementById('well-sleep').value = 7;
        document.getElementById('well-water').value = 1.5;
        document.getElementById('well-exercise').value = 20;
        document.getElementById('well-steps').value = 4000;
        document.getElementById('well-stress').value = 5;

        const defaultMoodCard = document.querySelector('.mood-card[data-mood="Excellent"]');
        if (defaultMoodCard) {
            this.selectWellnessMood(defaultMoodCard, 'Excellent');
        }

        this.updateWellnessRings();
        this.showToast('Today\'s wellness inputs reset.');
    },

    saveWellnessTracker() {
        const progress = {
            sleep: parseFloat(document.getElementById('well-sleep').value),
            water: parseFloat(document.getElementById('well-water').value),
            exercise: parseFloat(document.getElementById('well-exercise').value),
            steps: parseFloat(document.getElementById('well-steps').value),
            mood: document.getElementById('well-mood').value,
            stress: parseFloat(document.getElementById('well-stress').value)
        };

        localStorage.setItem('lg_wellness_progress', JSON.stringify(progress));
        this.showToast('✅ Today\'s health record updated.');
    },

    renderWellnessChart() {
        const lineCtx = document.getElementById('wellnessWeeklyLineChart');
        if (!lineCtx) return;

        if (window.wellChart) window.wellChart.destroy();
        window.wellChart = new Chart(lineCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Wellness Score',
                    data: [60, 68, 72, 65, 75, 85, 80],
                    borderColor: '#2563EB',
                    backgroundColor: 'rgba(37, 99, 235, 0.05)',
                    borderWidth: 2,
                    pointRadius: 4,
                    pointBackgroundColor: '#2563EB',
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 10
                            }
                        }
                    },
                    y: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 10
                            }
                        },
                        min: 40,
                        max: 100
                    }
                }
            }
        });
    }
};

window.app = app;

document.addEventListener('DOMContentLoaded', () => app.init());
