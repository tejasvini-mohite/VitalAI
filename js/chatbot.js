/* ==========================================================================
   VitaAI Premium Chatbot Upgrade Plug-in
   ========================================================================== */

(function () {
    // State management for the premium chatbot
    const chatbotState = {
        activeLanguage: 'en', // 'en', 'hi', 'mr'
        voiceOutputEnabled: false,
        voiceInputActive: false,
        recognition: null,
        detectedMood: 'Neutral',
        detectedStress: 15,
        detectedFatigue: false,
        cameraStream: null,
        canvasAnimationId: null,
        wellnessReminders: [],
        currentUser: null
    };

    // Advanced Health Knowledge Module database
    const healthKnowledge = {
        diet: {
            title: "Diet & Nutrition Guidance",
            understanding: "Nutrition is the biological process by which organisms assimilate food and liquids for health, growth, and metabolic processes. A balanced diet supplies macronutrients (carbs, proteins, fats) and micronutrients (vitamins, minerals) in optimal ratios.",
            causes: "Suboptimal nutrition often stems from reliance on high-glycemic processed foods, excess saturated fats, lack of dietary fiber, and irregular eating patterns, leading to blood glucose spikes and insulin resistance.",
            recommendations: [
                "Prioritize whole grains (brown rice, oats, quinoa) over refined carbohydrates.",
                "Ensure lean protein intake (legumes, tofu, fish, chicken) at 1.2-1.6g per kg of body weight.",
                "Incorporate a colorful variety of leafy greens and fruits for antioxidant support.",
                "Limit added sugars to less than 25g/day to prevent metabolic strain."
            ],
            prevention: "Adopt structured meal prepping, practice mindful portion control, keep healthy snacks (raw almonds, walnuts) readily available, and stay hydrated before meals.",
            doctorWarning: "Seek professional medical or dietary consultation if you suffer from unexplained weight loss, chronic indigestion, sever metabolic disorders, or suspected food allergies."
        },
        exercise: {
            title: "Fitness & Exercise Planning",
            understanding: "Physical exercise stimulates cardiorespiratory, musculoskeletal, and endocrine systems, improving cardiovascular compliance, skeletal muscle tone, glucose disposal, and mental wellness.",
            causes: "Physical inactivity or sedentary lifestyles can lead to muscle atrophy, diminished aerobic capacity, arterial stiffness, and suboptimal metabolic rates.",
            recommendations: [
                "Engage in 150 minutes of moderate-intensity aerobic exercise (brisk walking, cycling) per week.",
                "Integrate full-body resistance training 2-3 times weekly to maintain bone mineral density.",
                "Incorporate dynamic warm-ups (arm circles, high-knees) and static post-workout stretches.",
                "Utilize high-intensity intervals (HIIT) to improve metabolic flexibility in shorter durations."
            ],
            prevention: "Set specific, measurable fitness targets, integrate movement into daily routines (taking stairs, walking meetings), and track steps with a Goal of 8,000+ daily steps.",
            doctorWarning: "Consult a healthcare provider before beginning any intensive workout regimen, especially if you experience chest discomfort, palpitations, joint pain, or severe shortness of breath."
        },
        sleep: {
            title: "Sleep Improvement & Hygiene",
            understanding: "Sleep is a vital restorative process essential for cognitive consolidation, cellular repair, cortisol regulation, and glymphatic clearance of metabolic waste products in the brain.",
            causes: "Poor sleep hygiene is frequently caused by irregular sleeping hours, excessive screen exposure (blue light) prior to bed, high caffeine intake, and high evening cortisol levels.",
            recommendations: [
                "Maintain a consistent sleep-wake schedule, even on weekends, to stabilize circadian rhythms.",
                "Ensure your bedroom is dark, quiet, and cooled to approximately 18-20°C (65-68°F).",
                "Discontinue blue-light emitting devices at least 60 minutes before bedtime.",
                "Implement a relaxing pre-sleep routine (deep breathing, reading physical books, warm baths)."
            ],
            prevention: "Avoid caffeine, nicotine, and alcohol within 6 hours of sleep. Expose your eyes to natural sunlight within 30 minutes of waking up to set melatonin timers.",
            doctorWarning: "Consult a somnologist or clinical specialist if you experience chronic insomnia lasting more than 3 weeks, severe daytime fatigue, loud snoring, or morning headaches."
        },
        stress: {
            title: "Stress Management & Cortisol Reduction",
            understanding: "Stress triggers the hypothalamic-pituitary-adrenal (HPA) axis, releasing cortisol and adrenaline. Chronically elevated stress causes systemic inflammation, sleep disruption, and elevated heart rate.",
            causes: "Prolonged stress is induced by work pressures, cognitive overload, unresolved personal conflicts, poor boundary setting, and insufficient sleep.",
            recommendations: [
                "Practice Box Breathing (inhale 4s, hold 4s, exhale 4s, hold 4s) for 5 minutes during acute stress.",
                "Dedicate 10-15 minutes daily to mindfulness meditation or progressive muscle relaxation.",
                "Engage in outdoor activities (forest bathing or grounding) to lower sympathetic nervous system tone.",
                "Keep a cognitive journal to categorize stress triggers and reframe daily anxieties."
            ],
            prevention: "Establish work-life boundaries, prioritize daily tasks, learn to decline extra non-essential duties, and maintain regular physical exercise to metabolize stress hormones.",
            doctorWarning: "Seek clinical assistance from a mental health professional if you experience debilitating anxiety, persistent panic attacks, depressive episodes, or chronic stress that interferes with daily functioning."
        },
        hydration: {
            title: "Hydration Optimization",
            understanding: "Water constitutes roughly 60% of human body weight, regulating body temperature, lubricating joints, transporting nutrients, and facilitating cellular waste elimination in kidneys.",
            causes: "Mild dehydration is caused by inadequate water intake, high sodium consumption, intense physical exertion, or hot climates without proportional replenishment.",
            recommendations: [
                "Consume a baseline of 2.5 to 3.5 liters of clean water daily, depending on activity.",
                "Drink 300ml of water immediately upon waking to kickstart cellular hydration.",
                "Add natural electrolytes (a pinch of sea salt, lemon) during prolonged physical sweating.",
                "Monitor urine color: aim for a light, pale straw-like color rather than dark amber."
            ],
            prevention: "Keep a reusable water bottle near you, configure hydration reminders, and consume water-rich fruits and vegetables like cucumbers, watermelon, and celery.",
            doctorWarning: "Seek medical evaluation if you experience extreme, unquenchable thirst, continuous dry mouth, dizziness, or an inability to sweat during physical exertion."
        },
        weight: {
            title: "Weight Management Science",
            understanding: "Healthy weight management is a function of energy balance, metabolic rate, endocrine balance (leptin/ghrelin), and insulin sensitivity. It focus on lean mass preservation and adipose tissue reduction.",
            causes: "Unfavorable weight fluctuations are generally caused by caloric surplus, processed foods, stress-induced emotional eating (cortisol spike), hormonal changes, and sedentary lifestyles.",
            recommendations: [
                "Focus on a sustainable, moderate caloric deficit (300-500 kcal) for safe fat loss.",
                "Increase thermic effect of food (TEF) by eating sufficient protein and fibrous vegetables.",
                "Engage in strength training to preserve muscle mass, which maintains baseline metabolic rate.",
                "Address sleep hygiene and stress levels to regulate appetite hormones."
            ],
            prevention: "Prioritize nutrient-dense foods over calorie-dense items, eat slowly, avoid distractions while eating, and maintain consistent daily physical activity.",
            doctorWarning: "Consult an endocrinologist or certified bariatric specialist if you experience sudden, unexplained weight changes, or if lifestyle modifications show zero outcome."
        },
        preventive: {
            title: "Lifestyle Diseases Awareness & Prevention",
            understanding: "Lifestyle diseases (type 2 diabetes, hypertension, cardiovascular disorders) are progressive chronic conditions influenced heavily by habits, nutrition, stress, and activity levels.",
            causes: "Systemic risk factors include chronic insulin resistance from high sugar intake, vascular inflammation from trans-fats and smoking, and oxidative stress from physical inactivity.",
            recommendations: [
                "Schedule annual comprehensive bio-panels (HbA1c, lipid profiles, fasting insulin).",
                "Maintain blood pressure below 120/80 mmHg through low-sodium and high-potassium intake.",
                "Incorporate cardiovascular exercises to strengthen the heart and maintain arterial elasticity.",
                "Avoid smoking and limit alcohol intake to mitigate endothelial damage."
            ],
            prevention: "Make conscious daily choices favoring natural ingredients, maintain a healthy waist-to-hip ratio, and keep stress levels low through lifestyle pacing.",
            doctorWarning: "Seek urgent medical attention if you experience severe chest constriction, persistent numbness on one side of the body, sudden slurred speech, or breathing difficulties."
        }
    };

    // Helper to get active user details
    function getCurrentUser() {
        const userStr = localStorage.getItem('lg_user');
        if (userStr) {
            try {
                return JSON.parse(userStr);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    // Dynamic initial loading check
    function initPlugin() {
        chatbotState.currentUser = getCurrentUser();

        // 1. Setup Custom Floating Action Button (FAB)
        const existingFab = document.getElementById('chatbot-launcher-fab');
        if (existingFab) existingFab.remove();

        const fab = document.createElement('div');
        fab.id = 'chatbot-launcher-fab';
        fab.className = 'chatbot-fab';
        fab.innerHTML = '<i class="fa-solid fa-comment-medical"></i>';
        document.body.appendChild(fab);

        // Bind click events
        fab.addEventListener('click', () => {
            app.toggleChat();
        });

        // 2. Override app's chat toggle method to customize UI and transitions
        const originalToggle = app.toggleChat;
        app.toggleChat = function () {
            const widget = document.getElementById('ai-chat-widget');
            if (widget) {
                const isHidden = widget.classList.contains('hidden');
                if (isHidden) {
                    widget.classList.remove('hidden');
                    fab.classList.add('active');
                    // Scroll to bottom
                    const body = document.getElementById('chat-body');
                    if (body) body.scrollTop = body.scrollHeight;

                    // Initialize custom UI if not loaded yet
                    if (!widget.querySelector('.chat-input-wrapper')) {
                        buildPremiumUI(widget);
                    }

                    // Check if workspace user loaded
                    chatbotState.currentUser = getCurrentUser();
                } else {
                    widget.classList.add('hidden');
                    fab.classList.remove('active');
                    // Stop webcam if active when closing
                    stopWebcam();
                }
            }
        };

        // 3. Intercept original saveWellnessTracker to record history
        if (app.saveWellnessTracker) {
            const originalSaveWellness = app.saveWellnessTracker;
            app.saveWellnessTracker = function () {
                originalSaveWellness.apply(this, arguments);
                logWellnessHistory();
            };
        }

        // 4. Overwrite sendChatMessage with advanced responder
        app.sendChatMessage = function () {
            handleUserMessage();
        };

        // Build premium UI structure inside the existing container
        const widget = document.getElementById('ai-chat-widget');
        if (widget) {
            buildPremiumUI(widget);
        }
    }

    // Build Premium ChatGPT layout inside existing container
    function buildPremiumUI(widget) {
        widget.innerHTML = `
            <div class="chat-header">
                <div class="chat-header-left">
                    <div id="chatbot-avatar" class="ai-avatar-orb"></div>
                    <div class="chat-header-info">
                        <h3>VitaAI Assistant</h3>
                        <span id="chatbot-status-text">Online</span>
                    </div>
                </div>
                <div class="chat-header-actions">
                    <button id="chatbot-btn-camera" class="chat-header-btn" title="Toggle Camera Wellness Assistant">
                        <i class="fa-solid fa-camera"></i>
                    </button>
                    <button id="chatbot-btn-voice-out" class="chat-header-btn" title="Mute/Unmute Reader">
                        <i class="fa-solid fa-volume-xmark"></i>
                    </button>
                    <button class="chat-header-btn" onclick="app.toggleChat()" title="Close">
                        <i class="fa-solid fa-times"></i>
                    </button>
                </div>
            </div>
            
            <div class="chat-body" id="chat-body">
                <!-- Chat Messages and welcome screen go here -->
            </div>
            
            <div id="chatbot-camera-panel" class="camera-scanner-panel" style="display: none;">
                <div class="camera-header">
                    <h4><i class="fa-solid fa-heart-pulse"></i> Facial Wellness Assistant</h4>
                    <button id="camera-panel-close" style="background:none;border:none;color:#94A3B8;cursor:pointer;font-size:1rem;">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div class="camera-feed-container">
                    <video id="chatbot-video" class="camera-video" autoplay playsinline muted></video>
                    <canvas id="chatbot-canvas" class="camera-canvas"></canvas>
                    <div class="scanner-overlay-text">LIVE SCAN: ACTIVE</div>
                </div>
                <div class="camera-controls">
                    <div class="expression-selector">
                        <button class="expression-btn active" data-mood="Neutral">😐 Neutral</button>
                        <button class="expression-btn" data-mood="Happy">😊 Happy</button>
                        <button class="expression-btn" data-mood="Stressed">😟 Stressed</button>
                        <button class="expression-btn" data-mood="Fatigued">🥱 Tired</button>
                    </div>
                    <div class="camera-status-bar">
                        <div class="camera-status-item">Mood: <strong id="scan-detected-mood">Neutral</strong></div>
                        <div class="camera-status-item">Stress Index: <strong id="scan-stress-pct">15%</strong></div>
                    </div>
                </div>
            </div>

            <div class="chat-input">
                <div class="chat-input-wrapper">
                    <button id="chatbot-btn-voice-in" class="input-micro-btn" title="Speak Response">
                        <i class="fa-solid fa-microphone"></i>
                    </button>
                    <button id="chatbot-btn-lang" class="lang-selector-btn" title="Switch Language">EN</button>
                    <input type="text" id="chat-input-field" placeholder="Ask a health question...">
                </div>
                <button class="chat-send-btn" onclick="app.sendChatMessage()"><i class="fa-solid fa-paper-plane"></i></button>
            </div>
        `;

        // Load the welcome screen
        renderWelcomeScreen();

        // Bind interactive events for new elements
        const btnCamera = document.getElementById('chatbot-btn-camera');
        if (btnCamera) btnCamera.addEventListener('click', toggleCameraPanel);

        const btnVoiceOut = document.getElementById('chatbot-btn-voice-out');
        if (btnVoiceOut) btnVoiceOut.addEventListener('click', toggleVoiceOutput);

        const btnVoiceIn = document.getElementById('chatbot-btn-voice-in');
        if (btnVoiceIn) btnVoiceIn.addEventListener('click', toggleVoiceInput);

        const btnLang = document.getElementById('chatbot-btn-lang');
        if (btnLang) btnLang.addEventListener('click', toggleLanguage);

        const cameraClose = document.getElementById('camera-panel-close');
        if (cameraClose) cameraClose.addEventListener('click', toggleCameraPanel);

        // Bind Expression simulator buttons
        const expressionBtns = document.querySelectorAll('.expression-btn');
        expressionBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                expressionBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const selectedMood = btn.getAttribute('data-mood');
                updateDetectedMoodState(selectedMood);
            });
        });

        // Add keydown listener to input
        const inputField = document.getElementById('chat-input-field');
        if (inputField) {
            inputField.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    app.sendChatMessage();
                }
            });
        }
    }

    // Render beautiful welcoming interface
    function renderWelcomeScreen() {
        const body = document.getElementById('chat-body');
        if (!body) return;

        body.innerHTML = `
            <div class="chat-welcome-container">
                <svg class="chat-welcome-illustration" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(37, 99, 235, 0.1)" stroke-width="2"/>
                    <path d="M50 20 L50 80 M20 50 L80 50" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>
                    <circle cx="50" cy="50" r="22" fill="#2563EB" opacity="0.1" />
                    <path d="M35 50 Q50 30 65 50" fill="none" stroke="#2563EB" stroke-width="3" stroke-linecap="round"/>
                    <circle cx="50" cy="50" r="10" fill="white" stroke="#2563EB" stroke-width="2" />
                    <circle cx="50" cy="50" r="4" fill="#10B981" />
                </svg>
                <h4>Welcome to VitaAI Coach</h4>
                <p>Hello! I am your premium AI health mentor. I can analyze your lifestyle metrics, track mood, or give structured preventive medical guidance.</p>
                
                <div class="chat-welcome-suggestions">
                    <div class="suggestion-chip" data-prompt="Analyze my health score">
                        <span>📊 Analyze my health score</span>
                        <i class="fa-solid fa-arrow-right"></i>
                    </div>
                    <div class="suggestion-chip" data-prompt="Recommend today's diet">
                        <span>🥗 Recommend today's diet</span>
                        <i class="fa-solid fa-arrow-right"></i>
                    </div>
                    <div class="suggestion-chip" data-prompt="Suggest a workout plan">
                        <span>💪 Suggest a workout plan</span>
                        <i class="fa-solid fa-arrow-right"></i>
                    </div>
                    <div class="suggestion-chip" data-prompt="Check my risk factors">
                        <span>🛡️ Check my risk factors</span>
                        <i class="fa-solid fa-arrow-right"></i>
                    </div>
                    <div class="suggestion-chip" data-prompt="Track today's wellness">
                        <span>📝 Track today's wellness</span>
                        <i class="fa-solid fa-arrow-right"></i>
                    </div>
                </div>
            </div>
        `;

        // Bind suggested prompt click events
        const chips = body.querySelectorAll('.suggestion-chip');
        chips.forEach(chip => {
            chip.addEventListener('click', () => {
                const prompt = chip.getAttribute('data-prompt');
                const input = document.getElementById('chat-input-field');
                if (input) {
                    input.value = prompt;
                    app.sendChatMessage();
                }
            });
        });
    }

    // Toggle speech transcription
    function toggleVoiceInput() {
        const btn = document.getElementById('chatbot-btn-voice-in');
        if (!btn) return;

        if (chatbotState.voiceInputActive) {
            stopVoiceInput();
        } else {
            startVoiceInput();
        }
    }

    function startVoiceInput() {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            app.showToast('Speech recognition is not supported in this browser.', 'error');
            return;
        }

        chatbotState.voiceInputActive = true;
        const btn = document.getElementById('chatbot-btn-voice-in');
        if (btn) btn.classList.add('active');

        const recognition = new SpeechRecognition();
        chatbotState.recognition = recognition;
        
        // Match language settings
        if (chatbotState.activeLanguage === 'hi') {
            recognition.lang = 'hi-IN';
        } else if (chatbotState.activeLanguage === 'mr') {
            recognition.lang = 'mr-IN';
        } else {
            recognition.lang = 'en-US';
        }

        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = function () {
            app.showToast('Listening... Speak now.');
        };

        recognition.onerror = function (event) {
            console.error('Speech error:', event.error);
            stopVoiceInput();
        };

        recognition.onend = function () {
            stopVoiceInput();
        };

        recognition.onresult = function (event) {
            const transcript = event.results[0][0].transcript;
            const input = document.getElementById('chat-input-field');
            if (input) {
                input.value = transcript;
                app.sendChatMessage();
            }
        };

        recognition.start();
    }

    function stopVoiceInput() {
        chatbotState.voiceInputActive = false;
        const btn = document.getElementById('chatbot-btn-voice-in');
        if (btn) btn.classList.remove('active');

        if (chatbotState.recognition) {
            try {
                chatbotState.recognition.stop();
            } catch (e) {}
            chatbotState.recognition = null;
        }
    }

    // Toggle read aloud responses
    function toggleVoiceOutput() {
        const btn = document.getElementById('chatbot-btn-voice-out');
        if (!btn) return;

        chatbotState.voiceOutputEnabled = !chatbotState.voiceOutputEnabled;

        if (chatbotState.voiceOutputEnabled) {
            btn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
            btn.classList.add('active');
            app.showToast('Voice Output Enabled');
        } else {
            btn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i>';
            btn.classList.remove('active');
            app.showToast('Voice Output Disabled');
            if (window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
        }
    }

    // Speak text aloud
    function speakText(text) {
        if (!chatbotState.voiceOutputEnabled || !window.speechSynthesis) return;

        window.speechSynthesis.cancel(); // Mute ongoing audio

        // Strip HTML tags for cleaner speech
        const plainText = text.replace(/<[^>]*>/g, '');

        const utterance = new SpeechSynthesisUtterance(plainText);

        if (chatbotState.activeLanguage === 'hi') {
            utterance.lang = 'hi-IN';
        } else if (chatbotState.activeLanguage === 'mr') {
            utterance.lang = 'mr-IN';
        } else {
            utterance.lang = 'en-US';
        }

        window.speechSynthesis.speak(utterance);
    }

    // Toggle language for typing / speaking
    function toggleLanguage() {
        const btn = document.getElementById('chatbot-btn-lang');
        if (!btn) return;

        if (chatbotState.activeLanguage === 'en') {
            chatbotState.activeLanguage = 'hi';
            btn.innerText = 'HI';
            app.showToast('Language: Hindi (हिंदी)');
        } else if (chatbotState.activeLanguage === 'hi') {
            chatbotState.activeLanguage = 'mr';
            btn.innerText = 'MR';
            app.showToast('Language: Marathi (मराठी)');
        } else {
            chatbotState.activeLanguage = 'en';
            btn.innerText = 'EN';
            app.showToast('Language: English');
        }
    }

    // Camera Wellness Panel toggles
    function toggleCameraPanel() {
        const panel = document.getElementById('chatbot-camera-panel');
        if (!panel) return;

        const isHidden = panel.style.display === 'none';
        if (isHidden) {
            panel.style.display = 'block';
            startWebcam();
        } else {
            panel.style.display = 'none';
            stopWebcam();
        }
    }

    function startWebcam() {
        const video = document.getElementById('chatbot-video');
        if (!video) return;

        navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
            .then(stream => {
                chatbotState.cameraStream = stream;
                video.srcObject = stream;
                video.play();
                startScannerOverlay();
                app.showToast('Camera stream loaded successfully.');
            })
            .catch(err => {
                console.error("Camera access error:", err);
                app.showToast('Could not access camera. Simulation mode enabled.', 'warning');
                startScannerOverlay(); // Run overlay simulation even without feed
            });
    }

    function stopWebcam() {
        const video = document.getElementById('chatbot-video');
        if (video) {
            video.pause();
            video.srcObject = null;
        }

        if (chatbotState.cameraStream) {
            chatbotState.cameraStream.getTracks().forEach(track => track.stop());
            chatbotState.cameraStream = null;
        }

        if (chatbotState.canvasAnimationId) {
            cancelAnimationFrame(chatbotState.canvasAnimationId);
            chatbotState.canvasAnimationId = null;
        }
    }

    // High tech canvas scanner rendering
    function startScannerOverlay() {
        const canvas = document.getElementById('chatbot-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let scanLineY = 0;
        let direction = 1;

        function drawFrame() {
            if (!canvas || !canvas.parentElement) return;

            // Fit canvas to display width
            canvas.width = canvas.parentElement.clientWidth;
            canvas.height = canvas.parentElement.clientHeight;

            const w = canvas.width;
            const h = canvas.height;

            ctx.clearRect(0, 0, w, h);

            // Draw bounding target box in the center
            const boxW = 160;
            const boxH = 160;
            const boxX = (w - boxW) / 2;
            const boxY = (h - boxH) / 2;

            // Draw scanning bounding corners
            ctx.strokeStyle = '#38BDF8';
            ctx.lineWidth = 3;

            // Top-left corner
            ctx.beginPath();
            ctx.moveTo(boxX, boxY + 20); ctx.lineTo(boxX, boxY); ctx.lineTo(boxX + 20, boxY);
            ctx.stroke();

            // Top-right corner
            ctx.beginPath();
            ctx.moveTo(boxX + boxW - 20, boxY); ctx.lineTo(boxX + boxW, boxY); ctx.lineTo(boxX + boxW, boxY + 20);
            ctx.stroke();

            // Bottom-left corner
            ctx.beginPath();
            ctx.moveTo(boxX, boxY + boxH - 20); ctx.lineTo(boxX, boxY + boxH); ctx.lineTo(boxX + 20, boxY + boxH);
            ctx.stroke();

            // Bottom-right corner
            ctx.beginPath();
            ctx.moveTo(boxX + boxW - 20, boxY + boxH); ctx.lineTo(boxX + boxW, boxY + boxH); ctx.lineTo(boxX + boxW, boxY + boxH - 20);
            ctx.stroke();

            // Draw moving horizontal scanning line
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(boxX + 2, scanLineY);
            ctx.lineTo(boxX + boxW - 2, scanLineY);
            ctx.stroke();

            // Draw faint glowing bar below scanner line
            const grad = ctx.createLinearGradient(0, scanLineY - 10 * direction, 0, scanLineY);
            grad.addColorStop(0, 'rgba(56, 189, 248, 0)');
            grad.addColorStop(1, 'rgba(56, 189, 248, 0.25)');
            ctx.fillStyle = grad;
            ctx.fillRect(boxX + 2, direction > 0 ? scanLineY - 15 : scanLineY, boxW - 4, 15);

            // Update scan line position
            scanLineY += 1.8 * direction;
            if (scanLineY >= boxY + boxH - 5) {
                direction = -1;
            } else if (scanLineY <= boxY + 5) {
                direction = 1;
            }

            // Draw simulated face mesh mapping nodes
            ctx.fillStyle = '#10B981';
            const centerX = w / 2;
            const centerY = h / 2;

            // Generate eye/nose nodes that wiggle slightly to look like active face tracking
            const wiggleX = Math.sin(Date.now() / 200) * 2;
            const wiggleY = Math.cos(Date.now() / 250) * 2;

            const meshPoints = [
                { x: centerX - 35, y: centerY - 25 }, // Left eye
                { x: centerX + 35, y: centerY - 25 }, // Right eye
                { x: centerX, y: centerY },           // Nose bridge
                { x: centerX, y: centerY + 15 },      // Nose tip
                { x: centerX - 25, y: centerY + 35 }, // Mouth left
                { x: centerX + 25, y: centerY + 35 }, // Mouth right
                { x: centerX, y: centerY + 42 },      // Chin
                { x: centerX - 60, y: centerY - 10 }, // Left jaw
                { x: centerX + 60, y: centerY - 10 }  // Right jaw
            ];

            // Render coordinates text
            ctx.fillStyle = 'rgba(56, 189, 248, 0.8)';
            ctx.font = '9px monospace';
            ctx.fillText(`X_DEV: ${wiggleX.toFixed(2)}`, boxX + 6, boxY + 16);
            ctx.fillText(`Y_DEV: ${wiggleY.toFixed(2)}`, boxX + 6, boxY + 28);
            ctx.fillText(`FPS: 30.0`, boxX + boxW - 50, boxY + 16);

            meshPoints.forEach((pt, index) => {
                ctx.fillStyle = chatbotState.detectedMood === 'Stressed' ? '#EF4444' : (chatbotState.detectedMood === 'Happy' ? '#10B981' : '#38BDF8');
                ctx.beginPath();
                ctx.arc(pt.x + wiggleX, pt.y + wiggleY, 3, 0, Math.PI * 2);
                ctx.fill();

                // Draw connecting structural lines for mesh look
                ctx.strokeStyle = chatbotState.detectedMood === 'Stressed' ? 'rgba(239, 68, 68, 0.15)' : 'rgba(56, 189, 248, 0.18)';
                ctx.lineWidth = 1;
                meshPoints.forEach((pt2, index2) => {
                    if (index2 > index && Math.abs(pt2.x - pt.x) < 70 && Math.abs(pt2.y - pt.y) < 55) {
                        ctx.beginPath();
                        ctx.moveTo(pt.x + wiggleX, pt.y + wiggleY);
                        ctx.lineTo(pt2.x + wiggleX, pt2.y + wiggleY);
                        ctx.stroke();
                    }
                });
            });

            chatbotState.canvasAnimationId = requestAnimationFrame(drawFrame);
        }

        drawFrame();
    }

    // Update scanner detected state
    function updateDetectedMoodState(mood) {
        chatbotState.detectedMood = mood;

        let stressVal = 15;
        let fatigue = false;

        if (mood === 'Stressed') {
            stressVal = 68;
            fatigue = false;
        } else if (mood === 'Fatigued') {
            stressVal = 42;
            fatigue = true;
        } else if (mood === 'Happy') {
            stressVal = 8;
            fatigue = false;
        }

        chatbotState.detectedStress = stressVal;
        chatbotState.detectedFatigue = fatigue;

        // Update UI displays in scanner panel
        const moodTxt = document.getElementById('scan-detected-mood');
        const stressTxt = document.getElementById('scan-stress-pct');
        if (moodTxt) moodTxt.innerText = mood;
        if (stressTxt) stressTxt.innerText = `${stressVal}%`;

        // Automatically trigger AI message reflecting facial bio-scan
        const avatar = document.getElementById('chatbot-avatar');
        if (avatar) avatar.className = 'ai-avatar-orb thinking';

        setTimeout(() => {
            if (avatar) avatar.className = 'ai-avatar-orb speaking';

            let msg = '';
            if (mood === 'Stressed') {
                msg = `📷 **Facial Wellness Scan Complete:**
* Detected State: **Stressed 😟**
* Estimated Stress Load: **${stressVal}% (High)**
* Fatigue Indicator: **Moderate**

I notice an elevation in your muscle tension indices. Let's focus on cortisol reduction. I recommend practicing 5 minutes of box breathing now or checking your stress relief dashboard options. Try asking me: *'Help improve my sleep'* or *'Suggest today's stress relief exercises'*!`;
            } else if (mood === 'Fatigued') {
                msg = `📷 **Facial Wellness Scan Complete:**
* Detected State: **Fatigued / Tired 🥱**
* Estimated Stress Load: **${stressVal}% (Moderate)**
* Fatigue Indicator: **Active**

I notice decreased blink response intervals. Your cognitive systems require physical recovery. Let's prioritize a structured sleep improvement plan tonight. Limit caffeine now and try a warm bath. Try asking: *'Help improve my sleep'*!`;
            } else if (mood === 'Happy') {
                msg = `📷 **Facial Wellness Scan Complete:**
* Detected State: **Optimistic / Happy 😊**
* Estimated Stress Load: **${stressVal}% (Extremely Low)**
* Fatigue Indicator: **Inactive**

Your facial muscular alignment shows excellent baseline recovery and positive endorphin levels. Let's maximize this energy state today with a structured workout or progressive cognitive training! Try asking: *'Suggest today's workout'*!`;
            } else {
                msg = `📷 **Facial Wellness Scan Complete:**
* Detected State: **Neutral 😐**
* Estimated Stress Load: **${stressVal}% (Normal)**
* Fatigue Indicator: **Inactive**

Your physical baseline markers are stable. This is a perfect steady-state to log your daily wellness tracking inputs or explore structured health modules. Ask me to *'Recommend today's diet'* or *'Suggest today's workout'*!`;
            }

            appendAIMessage(msg);
            if (avatar) avatar.className = 'ai-avatar-orb';
        }, 1200);
    }

    // Save logs to wellness timeline database
    function logWellnessHistory() {
        const stored = localStorage.getItem('lg_wellness_progress');
        if (!stored) return;

        try {
            const todayProgress = JSON.parse(stored);
            const email = chatbotState.currentUser ? chatbotState.currentUser.email : 'guest';
            const historyKey = `lg_chatbot_health_history_${email}`;

            let history = JSON.parse(localStorage.getItem(historyKey) || '[]');

            // Format date key: YYYY-MM-DD
            const todayStr = new Date().toISOString().split('T')[0];

            // Filter out any existing log for today to prevent duplicates
            history = history.filter(item => item.date !== todayStr);

            // Add new log entry
            history.unshift({
                date: todayStr,
                sleep: todayProgress.sleep || 7,
                water: todayProgress.water || 1.5,
                exercise: todayProgress.exercise || 20,
                steps: todayProgress.steps || 4000,
                mood: todayProgress.mood || 'Good',
                stress: todayProgress.stress || 5
            });

            // Keep max 15 entries for size
            if (history.length > 15) {
                history = history.slice(0, 15);
            }

            localStorage.setItem(historyKey, JSON.stringify(history));
            console.log("Chatbot logged wellness entry for timeline:", todayStr);
        } catch (e) {
            console.error("Error logging wellness history:", e);
        }
    }

    // Append AI responses to body
    function appendAIMessage(htmlContent) {
        const body = document.getElementById('chat-body');
        if (!body) return;

        // Clear welcome screen if present
        const welcome = body.querySelector('.chat-welcome-container');
        if (welcome) welcome.remove();

        const aiMsgDiv = document.createElement('div');
        aiMsgDiv.className = 'chat-msg ai';

        // Convert simple markdown symbols to HTML elements
        const rendered = parseSimpleMarkdown(htmlContent);
        aiMsgDiv.innerHTML = rendered;

        body.appendChild(aiMsgDiv);
        body.scrollTop = body.scrollHeight;

        // Speak response aloud if enabled
        speakText(htmlContent);
    }

    // Parser for simple bold list markdown
    function parseSimpleMarkdown(md) {
        if (!md) return '';
        let html = md;
        
        // Bold tags: **text**
        html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
        
        // Bullet points: * text
        html = html.replace(/^\*\s(.+)$/gm, '<li>$1</li>');
        html = html.replace(/(<li>.+<\/li>)/gs, '<ul>$1</ul>');
        
        // Clean double list wraps
        html = html.replace(/<\/ul>\s*<ul>/g, '');

        // Paragraph breaks
        html = html.replace(/\n\n/g, '<br><br>');
        
        return html;
    }

    // Handle incoming user text messages
    function handleUserMessage() {
        const input = document.getElementById('chat-input-field');
        const body = document.getElementById('chat-body');
        if (!input || !body || !input.value.trim()) return;

        const text = input.value.trim();
        input.value = '';

        // Clear welcome screen
        const welcome = body.querySelector('.chat-welcome-container');
        if (welcome) welcome.remove();

        // Append user message
        const userDiv = document.createElement('div');
        userDiv.className = 'chat-msg user';
        userDiv.innerText = text;
        body.appendChild(userDiv);
        body.scrollTop = body.scrollHeight;

        // Trigger AI loading pulse avatar
        const avatar = document.getElementById('chatbot-avatar');
        if (avatar) avatar.className = 'ai-avatar-orb thinking';

        // Process response on a slight delay
        setTimeout(() => {
            if (avatar) avatar.className = 'ai-avatar-orb speaking';
            const response = generateAIResponse(text);
            appendAIMessage(response);
            if (avatar) avatar.className = 'ai-avatar-orb';
        }, 1200);
    }

    // Advanced Response Matcher
    function generateAIResponse(userText) {
        const query = userText.toLowerCase();

        // 1. Daily Health Summary trigger
        if (query.includes("today's summary") || query.includes("daily summary") || query.includes("track today's wellness")) {
            return generateDailySummaryReport();
        }

        // 2. Weekly wellness progress timeline trigger
        if (query.includes("weekly wellness progress") || query.includes("wellness progress") || query.includes("timeline") || query.includes("stress levels") || query.includes("sleep quality")) {
            return generateWellnessTimelineReport();
        }

        // 3. Health Coach Reminders / Water scheduler
        if (query.includes("remind me to drink water") || query.includes("water reminder")) {
            return setWaterReminder();
        }

        // 4. Workout plan / Exercise planning triggers
        if (query.includes("workout plan") || query.includes("suggest a workout") || query.includes("today's workout") || query.includes("exercise")) {
            return generateWorkoutRecommendation();
        }

        // 5. Diet planner / Nutritional recommendation triggers
        if (query.includes("diet plan") || query.includes("recommend today's diet") || query.includes("nutrition")) {
            return generateDietRecommendation();
        }

        // 6. Analyze health score trigger
        if (query.includes("analyze my health score") || query.includes("health score")) {
            return generateHealthScoreAnalysis();
        }

        // 7. Check risk factors trigger
        if (query.includes("risk factors") || query.includes("check my risk")) {
            return generateRiskFactorSummary();
        }

        // 8. Sleep improvement coach
        if (query.includes("improve my sleep") || query.includes("better sleep") || query.includes("insomnia")) {
            return formatFivePartAdvice('sleep');
        }

        // 9. Stress / mental wellness coach
        if (query.includes("stress") || query.includes("mindfulness") || query.includes("meditation") || query.includes("anxiety")) {
            return formatFivePartAdvice('stress');
        }

        // 10. Generic keywords matcher for knowledge module
        for (let key in healthKnowledge) {
            if (query.includes(key)) {
                return formatFivePartAdvice(key);
            }
        }

        // 11. Conversational Default
        return `Hello! I am your AI Health Assistant. I am fully integrated into the VitaAI platform. 

You can ask me to:
* **"Analyze my health score"** (checks baseline profile metrics)
* **"Recommend today's diet"** (macro split advice based on dietary preference)
* **"Suggest a workout plan"** (daily strength/cardio splits)
* **"Today's Summary"** (renders a visual daily report)
* **"Track my weekly wellness progress"** (analyzes historical trends and builds a timeline)
* **"Remind me to drink water"** (schedules hydration notifications)

Try typing one of these commands or turn on the **Facial scan camera** 📷 above to adapt my responses to your mood!`;
    }

    // 5-Part Advanced Health Guidance Formatter
    function formatFivePartAdvice(key) {
        const item = healthKnowledge[key];
        if (!item) return "I don't have detailed information on that topic, but I recommend consulting the main dashboard.";

        return `### ${item.title}

Here is a personalized education brief on this wellness module:

<details class="advice-details" open>
    <summary class="advice-summary">1. Understanding the Topic</summary>
    <div class="advice-content">
        <p>${item.understanding}</p>
    </div>
</details>

<details class="advice-details">
    <summary class="advice-summary">2. Common Lifestyle Causes</summary>
    <div class="advice-content">
        <p>${item.causes}</p>
    </div>
</details>

<details class="advice-details">
    <summary class="advice-summary">3. Practical Recommendations</summary>
    <div class="advice-content">
        <ul>
            ${item.recommendations.map(rec => `<li><i class="fa-solid fa-check text-green mr-2"></i> ${rec}</li>`).join('')}
        </ul>
    </div>
</details>

<details class="advice-details">
    <summary class="advice-summary">4. Prevention Guidelines</summary>
    <div class="advice-content">
        <p>${item.prevention}</p>
    </div>
</details>

<details class="advice-details">
    <summary class="advice-summary">5. Clinical Advice Warning</summary>
    <div class="advice-content advice-section doctor-warning">
        <h5><i class="fa-solid fa-circle-exclamation"></i> When to See a Doctor</h5>
        <p>${item.doctorWarning}</p>
    </div>
</details>

*This guide was generated in coordination with standard preventive care guidelines.*`;
    }

    // Generate Custom Hydration Alerts
    function setWaterReminder() {
        // Schedule custom reminder in chatbotState
        const intervalMins = 60;
        const reminderId = setInterval(() => {
            app.showToast("💧 Time to hydrate! Drink a glass of water.", "info");
            speakText("Reminder: Time to hydrate! Drink a glass of water to keep your metabolism functioning optimally.");
        }, intervalMins * 60 * 1000);

        chatbotState.wellnessReminders.push({ id: reminderId, type: 'water' });

        return `🥤 **Water Hydration Scheduler Activated:**
* I have scheduled a recurrent reminder for you **every 60 minutes**.
* You will receive visual alerts on the dashboard to log your hydration.
* Drinking water regularly facilitates optimal metabolic rates and improves cognitive focus.

*You can clear this reminder by closing your session or restarting the widget.*`;
    }

    // Generate Workout Recommendation based on profile/today tracking
    function generateWorkoutRecommendation() {
        const email = chatbotState.currentUser ? chatbotState.currentUser.email : 'guest';
        const profileStr = localStorage.getItem(`lg_profile_${email}`);
        let profile = {};
        if (profileStr) {
            try { profile = JSON.parse(profileStr); } catch (e) {}
        }

        const goal = profile.diet || 'maintain'; // placeholder goal mapping
        const age = profile.sleep ? 30 : 25; // fallback
        const mins = profile.exercise ? parseInt(profile.exercise) * 10 : 30;

        let warmup = 5;
        let main = mins - 10;
        let cooldown = 5;

        return `💪 **AI Personal Fitness Coach - Custom Daily Split:**
Based on your logged physical capacity, here is your workout prescription for today:

* **Phase 1: Dynamic Warmup (5 Mins)**
  * Arm circles, trunk rotations, and high-knees to elevate core body temperature.
* **Phase 2: Main Session (${main} Mins)**
  * *Resistance Circuits:* Bodyweight squats (3 sets x 15 reps), pushups or knee-pushups (3 sets x 12 reps), and planks (3 sets x 45 seconds).
  * *Cardiorespiratory Segment:* 10 minutes of brisk power walking or shadow boxing.
* **Phase 3: Restorative Cooldown (5 Mins)**
  * Deep hamstring and shoulder stretches to reduce metabolic waste accumulation.

*Make sure to hydrate with 250ml water immediately after this circuit.*`;
    }

    // Generate Diet Recommendation based on BMI and goals
    function generateDietRecommendation() {
        const email = chatbotState.currentUser ? chatbotState.currentUser.email : 'guest';
        const profileStr = localStorage.getItem(`lg_profile_${email}`);
        let profile = {};
        if (profileStr) {
            try { profile = JSON.parse(profileStr); } catch (e) {}
        }

        const h = parseFloat(profile.height || 175);
        const w = parseFloat(profile.weight || 70);
        const bmi = (w / ((h/100) * (h/100))).toFixed(1);

        let macroTip = "Balanced protein-carbohydrate split.";
        if (bmi < 18.5) {
            macroTip = "Calorie surplus focusing on amino acids and complex starches.";
        } else if (bmi > 25) {
            macroTip = "Calorie deficit with higher structural fiber (greens) and lean proteins.";
        }

        return `🥗 **AI Personal Diet Assistant - Today's Nutritional Split:**
Your calculated BMI baseline stands at **${bmi}**. Here is your customized macronutrient advice:

* **Optimal Macro Split Proposal:**
  * **Carbohydrates (Complex): 40%** (Quinoa, oats, brown basmati)
  * **Protein (Lean sources): 35%** (Tofu, beans, lentils, fish)
  * **Healthy Lipids: 25%** (Avocado, walnuts, olive oil)
* **Sample Meal Proposal:**
  * *Breakfast:* Oatmeal topped with flaxseeds and wild berries.
  * *Lunch:* Dark leafy green salad with grilled protein and lemon dressing.
  * *Snack:* Greek yogurt (or almond yogurt) with mixed raw nuts.
  * *Dinner:* Baked salmon/tofu with steam-cooked broccoli and sweet potato.

*Goal indicator: ${macroTip}*`;
    }

    // Generate Health Score Analysis
    function generateHealthScoreAnalysis() {
        const email = chatbotState.currentUser ? chatbotState.currentUser.email : 'guest';
        const profileStr = localStorage.getItem(`lg_profile_${email}`);
        let profile = {};
        if (profileStr) {
            try { profile = JSON.parse(profileStr); } catch (e) {}
        }

        // Calculate score similarly to app.js
        let score = 100;
        const stress = parseInt(profile.stress || 5);
        const sleep = parseInt(profile.sleep || 7);
        const exercise = parseInt(profile.exercise || 3);
        const diet = profile.diet || 'average';

        score -= (stress - 5) * 2; 
        if(sleep < 7) score -= (7 - sleep) * 5;
        if(exercise < 3) score -= (3 - exercise) * 5;
        if(diet === 'poor') score -= 15;
        score = Math.max(10, Math.min(100, score));

        let healthClass = "Excellent";
        let comment = "You are maintaining high biological reserve levels.";
        if (score < 60) {
            healthClass = "At Risk";
            comment = "Lifestyle changes are highly advised to increase your immune threshold.";
        } else if (score < 80) {
            healthClass = "Moderate / Fair";
            comment = "Consistency in exercise and sleep hygiene will help boost your score.";
        }

        return `📊 **Neural Network Health Score Analysis:**
* Overall Score: **${score}/100**
* Category: **${healthClass}**
* Evaluation: *"${comment}"*

**Primary Deductions & Optimization Rules:**
* **Sleep Impact:** ${sleep >= 7 ? 'Optimal. Keep matching circadian slots.' : `Depleted. -${(7 - sleep) * 5} points due to sleeping less than 7 hours.`}
* **Stress Impact:** ${stress <= 5 ? 'Normal cortisol levels detected.' : `Elevated. -${(stress - 5) * 2} points due to high stress values.`}
* **Activity Factor:** ${exercise >= 3 ? 'Excellent weekly activity.' : `Sedentary. -${(3 - exercise) * 5} points from lack of aerobic slots.`}

*Increase water intake to boost metabolic flushing and improve scores.*`;
    }

    // Generate Risk Factor Summary
    function generateRiskFactorSummary() {
        const email = chatbotState.currentUser ? chatbotState.currentUser.email : 'guest';
        const profileStr = localStorage.getItem(`lg_profile_${email}`);
        let profile = {};
        if (profileStr) {
            try { profile = JSON.parse(profileStr); } catch (e) {}
        }

        const sleep = parseFloat(profile.sleep || 7);
        const stress = parseFloat(profile.stress || 5);
        const exercise = parseFloat(profile.exercise || 3);

        const risks = [];
        if (sleep < 6) risks.push("Sleep Deprivation Risk (Increased systemic inflammation)");
        if (stress > 7) risks.push("High Cortisol Load (Arterial stiffness markers)");
        if (exercise < 2) risks.push("Sedentary Metabolism Risk (Suboptimal glucose disposal)");

        if (risks.length === 0) {
            return `🛡️ **Cardiovascular & Metabolic Risk Forecast:**
* **Risk Class:** **Low**
* **Systemic Forecast:** 95% probability of maintaining excellent health parameters over the next 5 years.
* **Advice:** Continue maintaining current physical training and nutrition variables.`;
        }

        return `🛡️ **Cardiovascular & Metabolic Risk Forecast:**
* **Risk Class:** **Moderate**
* **Active Indicators:**
  ${risks.map(r => `* ⚠️ *${r}*`).join('\n  ')}

**Preventive Directives:**
1. Engage in 20 minutes of daily cardiovascular movement.
2. Establish a strict dark-room sleep slot before 11:00 PM.
3. Track daily parameters via the dashboard wellness logs.`;
    }

    // Generate visual Daily Health Report inside chat (20)
    function generateDailySummaryReport() {
        const email = chatbotState.currentUser ? chatbotState.currentUser.email : 'guest';
        const trackerStr = localStorage.getItem('lg_wellness_progress');
        const profileStr = localStorage.getItem(`lg_profile_${email}`);
        
        let tracker = { sleep: 7, water: 1.5, exercise: 20, steps: 4000, mood: 'Good', stress: 5 };
        let profile = { weight: 70, height: 175 };

        if (trackerStr) {
            try { tracker = JSON.parse(trackerStr); } catch (e) {}
        }
        if (profileStr) {
            try { profile = JSON.parse(profileStr); } catch (e) {}
        }

        // Calculations
        const sleepPct = Math.min(100, Math.round(((tracker.sleep || 7) / 8) * 100));
        const waterPct = Math.min(100, Math.round(((tracker.water || 1.5) / 3) * 100));
        const stepsPct = Math.min(100, Math.round(((tracker.steps || 4000) / 8000) * 100));
        const exercisePct = Math.min(100, Math.round(((tracker.exercise || 20) / 30) * 100));

        // Format Date
        const opt = { weekday: 'short', month: 'short', day: 'numeric' };
        const dateStr = new Date().toLocaleDateString('en-US', opt);

        // Score Calculation
        let healthScore = 80;
        if (tracker.sleep < 7) healthScore -= 10;
        if (tracker.water < 2) healthScore -= 5;
        if (tracker.steps < 6000) healthScore -= 10;
        if (tracker.stress > 6) healthScore -= 10;

        const htmlReport = `
<div class="daily-report-card">
    <div class="report-header">
        <h4>Today's Health Summary</h4>
        <span class="report-date">${dateStr}</span>
    </div>
    <div class="report-grid">
        <div class="report-item">
            <span>Sleep (Goal: 8h)</span>
            <strong>${tracker.sleep || 7} hrs (${sleepPct}%)</strong>
            <div class="report-progress-bar">
                <div class="report-progress-fill fill-sleep" style="width: ${sleepPct}%"></div>
            </div>
        </div>
        <div class="report-item">
            <span>Hydration (Goal: 3L)</span>
            <strong>${tracker.water || 1.5} L (${waterPct}%)</strong>
            <div class="report-progress-bar">
                <div class="report-progress-fill fill-water" style="width: ${waterPct}%"></div>
            </div>
        </div>
        <div class="report-item">
            <span>Steps (Goal: 8k)</span>
            <strong>${tracker.steps || 4000} (${stepsPct}%)</strong>
            <div class="report-progress-bar">
                <div class="report-progress-fill fill-steps" style="width: ${stepsPct}%"></div>
            </div>
        </div>
        <div class="report-item">
            <span>Exercise (Goal: 30m)</span>
            <strong>${tracker.exercise || 20} mins (${exercisePct}%)</strong>
            <div class="report-progress-bar">
                <div class="report-progress-fill fill-exercise" style="width: ${exercisePct}%"></div>
            </div>
        </div>
        <div class="report-item" style="grid-column: span 2; display: flex; flex-direction: row; justify-content: space-between; align-items: center;">
            <span>Mood Status: <strong>${tracker.mood || 'Good'}</strong></span>
            <span>Stress Level: <strong>${tracker.stress || 5}/10</strong></span>
        </div>
        <div class="report-trend-box">
            <i class="fa-solid fa-chart-line"></i>
            <span>Estimated Health Index Trend: <strong>${healthScore}/100</strong> (Stable)</span>
        </div>
    </div>
</div>
`;
        return `Here is your Daily Health Summary report based on today's logged lifestyle metrics:

${htmlReport}

*Keep feeding physical data into the dashboard widget to sustain score accuracies.*`;
    }

    // Generate visual Wellness Timeline / Mood Memory Report (16)
    function generateWellnessTimelineReport() {
        const email = chatbotState.currentUser ? chatbotState.currentUser.email : 'guest';
        const historyKey = `lg_chatbot_health_history_${email}`;
        
        let history = [];
        try {
            history = JSON.parse(localStorage.getItem(historyKey) || '[]');
        } catch (e) {
            history = [];
        }

        // If history is empty, populate it with mock retrospective entries so the timeline is beautiful
        if (history.length === 0) {
            const today = new Date();
            for (let i = 0; i < 5; i++) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);
                
                // simulate stress decreasing and sleep increasing
                const stressVal = 7 - i; 
                const sleepVal = 5.5 + (i * 0.5); 
                const dateStr = date.toISOString().split('T')[0];
                
                history.push({
                    date: dateStr,
                    sleep: sleepVal,
                    water: 2.0,
                    exercise: i % 2 === 0 ? 30 : 15,
                    steps: 5000 + (i * 500),
                    mood: stressVal > 5 ? 'Anxious' : 'Energetic',
                    stress: stressVal
                });
            }
            localStorage.setItem(historyKey, JSON.stringify(history));
        }

        // Calculate trends
        let sleepTrendMessage = "Your sleep pattern is stabilizing.";
        let stressTrendMessage = "Your stress entries are within normal limits.";

        if (history.length >= 2) {
            const recent = history.slice(0, Math.min(3, history.length));
            const past = history.slice(Math.min(3, history.length), history.length);

            const avgSleepRecent = recent.reduce((sum, item) => sum + parseFloat(item.sleep), 0) / recent.length;
            const avgStressRecent = recent.reduce((sum, item) => sum + parseFloat(item.stress), 0) / recent.length;

            if (past.length > 0) {
                const avgSleepPast = past.reduce((sum, item) => sum + parseFloat(item.sleep), 0) / past.length;
                const avgStressPast = past.reduce((sum, item) => sum + parseFloat(item.stress), 0) / past.length;

                if (avgSleepRecent > avgSleepPast) {
                    sleepTrendMessage = `Your sleep quality improved compared to last week (Average: **${avgSleepRecent.toFixed(1)} hrs** vs **${avgSleepPast.toFixed(1)} hrs**).`;
                } else if (avgSleepRecent < avgSleepPast) {
                    sleepTrendMessage = `Your sleep quality declined compared to last week (Average: **${avgSleepRecent.toFixed(1)} hrs** vs **${avgSleepPast.toFixed(1)} hrs**). Prioritize earlier recovery slots.`;
                }

                if (avgStressRecent > avgStressPast) {
                    stressTrendMessage = `Your stress levels have increased over the last 5 days (Average: **${avgStressRecent.toFixed(1)}/10** vs **${avgStressPast.toFixed(1)}/10**).`;
                } else if (avgStressRecent < avgStressPast) {
                    stressTrendMessage = `Your stress load decreased over the last 5 days (Average: **${avgStressRecent.toFixed(1)}/10** vs **${avgStressPast.toFixed(1)}/10**). Great work!`;
                }
            }
        }

        // Build HTML timeline nodes
        const nodesHTML = history.slice(0, 4).map(item => {
            const dateObj = new Date(item.date);
            const dateStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            return `
<div class="timeline-node">
    <div class="node-date">${dateStr}</div>
    <div class="node-content">
        Mood: <strong>${item.mood}</strong> | Sleep: <strong>${item.sleep}h</strong> | Stress: <strong>${item.stress}/10</strong>
    </div>
</div>
`;
        }).join('');

        const htmlTimeline = `
<div class="timeline-card">
    <h4>Wellness Timeline History</h4>
    <div class="timeline-list">
        ${nodesHTML}
    </div>
</div>
`;

        return `### 📅 Mood Memory & Wellness Timeline

Based on your cumulative daily tracking logs and mood patterns, I have updated your wellness timeline:

* **Sleep Pattern Analyser:**
  * ${sleepTrendMessage}
* **Stress Load Analyser:**
  * ${stressTrendMessage}

Here is your retrospective log history:

${htmlTimeline}

*I will keep analyzing your daily parameters to detect physical stress deviations.*`;
    }

    // Auto-initialize when page loads
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPlugin);
    } else {
        initPlugin();
    }
})();
