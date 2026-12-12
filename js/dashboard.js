/* ==========================================================================
   VitaAI AI Health Command Center Upgrades Plug-in
   ========================================================================== */

(function () {
    const dashboardState = {
        activeTab: 'health', // 'health', 'sleep', 'activity', 'hydration', 'stress'
        currentChart: null,
        currentUser: null,
        documents: [],
        images: []
    };

    // Helper to get active user details
    function getCurrentUser() {
        const userStr = localStorage.getItem('lg_user');
        if (userStr) {
            try { return JSON.parse(userStr); } catch (e) { return null; }
        }
        return null;
    }

    // Intercept app and setup dashboard triggers
    function initDashboardPlugin() {
        dashboardState.currentUser = getCurrentUser();

        // 1. Override app.renderDashboard
        app.renderDashboard = function () {
            dashboardState.currentUser = getCurrentUser();
            renderCommandCenter();
        };

        // 2. Override app.initMockDashboard (Experience Section)
        app.initMockDashboard = function () {
            dashboardState.currentUser = getCurrentUser();
            updateExperienceSection();
        };

        // 3. Register wraps for data synchronization
        wrapAction('savePredictionReport', function () {
            logPredictionEvent();
        });

        wrapAction('saveDietPlan', function () {
            logDietEvent();
        });

        wrapAction('saveExercisePlan', function () {
            logExerciseEvent();
        });

        wrapAction('saveRiskPlan', function () {
            logRiskEvent();
        });

        wrapAction('saveWellnessTracker', function () {
            logTrackerEvent();
            // Automatically log history as well
            if (window.logWellnessHistory) {
                window.logWellnessHistory();
            }
        });

        // Trigger updates if the user is currently on the dashboard page
        const dashboardView = document.getElementById('view-dashboard');
        if (dashboardView && !dashboardView.classList.contains('hidden')) {
            renderCommandCenter();
        }

        // Trigger updates on landing page Experience section
        updateExperienceSection();
    }

    // Wrapper function to intercept app actions safely
    function wrapAction(methodName, callback) {
        if (app[methodName]) {
            const originalMethod = app[methodName];
            app[methodName] = function () {
                originalMethod.apply(this, arguments);
                try {
                    callback();
                } catch (e) {
                    console.error(`Error in wrapped callback for ${methodName}:`, e);
                }
                // Automatically re-render dashboard and landing preview if open
                const dashboardView = document.getElementById('view-dashboard');
                if (dashboardView && !dashboardView.classList.contains('hidden')) {
                    renderCommandCenter();
                }
                updateExperienceSection();
            };
        }
    }

    // Capture Health Prediction metrics
    function logPredictionEvent() {
        const email = dashboardState.currentUser ? dashboardState.currentUser.email : 'guest';
        const score = document.getElementById('res-score')?.innerText || '80';
        const risk = document.getElementById('res-risk-text')?.innerText || 'Low';

        const predData = { score, risk, timestamp: new Date().toISOString() };
        localStorage.setItem(`lg_last_prediction_${email}`, JSON.stringify(predData));
        addTimelineEvent(email, `AI Health Prediction Completed: Score ${score}/100, Risk Level: ${risk}`);
    }

    // Capture Diet Plan details
    function logDietEvent() {
        const email = dashboardState.currentUser ? dashboardState.currentUser.email : 'guest';
        const goal = document.getElementById('diet-goal')?.value || 'maintain';
        const pref = document.getElementById('diet-pref')?.value || 'vegetarian';
        const water = document.getElementById('diet-water')?.value || '2.5';

        const dietData = { goal, pref, water, timestamp: new Date().toISOString() };
        localStorage.setItem(`lg_last_diet_${email}`, JSON.stringify(dietData));
        addTimelineEvent(email, `Diet Plan Generated: Goal - ${goal.replace('_', ' ')}, Preference - ${pref}`);
    }

    // Capture Exercise Workout details
    function logExerciseEvent() {
        const email = dashboardState.currentUser ? dashboardState.currentUser.email : 'guest';
        const goal = document.getElementById('fit-goal')?.value || 'General Fitness';
        const time = document.getElementById('fit-time')?.value || '30';
        const exp = document.getElementById('fit-exp')?.value || 'Beginner';

        const exerciseData = { goal, time, exp, timestamp: new Date().toISOString() };
        localStorage.setItem(`lg_last_exercise_${email}`, JSON.stringify(exerciseData));
        addTimelineEvent(email, `Workout Plan Created: Goal - ${goal}, Duration - ${time} mins (${exp})`);
    }

    // Capture Risk Assessment details
    function logRiskEvent() {
        const email = dashboardState.currentUser ? dashboardState.currentUser.email : 'guest';
        
        // Compute aggregate risk from DOM
        const sleepR = document.getElementById('card-risk-sleep')?.querySelector('.risk-level-badge')?.innerText || 'Low';
        const stressR = document.getElementById('card-risk-stress')?.querySelector('.risk-level-badge')?.innerText || 'Low';
        const heartR = document.getElementById('card-risk-heart')?.querySelector('.risk-level-badge')?.innerText || 'Low';
        const lifeR = document.getElementById('card-risk-lifestyle')?.querySelector('.risk-level-badge')?.innerText || 'Low';

        let maxRisk = 'Low';
        if (sleepR === 'High' || stressR === 'High' || heartR === 'High' || lifeR === 'High') {
            maxRisk = 'High';
        } else if (sleepR === 'Medium' || stressR === 'Medium' || heartR === 'Medium' || lifeR === 'Medium') {
            maxRisk = 'Medium';
        }

        const riskData = { sleepR, stressR, heartR, lifeR, maxRisk, timestamp: new Date().toISOString() };
        localStorage.setItem(`lg_last_risk_${email}`, JSON.stringify(riskData));
        addTimelineEvent(email, `AI Risk Assessment Saved: Calculated Overall Risk: ${maxRisk}`);
    }

    // Capture Daily Health Tracker logs
    function logTrackerEvent() {
        const email = dashboardState.currentUser ? dashboardState.currentUser.email : 'guest';
        const sleep = parseFloat(document.getElementById('well-sleep').value);
        const water = parseFloat(document.getElementById('well-water').value);
        const exercise = parseFloat(document.getElementById('well-exercise').value);
        const steps = parseFloat(document.getElementById('well-steps').value);
        const mood = document.getElementById('well-mood').value;
        const stress = parseFloat(document.getElementById('well-stress').value);

        addTimelineEvent(email, `Wellness Tracker Saved: Mood: ${mood}, Sleep: ${sleep}h, Hydration: ${water}L, Steps: ${steps}`);
    }

    // Log timeline event helpers
    function addTimelineEvent(email, description) {
        const historyKey = `lg_health_timeline_${email}`;
        const timeline = JSON.parse(localStorage.getItem(historyKey) || '[]');
        
        timeline.unshift({
            date: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            dateStr: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
            desc: description,
            timestamp: Date.now()
        });

        // Cap at 10 items
        if (timeline.length > 10) timeline.pop();
        localStorage.setItem(historyKey, JSON.stringify(timeline));
    }

    // Render the beautiful AI Health Command Center inside `#view-dashboard`
    function renderCommandCenter() {
        const dashboardView = document.getElementById('view-dashboard');
        if (!dashboardView) return;

        const email = dashboardState.currentUser ? dashboardState.currentUser.email : 'guest';
        const name = dashboardState.currentUser ? dashboardState.currentUser.name : 'Health Explorer';

        // Load data keys
        const profile = JSON.parse(localStorage.getItem(`lg_profile_${email}`) || '{}');
        const tracker = JSON.parse(localStorage.getItem('lg_wellness_progress') || '{"sleep":7,"water":1.5,"exercise":20,"steps":4000,"mood":"Good","stress":5}');
        const lastPred = JSON.parse(localStorage.getItem(`lg_last_prediction_${email}`) || '{"score":"82","risk":"Low"}');
        const lastDiet = JSON.parse(localStorage.getItem(`lg_last_diet_${email}`) || '{"goal":"maintain","pref":"vegetarian","water":"2.5"}');
        const lastExercise = JSON.parse(localStorage.getItem(`lg_last_exercise_${email}`) || '{"goal":"General Fitness","time":"30","exp":"Beginner"}');
        const lastRisk = JSON.parse(localStorage.getItem(`lg_last_risk_${email}`) || '{"maxRisk":"Low"}');
        const profilePhoto = localStorage.getItem(`lg_profile_photo_${email}`) || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=200';

        // Calculate BMI
        let bmi = '22.5';
        if (profile.weight && profile.height) {
            const heightM = profile.height / 100;
            bmi = (profile.weight / (heightM * heightM)).toFixed(1);
        }

        // Calculate Health Score
        let score = 82;
        if (lastPred && lastPred.score) {
            score = parseInt(lastPred.score);
        }

        // Assemble Command Center HTML
        dashboardView.innerHTML = `
            <div class="dashboard-layout">
                <aside class="sidebar glass-panel">
                    <div class="logo"><i class="fa-solid fa-shield-heart text-primary"></i> VitaAI</div>
                    <ul class="side-nav">
                        <li class="active"><i class="fa-solid fa-gauge-high"></i> Command Center</li>
                        <li onclick="app.navigate('prediction')"><i class="fa-solid fa-wand-magic-sparkles"></i> AI Predictions</li>
                        <li onclick="app.navigate('landing')"><i class="fa-solid fa-earth-americas"></i> Back to Site</li>
                        <li class="logout-btn mt-auto" onclick="app.logout()"><i class="fa-solid fa-arrow-right-from-bracket"></i> Logout</li>
                    </ul>
                </aside>
                <main class="dashboard-main-content">
                    <header class="dash-header">
                        <h2>AI Health Command Center</h2>
                        <button class="btn btn-primary" onclick="app.openWellnessTracker()"><i class="fa-solid fa-pen-to-square"></i> Log Daily Parameters</button>
                    </header>
                    
                    <div class="command-center-grid">
                        <!-- Left Column: Profile Card, Docs, Gallery -->
                        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                            <!-- Profile Card -->
                            <div class="profile-card">
                                <div class="profile-card-header">
                                    <span class="profile-badge">AI Core Active</span>
                                    <button class="chat-header-btn" id="dash-btn-edit-age" title="Edit Profile Details"><i class="fa-solid fa-user-pen"></i></button>
                                </div>
                                <div class="profile-photo-wrap" id="dash-profile-photo-trigger">
                                    <img class="profile-photo-img" id="dash-profile-avatar" src="${profilePhoto}" alt="User Avatar">
                                    <div class="profile-photo-overlay">
                                        <i class="fa-solid fa-camera"></i>
                                        <span>CHANGE</span>
                                    </div>
                                    <input type="file" id="dash-profile-uploader" style="display:none;" accept="image/*">
                                </div>
                                <div class="profile-info">
                                    <h3 id="dash-profile-name">${name}</h3>
                                    <p id="dash-profile-age-txt">Fasting Bio-Profile | Age: <strong>${profile.age || 28}</strong></p>
                                </div>
                                <div class="profile-mini-metrics">
                                    <div class="p-metric-item">
                                        <span>BMI</span>
                                        <strong>${bmi}</strong>
                                    </div>
                                    <div class="p-metric-item">
                                        <span>SCORE</span>
                                        <strong class="text-green">${score}</strong>
                                    </div>
                                    <div class="p-metric-item">
                                        <span>RISK</span>
                                        <strong class="${lastRisk.maxRisk === 'High' ? 'text-red' : (lastRisk.maxRisk === 'Medium' ? 'text-yellow' : 'text-blue')}">${lastRisk.maxRisk}</strong>
                                    </div>
                                </div>
                                <svg class="profile-mesh-vector" viewBox="0 0 120 40" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M0 20 Q15 5 30 20 T60 20 T90 20 T120 20" fill="none" stroke="#2563EB" stroke-width="1.5" opacity="0.3"/>
                                    <path d="M0 25 Q15 15 30 25 T60 25 T90 25 T120 25" fill="none" stroke="#10B981" stroke-width="1.2" opacity="0.2"/>
                                    <circle cx="30" cy="20" r="2" fill="#2563EB" />
                                    <circle cx="60" cy="20" r="2" fill="#2563EB" />
                                    <circle cx="90" cy="20" r="2" fill="#10B981" />
                                </svg>
                            </div>

                            <!-- Document Center -->
                            <div class="doc-center-panel">
                                <div class="doc-center-header">
                                    <h3><i class="fa-solid fa-folder-open"></i> Health Document Center</h3>
                                </div>
                                <div class="upload-dropzone" id="dash-doc-dropzone">
                                    <i class="fa-solid fa-cloud-arrow-up"></i>
                                    <span>Drag & drop files or click</span>
                                    <p>Supports PDF, DOCX, TXT, CSV, medical reports</p>
                                    <input type="file" id="dash-doc-input" style="display:none;" multiple>
                                </div>
                                <div class="doc-list" id="dash-doc-list">
                                    <!-- Dynamic documents loaded here -->
                                </div>
                            </div>

                            <!-- Image Center Gallery -->
                            <div class="doc-center-panel" style="margin-top:0;">
                                <div class="doc-center-header">
                                    <h3><i class="fa-solid fa-images"></i> Medical Image Center</h3>
                                </div>
                                <div class="image-gallery-grid" id="dash-gallery-grid">
                                    <!-- Image thumbnails list -->
                                </div>
                            </div>
                        </div>

                        <!-- Right Column: Overview, Charts, Timeline, Insights -->
                        <div style="display: flex; flex-direction: column; gap: 1.5rem;">
                            <!-- Live Overview Grid -->
                            <div class="live-health-overview">
                                <div class="lh-card">
                                    <div class="lh-card-header">
                                        <i class="fa-solid fa-heart-circle-check text-green"></i>
                                        <span>HEALTH INDEX</span>
                                    </div>
                                    <strong class="text-green">${score}/100</strong>
                                    <p>Estimated score</p>
                                </div>
                                <div class="lh-card">
                                    <div class="lh-card-header">
                                        <i class="fa-solid fa-shield-halved text-blue"></i>
                                        <span>RISK METER</span>
                                    </div>
                                    <strong class="${lastRisk.maxRisk === 'High' ? 'text-red' : (lastRisk.maxRisk === 'Medium' ? 'text-yellow' : 'text-blue')}">${lastRisk.maxRisk}</strong>
                                    <p>Cardio forecast</p>
                                </div>
                                <div class="lh-card">
                                    <div class="lh-card-header">
                                        <i class="fa-solid fa-utensils text-yellow"></i>
                                        <span>DIET STATUS</span>
                                    </div>
                                    <strong style="font-size:1.1rem;white-space:nowrap;">${lastDiet.goal ? lastDiet.goal.replace('_', ' ').toUpperCase() : 'NO PLAN'}</strong>
                                    <p>${lastDiet.pref || 'Not generated'}</p>
                                </div>
                                <div class="lh-card">
                                    <div class="lh-card-header">
                                        <i class="fa-solid fa-dumbbell text-purple"></i>
                                        <span>EXERCISE</span>
                                    </div>
                                    <strong>${lastExercise.time || '--'}m</strong>
                                    <p>${lastExercise.goal ? lastExercise.goal.split(' ')[0] : 'No workouts'}</p>
                                </div>
                                <div class="lh-card">
                                    <div class="lh-card-header">
                                        <i class="fa-solid fa-moon text-indigo"></i>
                                        <span>SLEEP</span>
                                    </div>
                                    <strong>${tracker.sleep || '7'} hrs</strong>
                                    <p>Last logged</p>
                                </div>
                                <div class="lh-card">
                                    <div class="lh-card-header">
                                        <i class="fa-solid fa-droplet text-blue"></i>
                                        <span>HYDRATION</span>
                                    </div>
                                    <strong>${tracker.water || '1.5'}L</strong>
                                    <p>Today's intake</p>
                                </div>
                                <div class="lh-card">
                                    <div class="lh-card-header">
                                        <i class="fa-solid fa-brain text-red"></i>
                                        <span>STRESS LOAD</span>
                                    </div>
                                    <strong>${tracker.stress || '5'}/10</strong>
                                    <p>Sympathetic tone</p>
                                </div>
                            </div>

                            <!-- Analytics Charts Panel -->
                            <div class="analytics-panel">
                                <div class="analytics-header">
                                    <h3>Interactive Health Trends</h3>
                                    <div class="analytics-tabs">
                                        <button class="analytics-tab active" data-tab="health">Health</button>
                                        <button class="analytics-tab" data-tab="sleep">Sleep</button>
                                        <button class="analytics-tab" data-tab="activity">Activity</button>
                                        <button class="analytics-tab" data-tab="hydration">Hydration</button>
                                        <button class="analytics-tab" data-tab="stress">Stress</button>
                                    </div>
                                </div>
                                <div class="chart-display-container">
                                    <canvas id="dashboardWeeklyTrendChart"></canvas>
                                </div>
                            </div>

                            <!-- AI Insights Panel -->
                            <div class="insights-panel">
                                <h3><i class="fa-solid fa-wand-magic-sparkles text-yellow"></i> AI Diagnostic Insights</h3>
                                <div class="insights-list" id="dash-insights-list">
                                    <!-- Dynamic insights injected -->
                                </div>
                            </div>

                            <!-- Health Timeline -->
                            <div class="timeline-panel">
                                <h3><i class="fa-solid fa-history"></i> Health Sync Timeline</h3>
                                <div class="t-list" id="dash-timeline-list">
                                    <!-- Dynamic timeline cards -->
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
            
            <!-- Analysis Modal container -->
            <div id="dash-analysis-overlay" class="analysis-overlay" style="display:none;">
                <div class="analysis-modal">
                    <button class="chat-close-btn" style="position:absolute;top:15px;right:15px;" id="analysis-modal-close"><i class="fa-solid fa-times"></i></button>
                    <div id="analysis-loading" class="analysis-loader-wrap">
                        <i class="fa-solid fa-microchip analysis-loader-icon"></i>
                        <h4>Neural Scanning Document...</h4>
                        <p>Extracting health biomarkers and indexing clinical parameters...</p>
                        <div class="analysis-loader-bar">
                            <div class="analysis-loader-fill"></div>
                        </div>
                    </div>
                    <div id="analysis-results-box" class="analysis-result-content" style="display:none;">
                        <div class="analysis-result-header">
                            <h4><i class="fa-solid fa-file-shield text-green"></i> Bio-Marker Extraction Report</h4>
                        </div>
                        <div class="analysis-feedback-body" id="analysis-feedback-body">
                            <!-- Injected analysis -->
                        </div>
                    </div>
                </div>
            </div>

            <!-- Lightbox Modal container -->
            <div id="dash-lightbox-overlay" class="lightbox-overlay" style="display:none;">
                <div class="lightbox-content">
                    <img id="dash-lightbox-img" src="" alt="Enlarged Medical View">
                </div>
            </div>
        `;

        // Bind interactive event actions
        setupDashboardInteractions(email);

        // Render documents and images
        loadDocumentsAndImages(email);

        // Render insights and timeline list
        renderInsightsAndTimeline(email, tracker);

        // Initialize Analytics Trends charts
        renderTrendChart(email, dashboardState.activeTab);
    }

    // Set up profile photo uploader and tab clicks
    function setupDashboardInteractions(email) {
        const photoTrigger = document.getElementById('dash-profile-photo-trigger');
        const uploader = document.getElementById('dash-profile-uploader');
        if (photoTrigger && uploader) {
            photoTrigger.addEventListener('click', () => uploader.click());
            uploader.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function (evt) {
                        const base64 = evt.target.result;
                        localStorage.setItem(`lg_profile_photo_${email}`, base64);
                        document.getElementById('dash-profile-avatar').src = base64;
                        app.showToast("Profile avatar updated!", "success");
                        updateExperienceSection(); // Sync mock landing
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        // Age edit triggers
        const editAgeBtn = document.getElementById('dash-btn-edit-age');
        if (editAgeBtn) {
            editAgeBtn.addEventListener('click', () => {
                const age = prompt("Enter your age:", "28");
                if (age && !isNaN(age)) {
                    const profile = JSON.parse(localStorage.getItem(`lg_profile_${email}`) || '{}');
                    profile.age = parseInt(age);
                    localStorage.setItem(`lg_profile_${email}`, JSON.stringify(profile));
                    document.getElementById('dash-profile-age-txt').innerHTML = `Fasting Bio-Profile | Age: <strong>${age}</strong>`;
                    app.showToast("Age updated successfully!");
                    renderCommandCenter();
                }
            });
        }

        // Drag and drop events for dropzone
        const dropzone = document.getElementById('dash-doc-dropzone');
        const docInput = document.getElementById('dash-doc-input');

        if (dropzone && docInput) {
            dropzone.addEventListener('click', () => docInput.click());
            
            // Drag-over styling
            dropzone.addEventListener('dragover', (e) => {
                e.preventDefault();
                dropzone.style.borderColor = "#2563EB";
                dropzone.style.background = "#EFF6FF";
            });

            dropzone.addEventListener('dragleave', () => {
                dropzone.style.borderColor = "#CBD5E1";
                dropzone.style.background = "#FAF8F6";
            });

            dropzone.addEventListener('drop', (e) => {
                e.preventDefault();
                dropzone.style.borderColor = "#CBD5E1";
                dropzone.style.background = "#FAF8F6";
                handleDocFiles(e.dataTransfer.files, email);
            });

            docInput.addEventListener('change', (e) => {
                handleDocFiles(e.target.files, email);
            });
        }

        // Analytics tabs switching
        const tabs = document.querySelectorAll('.analytics-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                dashboardState.activeTab = tab.getAttribute('data-tab');
                renderTrendChart(email, dashboardState.activeTab);
            });
        });

        // Close Analysis modal overlay
        const analysisClose = document.getElementById('analysis-modal-close');
        if (analysisClose) {
            analysisClose.addEventListener('click', () => {
                document.getElementById('dash-analysis-overlay').style.display = 'none';
            });
        }

        // Close lightbox modal
        const lightbox = document.getElementById('dash-lightbox-overlay');
        if (lightbox) {
            lightbox.addEventListener('click', () => {
                lightbox.style.display = 'none';
            });
        }
    }

    // Handles files input and base64 parsing
    function handleDocFiles(files, email) {
        if (!files || files.length === 0) return;

        const docKey = `lg_health_docs_${email}`;
        const imageKey = `lg_health_images_${email}`;

        const docs = JSON.parse(localStorage.getItem(docKey) || '[]');
        const images = JSON.parse(localStorage.getItem(imageKey) || '[]');

        let filesProcessed = 0;

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const reader = new FileReader();

            reader.onload = function (evt) {
                const dataURL = evt.target.result;
                const isImage = file.type.startsWith('image/');

                if (isImage) {
                    images.push({
                        id: 'img_' + Date.now() + '_' + i,
                        name: file.name,
                        data: dataURL,
                        timestamp: new Date().toLocaleDateString()
                    });
                } else {
                    docs.push({
                        id: 'doc_' + Date.now() + '_' + i,
                        name: file.name,
                        size: (file.size / 1024).toFixed(1) + ' KB',
                        type: file.type || 'text/plain',
                        data: file.type.startsWith('text/') || file.name.endsWith('.csv') ? reader.result : 'Binary file preview available',
                        timestamp: new Date().toLocaleDateString()
                    });
                }

                filesProcessed++;
                if (filesProcessed === files.length) {
                    localStorage.setItem(docKey, JSON.stringify(docs));
                    localStorage.setItem(imageKey, JSON.stringify(images));
                    app.showToast("Files uploaded successfully!");
                    addTimelineEvent(email, `Uploaded ${files.length} medical file(s) to Health Document Center`);
                    renderCommandCenter();
                }
            };

            if (file.type.startsWith('image/')) {
                reader.readAsDataURL(file);
            } else if (file.type.startsWith('text/') || file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
                reader.readAsText(file);
            } else {
                // Mock doc files as dataurls
                reader.readAsDataURL(file);
            }
        }
    }

    // Load dynamic uploads files and image thumbs
    function loadDocumentsAndImages(email) {
        const docList = document.getElementById('dash-doc-list');
        const galleryGrid = document.getElementById('dash-gallery-grid');

        const docs = JSON.parse(localStorage.getItem(`lg_health_docs_${email}`) || '[]');
        const images = JSON.parse(localStorage.getItem(`lg_health_images_${email}`) || '[]');

        if (docList) {
            if (docs.length === 0) {
                docList.innerHTML = `<p style="font-size:0.8rem;color:#94A3B8;text-align:center;padding:1rem;">No reports uploaded yet.</p>`;
            } else {
                docList.innerHTML = docs.map(doc => {
                    const isTxt = doc.type.includes('text/') || doc.name.endsWith('.txt') || doc.name.endsWith('.csv');
                    return `
                        <div class="doc-item">
                            <div class="doc-info">
                                <div class="doc-icon"><i class="fa-solid ${isTxt ? 'fa-file-csv' : 'fa-file-pdf'}"></i></div>
                                <div class="doc-details">
                                    <span class="doc-name" title="${doc.name}">${doc.name}</span>
                                    <span class="doc-meta">${doc.size} | ${doc.timestamp}</span>
                                </div>
                            </div>
                            <div class="doc-actions">
                                <button class="doc-btn preview" onclick="window.previewDocument('${doc.id}')">Preview</button>
                                <button class="doc-btn analyze" onclick="window.analyzeDocument('${doc.id}')">Analyze</button>
                                <button class="doc-btn delete" onclick="window.deleteDocument('${doc.id}')">Delete</button>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }

        if (galleryGrid) {
            if (images.length === 0) {
                galleryGrid.innerHTML = `<p style="font-size:0.8rem;color:#94A3B8;grid-column:span 4;text-align:center;padding:1rem;">No medical snapshots.</p>`;
            } else {
                galleryGrid.innerHTML = images.map(img => `
                    <div class="gallery-thumb">
                        <img src="${img.data}" onclick="window.previewGalleryImage('${img.id}')" alt="Medical thumbnail">
                        <button class="gallery-delete-btn" onclick="window.deleteGalleryImage('${img.id}')"><i class="fa-solid fa-trash"></i></button>
                    </div>
                `).join('');
            }
        }

        // Global functions mapped for click triggers
        window.deleteDocument = function (id) {
            const list = JSON.parse(localStorage.getItem(`lg_health_docs_${email}`) || '[]');
            const updated = list.filter(d => d.id !== id);
            localStorage.setItem(`lg_health_docs_${email}`, JSON.stringify(updated));
            renderCommandCenter();
        };

        window.deleteGalleryImage = function (id) {
            const list = JSON.parse(localStorage.getItem(`lg_health_images_${email}`) || '[]');
            const updated = list.filter(img => img.id !== id);
            localStorage.setItem(`lg_health_images_${email}`, JSON.stringify(updated));
            renderCommandCenter();
        };

        window.previewGalleryImage = function (id) {
            const list = JSON.parse(localStorage.getItem(`lg_health_images_${email}`) || '[]');
            const found = list.find(img => img.id === id);
            if (found) {
                const lightbox = document.getElementById('dash-lightbox-overlay');
                const lightboxImg = document.getElementById('dash-lightbox-img');
                if (lightbox && lightboxImg) {
                    lightboxImg.src = found.data;
                    lightbox.style.display = 'flex';
                }
            }
        };

        window.previewDocument = function (id) {
            const list = JSON.parse(localStorage.getItem(`lg_health_docs_${email}`) || '[]');
            const found = list.find(d => d.id === id);
            if (found) {
                alert(`--- Document Preview ---\nName: ${found.name}\nUploaded: ${found.timestamp}\nSize: ${found.size}\n\nContent details:\n${found.data.substring(0, 300)}...`);
            }
        };

        window.analyzeDocument = function (id) {
            const list = JSON.parse(localStorage.getItem(`lg_health_docs_${email}`) || '[]');
            const found = list.find(d => d.id === id);
            if (!found) return;

            const overlay = document.getElementById('dash-analysis-overlay');
            const loading = document.getElementById('analysis-loading');
            const results = document.getElementById('analysis-results-box');
            const feedback = document.getElementById('analysis-feedback-body');

            if (overlay && loading && results && feedback) {
                overlay.style.display = 'flex';
                loading.style.display = 'flex';
                results.style.display = 'none';

                // Simulate progress fill and scan loading
                setTimeout(() => {
                    loading.style.display = 'none';
                    results.style.display = 'block';

                    let diagnosis = '';
                    const fname = found.name.toLowerCase();

                    if (fname.includes('glucose') || fname.includes('sugar') || fname.includes('diabet')) {
                        diagnosis = `
                            <h5>Sugar Indicators Scan</h5>
                            <p>Analysis identifies healthy fasting plasma glucose benchmarks. HBA1c levels average **5.4%**, indicating normal systemic insulin compliance over the past 90 days.</p>
                            <h5>Nutritional Revisions</h5>
                            <p>Your glycemic index trend is favorable. We recommend maintaining fiber ratios above **30g daily** to support baseline insulin sensitivity.</p>
                        `;
                    } else if (fname.includes('cholesterol') || fname.includes('lipid') || fname.includes('heart')) {
                        diagnosis = `
                            <h5>Lipid Panel Extract Findings</h5>
                            <p>Total cholesterol index holds at **195 mg/dL** (Optimal boundary). LDL cholesterol sits at **110 mg/dL**, while protective HDL holds high at **58 mg/dL**.</p>
                            <h5>Action Directives</h5>
                            <p>Maintain polyunsaturated fat ratios in meals. Continue dynamic cardio workouts twice weekly to keep cardiorespiratory compliance optimal.</p>
                        `;
                    } else {
                        // Generic feedback
                        diagnosis = `
                            <h5>Metabolic Markers Scan Details</h5>
                            <p>Biological indices indicate steady-state recovery values. Serum thyroid-stimulating hormone (TSH) holds normal at **2.1 mIU/L**.</p>
                            <h5>Lifestyle Prevention Recommendation</h5>
                            <p>No systemic alarms logged. AI recommends keeping regular circadian sleep timings and drinking 3L water daily to assist renal excretion.</p>
                        `;
                    }

                    feedback.innerHTML = diagnosis.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
                }, 3500);
            }
        };
    }

    // Render insights and recent timeline events
    function renderInsightsAndTimeline(email, tracker) {
        const insightsList = document.getElementById('dash-insights-list');
        const timelineList = document.getElementById('dash-timeline-list');

        // Check timeline keys
        const timeline = JSON.parse(localStorage.getItem(`lg_health_timeline_${email}`) || '[]');

        if (timelineList) {
            if (timeline.length === 0) {
                timelineList.innerHTML = `<p style="font-size:0.75rem;color:#94A3B8;text-align:center;">No timeline logs synced yet.</p>`;
            } else {
                timelineList.innerHTML = timeline.map(item => `
                    <div class="t-node">
                        <span class="t-date">${item.dateStr} | ${item.date}</span>
                        <div class="t-desc">${item.desc}</div>
                    </div>
                `).join('');
            }
        }

        // Compute AI Insights dynamically
        if (insightsList) {
            const insights = [];

            // 1. Water insight
            if (tracker.water < 2.2) {
                insights.push({
                    type: 'warning',
                    icon: 'fa-droplet',
                    text: `Daily hydration (${tracker.water} Liters) is below the optimal metabolic target of 3.0L. Elevate intake to improve energy flushing.`
                });
            } else {
                insights.push({
                    type: 'success',
                    icon: 'fa-circle-check',
                    text: `Excellent hydration! Logging ${tracker.water}L water daily keeps cellular detox cycles and joint lubrication functioning smoothly.`
                });
            }

            // 2. Sleep insight
            if (tracker.sleep < 7.0) {
                insights.push({
                    type: 'warning',
                    icon: 'fa-moon',
                    text: `Sleep logs (${tracker.sleep} hrs) are under the target 8-hour repair cycle. Circadian instability will increase fatigue loads.`
                });
            } else {
                insights.push({
                    type: 'success',
                    icon: 'fa-circle-check',
                    text: `Sleep consistency is healthy. Averaging ${tracker.sleep} hours preserves deep REM cycle restoration.`
                });
            }

            // 3. Stress insight
            if (tracker.stress > 6.0) {
                insights.push({
                    type: 'warning',
                    icon: 'fa-brain',
                    text: `Stress parameters (${tracker.stress}/10) indicate high cortisol load. Integrate a 5-minute deep breathing slot today.`
                });
            } else {
                insights.push({
                    type: 'success',
                    icon: 'fa-brain',
                    text: `Systemic stress indexes are moderate. Parasympathetic recovery is keeping vascular inflammation indexes low.`
                });
            }

            insightsList.innerHTML = insights.map(ins => `
                <div class="insight-node ${ins.type}">
                    <i class="fa-solid ${ins.icon}"></i>
                    <p>${ins.text}</p>
                </div>
            `).join('');
        }
    }

    // Chart.js rendering manager
    function renderTrendChart(email, tabName) {
        const canvas = document.getElementById('dashboardWeeklyTrendChart');
        if (!canvas) return;

        // Retrieve historical database logs
        let history = JSON.parse(localStorage.getItem(`lg_chatbot_health_history_${email}`) || '[]');

        // Generate fallback history if empty to maintain user visual experience
        if (history.length === 0) {
            const today = new Date();
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);
                
                const stress = 7 - Math.floor(i * 0.7);
                const sleep = 6 + (i * 0.3);
                const water = 1.5 + (i * 0.2);
                const exercise = i % 2 === 0 ? 30 : 15;
                const steps = 4000 + (i * 600);

                history.push({
                    date: date.toISOString().split('T')[0],
                    sleep: sleep.toFixed(1),
                    water: water.toFixed(1),
                    exercise,
                    steps,
                    stress,
                    mood: stress > 5 ? 'Stressed' : 'Good'
                });
            }
        }

        // Reverse to render sequentially: Mon -> Sun
        const chartData = [...history].slice(0, 7).reverse();

        // Extract dates labels
        const labels = chartData.map(item => {
            const d = new Date(item.date);
            return d.toLocaleDateString('en-US', { weekday: 'short' });
        });

        let data = [];
        let label = '';
        let borderColor = '#2563EB';
        let bgColor = 'rgba(37, 99, 235, 0.05)';

        if (tabName === 'sleep') {
            data = chartData.map(item => parseFloat(item.sleep || 7));
            label = 'Sleep (Hours)';
            borderColor = '#8B5CF6';
            bgColor = 'rgba(139, 92, 246, 0.05)';
        } else if (tabName === 'activity') {
            data = chartData.map(item => parseInt(item.exercise || 20));
            label = 'Active Minutes';
            borderColor = '#10B981';
            bgColor = 'rgba(16, 185, 129, 0.05)';
        } else if (tabName === 'hydration') {
            data = chartData.map(item => parseFloat(item.water || 1.5));
            label = 'Water Intake (L)';
            borderColor = '#3B82F6';
            bgColor = 'rgba(59, 130, 246, 0.05)';
        } else if (tabName === 'stress') {
            data = chartData.map(item => parseInt(item.stress || 5));
            label = 'Stress Level';
            borderColor = '#EF4444';
            bgColor = 'rgba(239, 68, 68, 0.05)';
        } else {
            // Health Index Score trend
            data = chartData.map(item => {
                // compute custom historical health index
                let score = 90;
                score -= (item.stress - 3) * 2;
                if (item.sleep < 7) score -= 10;
                if (item.water < 2) score -= 5;
                if (item.steps < 6000) score -= 8;
                return Math.max(10, Math.min(100, score));
            });
            label = 'Health Index Trends';
            borderColor = '#2563EB';
            bgColor = 'rgba(37, 99, 235, 0.05)';
        }

        if (dashboardState.currentChart) {
            dashboardState.currentChart.destroy();
        }

        const ctx = canvas.getContext('2d');
        dashboardState.currentChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: label,
                    data: data,
                    borderColor: borderColor,
                    backgroundColor: bgColor,
                    borderWidth: 2.5,
                    pointRadius: 4.5,
                    pointBackgroundColor: borderColor,
                    tension: 0.35,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { grid: { display: false } },
                    y: { grid: { borderDash: [5, 5] }, beginAtZero: tabName !== 'health' }
                }
            }
        });
    }

    // Upgrade the landing page Experience section with real user profile data
    function updateExperienceSection() {
        const previewSection = document.getElementById('dashboard-preview');
        if (!previewSection) return;

        const email = dashboardState.currentUser ? dashboardState.currentUser.email : 'guest';
        const name = dashboardState.currentUser ? dashboardState.currentUser.name : 'Guest Explorer';

        // Load metrics
        const profile = JSON.parse(localStorage.getItem(`lg_profile_${email}`) || '{}');
        const tracker = JSON.parse(localStorage.getItem('lg_wellness_progress') || '{"sleep":7,"water":1.5,"exercise":20,"steps":4000,"mood":"Good","stress":5}');
        const lastPred = JSON.parse(localStorage.getItem(`lg_last_prediction_${email}`) || '{"score":"82","risk":"Low"}');
        const lastRisk = JSON.parse(localStorage.getItem(`lg_last_risk_${email}`) || '{"maxRisk":"Low"}');
        const profilePhoto = localStorage.getItem(`lg_profile_photo_${email}`) || 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&q=80&w=200';

        let bmi = '22.5';
        if (profile.weight && profile.height) {
            const heightM = profile.height / 100;
            bmi = (profile.weight / (heightM * heightM)).toFixed(1);
        }

        let score = 82;
        if (lastPred && lastPred.score) {
            score = parseInt(lastPred.score);
        }

        // Locate mock dashboard container
        const mockDashboard = previewSection.querySelector('.mock-dashboard');
        if (mockDashboard) {
            mockDashboard.className = 'mock-dashboard glass-card real-dashboard fade-in delay-1';
            
            // Rewrite experience user detail
            const mockUser = mockDashboard.querySelector('.mock-user');
            if (mockUser) {
                mockUser.innerHTML = `
                    <img src="${profilePhoto}" alt="Active Avatar" style="width:44px;height:44px;border-radius:50%;object-fit:cover;">
                    <div class="mock-user-details">
                        <h5>${name}</h5>
                        <span>${dashboardState.currentUser ? 'Verified Health Profile' : 'Default Demo Account'}</span>
                    </div>
                `;
            }

            // Rewrite Action Buttons
            const mockActions = mockDashboard.querySelector('.mock-actions');
            if (mockActions) {
                mockActions.innerHTML = `
                    <button class="btn btn-outline-sm" onclick="app.navigate('dashboard')">Open Command Center</button>
                `;
            }

            // Rewrite Grid to reflect real user variables
            const grid = mockDashboard.querySelector('.mock-dash-grid');
            if (grid) {
                grid.innerHTML = `
                    <!-- Metrics Card -->
                    <div class="mock-card mc-score">
                        <h4>Health Score</h4>
                        <div class="mc-score-val text-green">${score}<span class="text-muted">/100</span></div>
                        <div class="progress-bar-thin"><div class="fill bg-green" style="width: ${score}%"></div></div>
                    </div>
                    <div class="mock-card mc-risk">
                        <h4>Risk Level</h4>
                        <div class="mc-score-val ${lastRisk.maxRisk === 'High' ? 'text-red' : (lastRisk.maxRisk === 'Medium' ? 'text-yellow' : 'text-blue')}">${lastRisk.maxRisk}</div>
                        <div class="progress-bar-thin"><div class="fill ${lastRisk.maxRisk === 'High' ? 'bg-red' : (lastRisk.maxRisk === 'Medium' ? 'bg-yellow' : 'bg-blue')}" style="width: ${lastRisk.maxRisk === 'High' ? '70%' : (lastRisk.maxRisk === 'Medium' ? '45%' : '15%')}"></div></div>
                    </div>
                    <div class="mock-card mc-bmi">
                        <h4>BMI Index</h4>
                        <div class="mc-score-val text-purple">${bmi}</div>
                        <span>Healthy Range</span>
                    </div>

                    <!-- Charts Area -->
                    <div class="mock-card mc-chart-1">
                        <h4>Weekly Health Trend</h4>
                        <div style="height:140px;position:relative;"><canvas id="mockExperienceBarChart"></canvas></div>
                    </div>
                    <div class="mock-card mc-chart-2">
                        <h4>Daily Status Summary</h4>
                        <div style="font-size:0.82rem;color:#475569;display:flex;flex-direction:column;gap:5px;padding-top:4px;">
                            <div style="display:flex;justify-content:space-between;"><span>Sleep Target:</span><strong>${tracker.sleep || 7}h / 8h</strong></div>
                            <div style="display:flex;justify-content:space-between;"><span>Hydration Target:</span><strong>${tracker.water || 1.5}L / 3.0L</strong></div>
                            <div style="display:flex;justify-content:space-between;"><span>Daily Steps:</span><strong>${tracker.steps || 4000} / 8000</strong></div>
                            <div style="display:flex;justify-content:space-between;"><span>Stress Load:</span><strong>${tracker.stress || 5}/10</strong></div>
                        </div>
                    </div>
                `;

                // Render Experience line/bar chart
                renderExperienceChart(email);
            }
        }
    }

    // Render Experience preview chart
    function renderExperienceChart(email) {
        const canvas = document.getElementById('mockExperienceBarChart');
        if (!canvas) return;

        let history = JSON.parse(localStorage.getItem(`lg_chatbot_health_history_${email}`) || '[]');
        if (history.length === 0) {
            const today = new Date();
            for (let i = 6; i >= 0; i--) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);
                history.push({
                    date: date.toISOString().split('T')[0],
                    sleep: 6 + (i * 0.3),
                    stress: 6 - Math.floor(i * 0.5)
                });
            }
        }

        const chartData = [...history].slice(0, 7).reverse();
        const labels = chartData.map(item => {
            const d = new Date(item.date);
            return d.toLocaleDateString('en-US', { weekday: 'short' });
        });

        const data = chartData.map(item => {
            let score = 90;
            score -= (item.stress - 3) * 2;
            if (item.sleep < 7) score -= 10;
            return Math.max(10, Math.min(100, score));
        });

        if (window.expChart) window.expChart.destroy();

        const ctx = canvas.getContext('2d');
        window.expChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: '#3B82F6',
                    borderRadius: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { font: { size: 9 } } },
                    y: { grid: { display: false }, ticks: { font: { size: 9 } }, max: 100 }
                }
            }
        });
    }

    // Auto load plugin
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDashboardPlugin);
    } else {
        initDashboardPlugin();
    }
})();
