/* ==============================================
   STATE MANAGEMENT
   ============================================== */
const STATUS = {
    PLAYING: 'playing',
    PAUSED: 'paused',
    COMPLETED: 'completed',
    MENU: 'menu'
};

const state = {
    user: { name: "", age: null, guardian: "", phone: "" },
    profile: {
        gamesPlayed: 0,
        history: []  // { gameId, name, icon, score, goal, rating, timeTaken }
    },
    assessment: {
        activityResults: [],
        currentIndex: 0
    },
    game: {
        activeGameId: null,
        status: STATUS.MENU,
        currentLevel: 1,
        timer: 30,
        score: 0,
        goal: 8,
        isPlaying: false,
        intervalId: null,
        engineId: null,
        taps: 0,
        hits: 0,
        reactionTimes: [],
        lastInteractionTime: 0,
        startTime: 0,
        objects: [],
        spawnManager: null
    }
};

// Assessment activity sequence — each has a goal target the child must reach
const assessmentSequence = [
    { id: 'star_tap', name: 'Star Tap', skill: 'Motor Coordination', icon: '⭐', goal: 8, goalLabel: 'Tap 8 Stars!' },
    { id: 'fly_catch', name: 'Fly Catch', skill: 'Focus & Tracking', icon: '🦟', goal: 6, goalLabel: 'Catch 6 Flies!' },
    { id: 'bubble_pop', name: 'Bubble Pop', skill: 'Motor Control', icon: '🫧', goal: 8, goalLabel: 'Pop 8 Bubbles!' },
    { id: 'balloon_pop', name: 'Balloon Pop', skill: 'Reaction Speed', icon: '🎈', goal: 6, goalLabel: 'Pop 6 Balloons!' },
    { id: 'fruit_catch', name: 'Fruit Catch', skill: 'Visual Tracking', icon: '🍎', goal: 8, goalLabel: 'Catch 8 Fruits!' },
    { id: 'shout_btn', name: 'Energy Tap', skill: 'Engagement', icon: '🔴', goal: 15, goalLabel: 'Tap 15 Times!' },
    { id: 'color_match', name: 'Color Match', skill: 'Color Recognition', icon: '🎨', goal: 6, goalLabel: 'Match 6 Colors!' },
    { id: 'number_tap', name: 'Number Tap', skill: 'Early Counting', icon: '1️⃣', goal: 6, goalLabel: 'Find 6 Numbers!' },
    { id: 'animal_match', name: 'Animal Match', skill: 'Memory & Recall', icon: '🐶', goal: 5, goalLabel: 'Match 5 Animals!' },
    { id: 'dino_runner', name: 'Dino Runner', skill: 'Reaction Physics', icon: '🦖', goal: 5, goalLabel: 'Pass 5 Obstacles!' },
];

const UI = {
    screens: {
        reg: document.getElementById('screen-registration'),
        menu: document.getElementById('screen-menu'),
        game: document.getElementById('screen-game'),
        profile: document.getElementById('screen-profile'),
        summary: document.getElementById('screen-summary')
    },
    overlays: {
        pause: document.getElementById('overlay-pause'),
        result: document.getElementById('overlay-result')
    },
    elements: {
        gameArea: document.getElementById('dom-game-layer'),
        canvas: document.getElementById('game-canvas'),
        timerDisplay: document.getElementById('game-timer'),
        scoreDisplay: document.getElementById('game-score'),
        // Unified layout elements:
        titleBar: document.getElementById('game-title-bar'),          // A. permanent title
        instructZone: document.getElementById('game-instruction-zone'),  // NEW: Top persistent zone
        instructMain: document.getElementById('game-instruction-main'),  // NEW: Text inside top zone
        instructOverlay: document.getElementById('game-instruction-overlay'),// B. temp centered overlay
        instructText: document.getElementById('game-instruction-text'),   // B. text inside overlay
    }
};
/* ==============================================
   GAMES DEFINITIONS (Mobile-first, slow loops)
   ============================================== */
const gamesList = [
    { id: 'star_tap', name: 'Star Tap', skill: 'Hand Coordination', icon: '⭐', color: '#FFF3E0' },
    { id: 'balloon_pop', name: 'Balloon Pop', skill: 'Reaction Speed', icon: '🎈', color: '#FFEBEE' },
    { id: 'fly_catch', name: 'Mosquito Catch', skill: 'Focus', icon: '🦟', color: '#E3F2FD' },
    { id: 'shout_btn', name: 'Energy Button', skill: 'Engagement', icon: '🔴', color: '#FCE4EC' },
    { id: 'color_match', name: 'Color Match', skill: 'Color Recognition', icon: '🎨', color: '#E8F5E9' },
    { id: 'number_tap', name: 'Number Tap', skill: 'Early Counting', icon: '1️⃣', color: '#F3E5F5' },
    { id: 'animal_match', name: 'Animal Sound', skill: 'Memory', icon: '🐶', color: '#FFFDE7' },
    { id: 'fruit_catch', name: 'Fruit Catch', skill: 'Tracking', icon: '🍎', color: '#FBE9E7' },
    { id: 'bubble_pop', name: 'Bubble Pop', skill: 'Motor Control', icon: '🫧', color: '#E0F7FA' },
    { id: 'dino_runner', name: 'Dino Runner', skill: 'Reaction Physics', icon: '🦖', color: '#E8F5E9', featured: true }
];

/* ==============================================
   INIT & NAVIGATION
   ============================================== */
document.addEventListener('DOMContentLoaded', () => {
    initRegistration();
    initGameControls();
    populateMenu();

    document.addEventListener('touchmove', function (e) {
        if (state.game.isPlaying) { e.preventDefault(); }
    }, { passive: false });
});

function switchScreen(screenName) {
    Object.values(UI.screens).forEach(s => { s.classList.remove('view-active'); s.classList.add('hide'); });
    UI.screens[screenName].classList.remove('hide');
    setTimeout(() => { UI.screens[screenName].classList.add('view-active'); }, 50);
}

function showOverlay(id) { UI.overlays[id].classList.remove('hide'); }
function hideOverlays() { Object.values(UI.overlays).forEach(o => o.classList.add('hide')); }



/* ==============================================
   REGISTRATION
   ============================================== */
function initRegistration() {
    const ageBtns = document.querySelectorAll('.age-btn');
    const form = document.getElementById('reg-form');
    const errorMsg = document.getElementById('reg-error');
    const phoneInput = document.getElementById('reg-phone');
    const phoneError = document.getElementById('phone-error');
    const phoneCtr = document.getElementById('phone-counter');
    const submitBtn = document.getElementById('btn-start');

    // — Age selection —
    ageBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            ageBtns.forEach(b => b.classList.remove('selected'));
            e.target.classList.add('selected');
            state.user.age = e.target.getAttribute('data-age');
        });
    });

    // — Phone: block non-numeric input entirely —
    phoneInput.addEventListener('keypress', (e) => {
        if (!/[0-9]/.test(e.key)) { e.preventDefault(); }
    });

    phoneInput.addEventListener('paste', (e) => {
        e.preventDefault();
        const pasted = (e.clipboardData || window.clipboardData).getData('text');
        const digits = pasted.replace(/\D/g, '').slice(0, 10);
        phoneInput.value = digits;
        validatePhone();
    });

    // — Live phone validation —
    phoneInput.addEventListener('input', () => {
        // Strip any non-digit chars that might slip through (e.g. on some mobile keyboards)
        phoneInput.value = phoneInput.value.replace(/\D/g, '').slice(0, 10);
        validatePhone();
    });

    function validatePhone() {
        const len = phoneInput.value.length;
        const complete = len === 10;

        // Counter pill
        phoneCtr.innerText = `${len} / 10 digits`;
        phoneCtr.classList.toggle('complete', complete);

        // Input border state
        phoneInput.classList.remove('input-error', 'input-valid');
        if (len > 0 && !complete) {
            phoneInput.classList.add('input-error');
            phoneError.classList.remove('hide');
        } else if (complete) {
            phoneInput.classList.add('input-valid');
            phoneError.classList.add('hide');
        } else {
            // Empty — neutral
            phoneError.classList.add('hide');
        }

        return complete;
    }

    // — Submit —
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-child-name').value.trim();
        const guardian = document.getElementById('reg-guardian-name').value.trim();
        const phone = phoneInput.value.trim();

        // Full validation check
        if (!name || !guardian || !state.user.age || !validatePhone() || phone.length !== 10) {
            errorMsg.classList.remove('hide');
            errorMsg.style.animation = 'none';
            errorMsg.offsetHeight;  // reflow
            errorMsg.style.animation = 'shake 0.4s ease';

            // Also trigger phone inline error if blank
            if (phone.length !== 10) {
                phoneInput.classList.add('input-error');
                phoneError.classList.remove('hide');
            }
            return;
        }

        errorMsg.classList.add('hide');
        state.user.name = name;
        state.user.guardian = guardian;
        state.user.phone = phone;

        // Go to game selection menu
        document.getElementById('welcome-text').innerText = `Hi ${name.split(' ')[0]}!`;
        document.getElementById('profile-name').innerText = name;
        switchScreen('menu');
    });
}


/* ==============================================
   MENU & PROFILE
   ============================================== */
function populateMenu() {
    const grid = document.getElementById('games-grid');
    grid.innerHTML = '';
    assessmentSequence.forEach(game => {
        const card = document.createElement('div');
        card.className = `game-card ${game.id === 'dino_runner' ? 'featured' : ''}`;
        card.innerHTML = game.id === 'dino_runner' ? `
            <div class="card-icon" style="font-size:3.5rem;">${game.icon}</div>
            <div class="featured-content">
                <div class="card-title">${game.name}</div>
                <div class="card-skill">${game.skill}</div>
            </div>` : `
            <div class="card-icon">${game.icon}</div>
            <div class="card-title">${game.name}</div>
            <div class="card-skill">${game.goalLabel}</div>`;
        card.addEventListener('click', () => startGameSetup(game.id));
        grid.appendChild(card);
    });
}

function showProfileScreen() {
    document.getElementById('profile-name').innerText = state.user.name || 'Player';
    document.getElementById('profile-total-games').innerText = state.profile.gamesPlayed;
    const totalScore = state.profile.history.reduce((s, h) => s + h.score, 0);
    const avg = state.profile.gamesPlayed > 0 ? Math.round(totalScore / state.profile.gamesPlayed) : 0;
    document.getElementById('profile-avg-score').innerText = avg;

    // Build per-game stats cards
    const list = document.getElementById('profile-game-list');
    list.innerHTML = '';
    if (state.profile.history.length === 0) {
        list.innerHTML = '<p style="color:#888; text-align:center; padding:20px;">No games played yet!</p>';
        switchScreen('profile');
        return;
    }
    // Group by gameId
    const grouped = {};
    state.profile.history.forEach(h => {
        if (!grouped[h.gameId]) grouped[h.gameId] = { name: h.name, icon: h.icon, scores: [], goal: h.goal };
        grouped[h.gameId].scores.push(h.score);
    });

    Object.keys(grouped).forEach(gid => {
        const g = grouped[gid];
        const best = Math.max(...g.scores);
        const attempts = g.scores.length;
        const card = document.createElement('div');
        card.className = 'summary-card';
        card.style.padding = '16px';
        card.style.marginBottom = '12px';
        card.style.textAlign = 'left';
        card.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <div style="font-weight:900; color:var(--text-main); font-size:1.1rem;">${g.icon} ${g.name}</div>
                <div style="color:var(--primary); font-weight:900;">⭐ ${best}/${g.goal}</div>
            </div>
            <div style="margin-top:8px; font-size:0.9rem; color:#666; font-weight:800;">
                Attempts: ${attempts}
            </div>`;
        list.appendChild(card);
    });
    switchScreen('profile');
}

/* ==============================================
   CORE GAMEPLAY LOOP
   ============================================== */
function initGameControls() {
    document.getElementById('btn-pause').addEventListener('click', () => {
        if (state.game.status === STATUS.PLAYING) {
            state.game.status = STATUS.PAUSED;
            state.game.isPlaying = false;
            showOverlay('pause');
        }
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
        if (state.game.status === STATUS.PAUSED) {
            state.game.status = STATUS.PLAYING;
            state.game.isPlaying = true;
            hideOverlays();
        }
    });

    document.getElementById('btn-quit').addEventListener('click', () => {
        cleanupGame();
        state.game.status = STATUS.MENU;
        hideOverlays();
        switchScreen('menu');
    });

    document.getElementById('btn-profile').addEventListener('click', showProfileScreen);
    document.getElementById('btn-back-from-profile').addEventListener('click', () => switchScreen('menu'));

    // Result card buttons
    document.getElementById('btn-play-again').addEventListener('click', () => {
        hideOverlays();
        startGameSetup(state.game.activeGameId);
    });
    document.getElementById('btn-new-game').addEventListener('click', () => {
        hideOverlays();
        state.game.status = STATUS.MENU;
        cleanupGame();
        switchScreen('menu');
    });

    // Assessment: Next Level logic (if needed in results)
    const btnNext = document.getElementById('btn-next-level');
    if (btnNext) {
        btnNext.addEventListener('click', () => {
            hideOverlays();
            const nextIdx = state.assessment.currentIndex + 1;
            if (nextIdx < assessmentSequence.length) {
                state.assessment.currentIndex = nextIdx;
                startGameSetup(assessmentSequence[nextIdx].id);
            } else {
                showFinalReport();
            }
        });
    }
}

function startGameSetup(gameId) {
    const activityDef = assessmentSequence.find(a => a.id === gameId);
    const goal = activityDef ? activityDef.goal : 8;
    const goalLabel = activityDef ? activityDef.goalLabel : 'Go!';
    const gameName = activityDef ? activityDef.name : gameId;

    // Reset State
    state.game.activeGameId = gameId;
    state.game.score = 0;
    state.game.goal = goal;
    state.game.status = STATUS.PLAYING;
    state.game.isPlaying = true;
    state.game.taps = 0;
    state.game.hits = 0;
    state.game.lastInteractionTime = Date.now();
    state.game.startTime = Date.now();
    state.game.reactionTimes = [];
    state.game.objects = [];

    // HUD reset
    UI.elements.timerDisplay.innerText = `0/${goal}`;
    const hudIcon = document.querySelector('.timer-box .hud-icon');
    if (hudIcon) hudIcon.innerText = '🎯';
    UI.elements.scoreDisplay.innerText = 0;

    // UI Cleanup
    UI.elements.gameArea.innerHTML = '';
    UI.elements.canvas.style.display = 'none';

    // A. Permanent title bar
    UI.elements.titleBar.innerText = gameName;

    // B. TOP INSTRUCTION ZONE — Set and show immediately
    UI.elements.instructMain.innerText = goalLabel;
    UI.elements.instructZone.classList.remove('hide');

    // C. Splash Overlay — shows briefly then fades
    UI.elements.instructOverlay.classList.remove('hide');
    UI.elements.instructText.innerText = goalLabel;

    setTimeout(() => {
        UI.elements.instructOverlay.classList.add('hide');
    }, 2000);

    // Background
    const gameColors = {
        star_tap: '#FFF3E0', fly_catch: '#E3F2FD', bubble_pop: '#E0F7FA',
        balloon_pop: '#FFEBEE', fruit_catch: '#FBE9E7', shout_btn: '#FCE4EC',
        color_match: '#E8F5E9', number_tap: '#F3E5F5', animal_match: '#FFFDE7',
        dino_runner: '#E8F5E9', animal_sound: '#FFFDE7'
    };
    UI.screens.game.style.background = gameColors[gameId] || '#E3F2FD';

    switchScreen('game');

    // Launch Loop
    setTimeout(() => launchGameLogic(gameId), 400);
}

// startTimer removed — activities end by goal completion, not time

function quitToMenu() {
    cleanupGame();
    hideOverlays();
    switchScreen('menu');
}

function updateScore(points = 1) {
    if (!state.game.isPlaying) return;
    state.game.score += points;
    state.game.hits++;

    const now = Date.now();
    state.game.reactionTimes.push(now - state.game.lastInteractionTime);
    state.game.lastInteractionTime = now;

    // Update goal progress in HUD
    const goal = state.game.goal || 8;
    const current = Math.min(state.game.score, goal);
    UI.elements.timerDisplay.innerText = `${current}/${goal}`;

    UI.elements.scoreDisplay.innerText = state.game.score;
    const box = UI.elements.scoreDisplay.parentElement;
    box.style.transform = 'scale(1.15)';
    box.style.borderColor = 'var(--success)';
    setTimeout(() => {
        box.style.transform = 'scale(1)';
        box.style.borderColor = 'var(--secondary)';
    }, 200);

    if (navigator.vibrate) navigator.vibrate(40);

    // 🎯 Goal reached — complete this activity
    if (state.game.score >= goal) {
        endGame();
    }
}

// Global tap listener for accuracy
document.body.addEventListener('touchstart', (e) => {
    if (state.game.isPlaying && state.game.activeGameId !== 'shout_btn' && e.target.tagName !== 'BUTTON') {
        state.game.taps++;
    }
});

/* ==============================================
   RESULTS & ANALYTICS
   ============================================== */
function endGame(isCollision = false) {
    if (state.game.status === STATUS.COMPLETED) return; // Prevent double call

    state.game.status = STATUS.COMPLETED;
    state.game.isPlaying = false;

    cleanupGame();
    hideOverlays(); // Close pause menu if it was open

    // Calculate metrics
    const timeTaken = (Date.now() - state.game.startTime) / 1000;
    const accuracy = state.game.taps === 0 ? 100 : Math.min(100, Math.round((state.game.hits / state.game.taps) * 100));
    const avgReaction = state.game.hits === 0 ? 2000 : state.game.reactionTimes.reduce((a, b) => a + b, 0) / state.game.hits;
    const goal = state.game.goal || 8;
    const goalReached = state.game.score >= goal;

    let rating, level;
    if (isCollision) {
        if (state.game.score >= goal) { rating = '🟢'; level = 'Excellent'; }
        else if (state.game.score >= Math.floor(goal * 0.5)) { rating = '🟡'; level = 'Good'; }
        else { rating = '🔴'; level = 'Keep Trying'; }
    } else if (goalReached) {
        if (timeTaken < 15) { rating = '🟢'; level = 'Excellent'; }
        else if (timeTaken < 35) { rating = '🟡'; level = 'Good'; }
        else { rating = '🟢'; level = 'Completed'; }
    } else {
        rating = '🔴'; level = 'Keep Trying';
    }

    const activityDef = assessmentSequence.find(a => a.id === state.game.activeGameId);

    // Save to profile history
    state.profile.gamesPlayed++;
    state.profile.history.push({
        gameId: state.game.activeGameId,
        name: activityDef ? activityDef.name : state.game.activeGameId,
        icon: activityDef ? activityDef.icon : '🎮',
        score: state.game.score,
        goal: goal,
        rating: rating,
        timeTaken: Math.round(timeTaken)
    });

    // Save to assessment results
    state.assessment.activityResults.push({
        gameId: state.game.activeGameId,
        name: activityDef ? activityDef.name : state.game.activeGameId,
        skill: activityDef ? activityDef.skill : 'General',
        icon: activityDef ? activityDef.icon : '',
        score: state.game.score,
        goal: goal,
        timeTaken: Math.round(timeTaken),
        rating: rating,
        level: level,
        accuracy: accuracy,
        avgReaction: Math.round(avgReaction)
    });


    // Force Result Overlay UI to appear
    document.getElementById('res-score').innerText = state.game.score;
    document.getElementById('res-level').innerText = level;
    document.getElementById('stars-display').innerText = rating;

    setTimeout(() => {
        showOverlay('result');
        generateConfetti();
    }, 100);
}

function showFinalReport() {
    switchScreen('summary');
    document.getElementById('summary-name').innerText = `Hi ${state.user.name.split(' ')[0]}! 🎉`;

    const results = state.assessment.activityResults;
    const totalScore = results.reduce((s, r) => s + r.score, 0);
    const avgAcc = results.length ? Math.round(results.reduce((s, r) => s + r.accuracy, 0) / results.length) : 0;
    const avgReact = results.length ? results.reduce((s, r) => s + r.avgReaction, 0) / results.length : 2000;
    const completed = Math.round((results.length / assessmentSequence.length) * 100);

    document.getElementById('sum-engagement').innerText = `${totalScore} pts`;
    document.getElementById('sum-reaction').innerText = avgReact < 800 ? 'Very Fast' : avgReact < 1500 ? 'Fast' : 'Good';
    document.getElementById('sum-accuracy').innerText = `${avgAcc}%`;
    document.getElementById('sum-completion').innerText = `${completed}%`;

    // Rubric table
    const tbody = document.getElementById('rubric-body');
    tbody.innerHTML = '';
    results.forEach(r => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid #E0E0E0';
        tr.innerHTML = `
            <td style="padding:10px 12px; font-weight:700;">${r.icon || ''} ${r.name}</td>
            <td style="padding:10px 12px; color:#555;">${r.skill}</td>
            <td style="padding:10px 12px; font-size:1.4rem; text-align:center;">${r.rating}</td>
        `;
        tbody.appendChild(tr);
    });

    generateConfetti();
}

function cleanupGame() {
    state.game.isPlaying = false;
    clearInterval(state.game.intervalId);
    cancelAnimationFrame(state.game.engineId);
    clearTimeout(state.game.spawnManager);

    document.querySelectorAll('.game-object').forEach(el => el.remove());
    UI.elements.gameArea.innerHTML = '';
    UI.elements.canvas.style.display = 'none';
    UI.elements.timerDisplay.parentElement.style.borderColor = 'var(--primary)';
    UI.elements.timerDisplay.parentElement.style.color = 'var(--primary-dark)';

    // UI Cleanup
    UI.elements.instructOverlay.classList.add('hide');
    UI.elements.instructZone.classList.add('hide');
    UI.elements.titleBar.innerText = '';
    state.game.objects = [];
}

function generateConfetti() {
    const container = document.getElementById('confetti-container');
    container.innerHTML = '';
    const colors = ['#2196F3', '#FFB300', '#4CAF50', '#FF5252'];
    for (let i = 0; i < 40; i++) {
        const conf = document.createElement('div');
        conf.className = 'confetti';
        conf.style.left = Math.random() * 100 + '%';
        conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        conf.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
        conf.style.animationDelay = (Math.random() * 0.5) + 's';
        container.appendChild(conf);
    }
}

/* ==============================================
   GAME SPECIFIC LOGICS (Slow, Safe, Infinite)
   ============================================== */
function launchGameLogic(gameId) {
    const playArea = document.getElementById('game-play-area');
    const area = UI.elements.gameArea;

    // Use offsetWidth/Height if getBoundingClientRect is failing or zero
    let width = playArea.clientWidth || playArea.offsetWidth || 300;
    let height = playArea.clientHeight || playArea.offsetHeight || 400;

    // Safety fallback: if still zero, wait and retry once
    if (width === 0 || height === 0) {
        setTimeout(() => launchGameLogic(gameId), 100);
        return;
    }

    const getElapsedSeconds = () => (Date.now() - state.game.startTime) / 1000;


    // Helper to spawn DOM elements consistently
    const maintainObjectCount = (baseCount, maxCount, spawner) => {
        const check = () => {
            if (!state.game.isPlaying) {
                state.game.spawnManager = setTimeout(check, 500);
                return;
            }
            let currentTarget = baseCount + Math.floor(getElapsedSeconds() / 10);
            if (currentTarget > maxCount) currentTarget = maxCount;

            const currentCount = area.querySelectorAll('.game-object').length;
            if (currentCount < currentTarget) {
                // Spawn one at a time to keep it calm
                spawner();
            }
            state.game.spawnManager = setTimeout(check, 500); // Check loop
        };
        check();
    };

    switch (gameId) {

        case 'star_tap': {
            // Very slow fading stars
            const spawn = () => {
                const star = document.createElement('div');
                star.className = 'game-object';
                star.innerText = '⭐';
                star.style.fontSize = '4.5rem';
                star.style.transition = 'all 0.5s ease-out';
                star.style.opacity = '0';
                star.style.transform = 'scale(0.5)';

                const size = 80;
                star.style.left = `${Math.random() * (width - size)}px`;
                star.style.top = `${Math.random() * (height - size)}px`;

                area.appendChild(star);


                requestAnimationFrame(() => {
                    star.style.opacity = '1';
                    star.style.transform = 'scale(1)';
                });

                star.ontouchstart = star.onmousedown = (e) => {
                    e.preventDefault(); e.stopPropagation();
                    if (!state.game.isPlaying) return;
                    updateScore(1);
                    star.innerText = '✨';
                    star.style.transform = 'scale(1.3)';
                    star.style.opacity = '0';
                    setTimeout(() => star.remove(), 500);
                };

                // Slowly auto-remove so child isn't overwhelmed
                setTimeout(() => {
                    if (star.parentElement) {
                        star.style.opacity = '0';
                        setTimeout(() => star.remove(), 500);
                    }
                }, 4000);
            };
            maintainObjectCount(2, 5, spawn);
            break;
        }

        case 'fly_catch': {
            // Mosquito game. Progressive spawning, slow random float
            let flies = [];

            const spawnFly = () => {
                const fly = document.createElement('div');
                fly.className = 'game-object';
                fly.innerText = '🦟';
                fly.style.fontSize = '4.5rem'; // Huge for easy tapping
                area.appendChild(fly);

                const f = {
                    el: fly,
                    x: Math.random() * (width - 80),
                    y: Math.random() * (height - 80),
                    vx: (Math.random() - 0.5) * 1.5, // SLOW speed
                    vy: (Math.random() - 0.5) * 1.5,
                    popped: false
                };
                flies.push(f);

                fly.ontouchstart = fly.onmousedown = (e) => {
                    e.preventDefault(); e.stopPropagation();
                    if (!state.game.isPlaying || f.popped) return;
                    updateScore(1);
                    f.popped = true;
                    fly.innerText = '💥';
                    fly.style.transform = 'scale(1.4)';
                    setTimeout(() => {
                        fly.remove();
                        flies = flies.filter(fl => fl !== f);
                    }, 500);
                };
            };

            maintainObjectCount(2, 4, spawnFly);

            const loop = () => {
                if (!state.game.isPlaying) { state.game.engineId = requestAnimationFrame(loop); return; }
                flies.forEach(f => {
                    if (f.popped) return;
                    // Gentle float
                    f.x += f.vx; f.y += f.vy;
                    // Bounce walls softly
                    if (f.x <= 0 || f.x >= width - 80) f.vx *= -1;
                    if (f.y <= 100 || f.y >= height - 100) f.vy *= -1;

                    // Add tiny bob
                    f.vy += (Math.random() - 0.5) * 0.1;
                    // Cap speed
                    if (f.vy > 1.5) f.vy = 1.5; if (f.vy < -1.5) f.vy = -1.5;

                    f.el.style.transform = `translate(${f.x}px, ${f.y}px)`;
                });
                state.game.engineId = requestAnimationFrame(loop);
            };
            state.game.engineId = requestAnimationFrame(loop);
            break;
        }

        case 'bubble_pop': {
            // Infinite slow bubbles upwards
            // Only 3 visible.
            const spawnBubble = () => {
                const bubble = document.createElement('div');
                bubble.className = 'game-object';
                bubble.innerText = '🫧';
                bubble.style.fontSize = '6rem'; // Very large

                let startX = 20 + Math.random() * (width - 100);
                let currentY = height + 50;
                let phase = Math.random() * Math.PI * 2;

                bubble.style.transform = `translate(${startX}px, ${currentY}px)`;
                area.appendChild(bubble);

                const pop = (e) => {
                    if (e) { e.preventDefault(); e.stopPropagation(); }
                    if (!state.game.isPlaying) return;
                    if (e) updateScore(1);
                    bubble.innerText = '✨';
                    setTimeout(() => bubble.remove(), 200);
                };
                bubble.ontouchstart = bubble.onmousedown = pop;

                const anim = () => {
                    if (!state.game.isPlaying) { requestAnimationFrame(anim); return; }
                    if (!bubble.parentElement) return;

                    currentY -= 1.2; // Slow upward
                    let currentX = startX + Math.sin(phase) * 30; // Soft sideways drift
                    phase += 0.02;

                    bubble.style.transform = `translate(${currentX}px, ${currentY}px)`;

                    if (currentY < -100) {
                        bubble.remove(); // let spawnManager replace it
                    } else {
                        requestAnimationFrame(anim);
                    }
                };
                requestAnimationFrame(anim);
            };
            maintainObjectCount(2, 5, spawnBubble);
            break;
        }

        case 'balloon_pop':
        case 'fruit_catch': {
            const isFruit = gameId === 'fruit_catch';
            const items = isFruit ? ['🍎', '🍌', '🍇', '🍉'] : ['🎈', '🎈'];

            const spawn = () => {
                const el = document.createElement('div');
                el.className = 'game-object';
                el.innerText = items[Math.floor(Math.random() * items.length)];
                el.style.fontSize = '5.5rem';

                let startX = 20 + Math.random() * (width - 100);
                let currentY = isFruit ? -100 : height + 50;

                el.style.transform = `translate(${startX}px, ${currentY}px)`;
                area.appendChild(el);

                el.ontouchstart = el.onmousedown = (e) => {
                    e.preventDefault(); e.stopPropagation();
                    if (!state.game.isPlaying) return;
                    updateScore(1);
                    el.style.transition = 'transform 0.2s';
                    el.style.transform = `translate(${startX}px, ${currentY}px) scale(0)`;
                    setTimeout(() => el.remove(), 200);
                };

                const anim = () => {
                    if (!state.game.isPlaying) { requestAnimationFrame(anim); return; }
                    if (!el.parentElement) return;

                    currentY += isFruit ? 1.5 : -1.5; // Very slow
                    el.style.transform = `translate(${startX}px, ${currentY}px)`;

                    if (isFruit && currentY > height + 50) el.remove();
                    else if (!isFruit && currentY < -100) el.remove();
                    else requestAnimationFrame(anim);
                };
                requestAnimationFrame(anim);
            };
            maintainObjectCount(2, 6, spawn);
            break;
        }

        case 'shout_btn': {
            // Big energy button - engaging but not stressful
            let taps = 0;
            const container = document.createElement('div');
            container.style.width = '100%'; container.style.height = '100%';
            container.style.display = 'flex'; container.style.flexDirection = 'column';
            container.style.justifyContent = 'center'; container.style.alignItems = 'center';

            container.innerHTML = `
                <div id="big-btn" style="width: 220px; height: 220px; border-radius: 50%; background: var(--accent); border: 12px solid white; box-shadow: var(--shadow-heavy); display: flex; justify-content: center; align-items: center; font-size: 3rem; color: white; font-weight: 900; transition: transform 0.1s;">TAP!</div>
                <div style="width: 80%; height: 40px; background: rgba(0,0,0,0.1); border-radius: 20px; margin-top: 50px; border: 4px solid white; overflow: hidden; position: relative;">
                    <div id="energy-fill" style="width: 0%; height: 100%; background: var(--success); transition: width 0.3s ease;"></div>
                </div>
            `;
            area.appendChild(container);

            const btn = document.getElementById('big-btn');
            const fill = document.getElementById('energy-fill');

            const tapAction = (e) => {
                e.preventDefault();
                if (!state.game.isPlaying) return;
                taps++;
                state.game.taps++;
                updateScore(1);

                // Infinite progression visually returning after hitting 100%
                let percentage = (taps % 20) * 5;
                if (percentage === 0 && taps > 0) percentage = 100;

                fill.style.width = `${percentage}%`;
                btn.style.transform = `scale(0.9)`;
                setTimeout(() => { if (state.game.isPlaying) btn.style.transform = `scale(1)`; }, 100);
            };

            btn.addEventListener('touchstart', tapAction);
            btn.addEventListener('mousedown', tapAction);
            break;
        }

        case 'color_match': {
            const colors = [
                { hex: '#FF5252', name: 'RED' },
                { hex: '#2196F3', name: 'BLUE' },
                { hex: '#4CAF50', name: 'GREEN' },
                { hex: '#FFEB3B', name: 'YELLOW' }
            ];

            const grid = document.createElement('div');
            grid.style.position = 'absolute'; grid.style.top = '50%'; grid.style.left = '50%';
            grid.style.transform = 'translate(-50%, -50%)';
            grid.style.display = 'flex'; grid.style.flexWrap = 'wrap';
            grid.style.justifyContent = 'center';
            grid.style.gap = '24px'; grid.style.width = '85%'; grid.style.maxWidth = '400px';

            let activeColor = null;

            const setupNext = () => {
                area.innerHTML = '';
                area.appendChild(grid);
                grid.innerHTML = '';

                let numColors = 2 + Math.floor(getElapsedSeconds() / 10);
                if (numColors > 4) numColors = 4;

                let availableColors = [...colors].sort(() => Math.random() - 0.5).slice(0, numColors);
                activeColor = availableColors[Math.floor(Math.random() * availableColors.length)];

                // Update Top Instruction Zone
                const colorLabel = activeColor.name === 'YELLOW' ? '#F57F17' : activeColor.hex;
                UI.elements.instructMain.innerHTML = `Find <span style="color:${colorLabel}; font-weight:900;">${activeColor.name}</span>`;


                availableColors.forEach(c => {
                    const btn = document.createElement('div');
                    btn.style.width = '120px'; btn.style.height = '120px';
                    btn.style.borderRadius = 'var(--radius-md)';
                    btn.style.border = '6px solid white'; btn.style.boxShadow = 'var(--shadow-soft)';
                    btn.style.backgroundColor = c.hex;

                    btn.ontouchstart = btn.onmousedown = (e) => {
                        e.preventDefault(); e.stopPropagation();
                        if (!state.game.isPlaying) return;
                        if (c.hex === activeColor.hex) {
                            updateScore(1);
                            btn.style.transform = 'scale(0.9)'; setTimeout(() => btn.style.transform = 'scale(1)', 150);
                            setupNext();
                        } else {
                            btn.style.transform = 'translateX(5px)'; setTimeout(() => btn.style.transform = 'translateX(0)', 150);
                        }
                    };
                    grid.appendChild(btn);
                });
            };
            setTimeout(setupNext, 100);
            break;
        }


        case 'number_tap':
        case 'animal_match': {
            const isNum = gameId === 'number_tap';
            const animals = [{ e: '🐶', n: 'Dog' }, { e: '🐱', n: 'Cat' }, { e: '🐷', n: 'Pig' }, { e: '🐸', n: 'Frog' }];



            const layout = () => {
                if (!state.game.isPlaying) return;
                area.innerHTML = '';

                let targetIdx = Math.floor(Math.random() * animals.length);
                let targetText = isNum ? Math.floor(Math.random() * 5) + 1 : animals[targetIdx].n;


                // Update Top Instruction Zone
                UI.elements.instructMain.innerText = `Find ${targetText}`;


                const row = document.createElement('div');
                row.style.position = 'absolute'; row.style.top = '50%'; row.style.left = '50%';
                row.style.transform = 'translate(-50%, -50%)'; row.style.display = 'flex';
                row.style.gap = '16px'; row.style.width = '100%'; row.style.justifyContent = 'center'; row.style.flexWrap = 'wrap';

                let numOptions = 2 + Math.floor(getElapsedSeconds() / 15);
                if (numOptions > 4) numOptions = 4;

                let pool = isNum ? [1, 2, 3, 4, 5, 6, 7] : [0, 1, 2, 3];
                if (isNum) {
                    pool = pool.filter(x => x !== targetText).sort(() => Math.random() - 0.5).slice(0, numOptions - 1);
                    pool.push(targetText);
                    pool.sort(() => Math.random() - 0.5);
                } else {
                    pool = pool.filter(x => animals[x].n !== targetText).sort(() => Math.random() - 0.5).slice(0, numOptions - 1);
                    pool.push(targetIdx);
                    pool.sort(() => Math.random() - 0.5);
                }

                pool.forEach(val => {
                    const btn = document.createElement('div');
                    btn.style.background = 'white'; btn.style.borderRadius = '20px';
                    btn.style.border = '5px solid var(--primary-light)';
                    btn.style.width = '100px'; btn.style.height = '100px';
                    btn.style.fontSize = '4rem'; btn.style.display = 'flex';
                    btn.style.justifyContent = 'center'; btn.style.alignItems = 'center';
                    btn.style.color = 'var(--primary-dark)';
                    btn.innerText = isNum ? val : animals[val].e;

                    btn.ontouchstart = btn.onmousedown = (e) => {
                        e.preventDefault(); e.stopPropagation();
                        if (!state.game.isPlaying) return;
                        if ((isNum && val === targetText) || (!isNum && animals[val].n === targetText)) {
                            updateScore(1);
                            layout();
                        } else {
                            btn.style.backgroundColor = '#FFEBEE'; setTimeout(() => btn.style.backgroundColor = 'white', 200);
                        }
                    };
                    row.appendChild(btn);
                });
                area.appendChild(row);
            };
            setTimeout(layout, 100);
            break;
        }



        case 'dino_runner': {
            // High Production Quality Chrome Offline style
            const canvas = UI.elements.canvas;
            canvas.style.display = 'block';
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');


            // Scaled metrics for mobile
            const groundY = height - 120;
            const dSize = 60; // Dino size

            // Adjusted jump physics for kids (higher jump, slower gravity)
            const dino = { x: 50, y: groundY, w: dSize, h: dSize, vy: 0, gravity: 0.35, jumpPower: -13, jumping: false };
            let obstacles = [];
            let clouds = [];
            let gameSpeed = 3; // Very slow and manageable!
            let frame = 0;

            // Simple vector drawing for cartoon realism
            const drawDino = () => {
                ctx.save();
                ctx.translate(dino.x, dino.y);
                ctx.fillStyle = '#1976D2'; // Primary blue dino

                // Body
                ctx.beginPath(); ctx.roundRect(10, 10, dSize - 20, dSize - 20, 8); ctx.fill();
                // Head
                ctx.beginPath(); ctx.roundRect(dSize - 25, -5, 30, 25, 8); ctx.fill();
                // Snout
                ctx.fillRect(dSize, 5, 10, 10);
                // Eye
                ctx.fillStyle = 'white'; ctx.beginPath(); ctx.arc(dSize - 5, 5, 4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#2C3E50'; ctx.beginPath(); ctx.arc(dSize - 3, 5, 2, 0, Math.PI * 2); ctx.fill();
                // Legs
                ctx.fillStyle = '#0D47A1';
                if (dino.jumping) {
                    ctx.fillRect(15, dSize - 10, 6, 10); ctx.fillRect(dSize - 15, dSize - 10, 6, 10);
                } else {
                    if (Math.floor(frame / 15) % 2 === 0) {
                        ctx.fillRect(15, dSize - 10, 6, 14); ctx.fillRect(dSize - 15, dSize - 10, 6, 6);
                    } else {
                        ctx.fillRect(15, dSize - 10, 6, 6); ctx.fillRect(dSize - 15, dSize - 10, 6, 14);
                    }
                }
                ctx.restore();
            };

            const drawCactus = (x, y, h) => {
                ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#4CAF50';
                ctx.beginPath(); ctx.roundRect(10, 0, 10, h, 5);
                ctx.roundRect(0, h / 2, 10, 10, 3); ctx.roundRect(0, h / 2 - 20, 5, 20, 3);
                ctx.roundRect(20, h / 3, 10, 10, 3); ctx.roundRect(25, h / 3 - 15, 5, 15, 3);
                ctx.fill(); ctx.restore();
            };

            const drawBird = (x, y) => {
                ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#607D8B';
                ctx.fillRect(10, 10, 20, 10);
                ctx.beginPath();
                if (Math.floor(frame / 20) % 2 === 0) { // Wing up
                    ctx.moveTo(20, 10); ctx.lineTo(30, -5); ctx.lineTo(10, 10);
                } else { // Wing down
                    ctx.moveTo(20, 20); ctx.lineTo(30, 35); ctx.lineTo(10, 20);
                }
                ctx.fill(); ctx.restore();
            }

            const drawCloud = (x, y) => {
                ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(255,255,255,0.7)';
                ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.arc(20, -10, 25, 0, Math.PI * 2); ctx.arc(40, 0, 20, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            };

            // Infinite calm runner logic
            const loop = () => {
                if (!state.game.isPlaying) { state.game.engineId = requestAnimationFrame(loop); return; }

                // Clear sky
                ctx.fillStyle = '#E0F7FA'; ctx.fillRect(0, 0, width, height);
                // Draw ground
                ctx.fillStyle = '#FFF8E1'; ctx.fillRect(0, groundY + dSize, width, height - groundY);
                ctx.fillStyle = '#FFE082'; ctx.fillRect(0, groundY + dSize, width, 8);

                // Jump physics
                dino.vy += dino.gravity;
                dino.y += dino.vy;
                if (dino.y > groundY) { dino.y = groundY; dino.vy = 0; dino.jumping = false; }

                // Environment spawning (slow!)
                let spawnMod = getElapsedSeconds();
                if (spawnMod > 120) spawnMod = 120; // stop difficulty scale eventually

                const spawnRateCactus = Math.max(90, 180 - Math.floor(spawnMod / 15) * 20); // Frequency increases slightly over time

                if (frame % spawnRateCactus === 0) {
                    if (Math.random() > 0.3) { // Higher chance to spawn over time inherently by faster rate
                        obstacles.push({ x: width + 50, type: Math.random() > 0.8 ? 'bird' : 'cactus', y: groundY, passed: false });
                    }
                }
                if (frame % 200 === 0) {
                    clouds.push({ x: width + 50, y: 50 + Math.random() * 100 });
                }

                // Render Background
                clouds.forEach((c, idx) => { c.x -= gameSpeed * 0.3; drawCloud(c.x, c.y); if (c.x < -100) clouds.splice(idx, 1); });

                // Render details
                ctx.fillStyle = '#FFE082';
                for (let i = 0; i < 5; i++) {
                    const rx = ((frame * gameSpeed) + i * 150) % width;
                    ctx.fillRect(width - rx, groundY + dSize + 20, 8, 4);
                }

                // Obstacles logic (Collision ends game)
                let collided = false;
                obstacles.forEach((obs, index) => {
                    obs.x -= gameSpeed;

                    if (obs.type === 'cactus') drawCactus(obs.x, obs.y + 10, dSize - 10);
                    else drawBird(obs.x, obs.y - 40);

                    // Simple collision 
                    if (dino.x < obs.x + 30 && dino.x + dSize > obs.x && dino.y < obs.y + dSize && dino.y + dSize > (obs.type === 'bird' ? obs.y - 40 : obs.y + 10)) {
                        collided = true;
                    } else if (obs.x + 30 < dino.x && !obs.passed) {
                        obs.passed = true;
                        updateScore(1);
                    }
                });

                if (collided) {
                    if (navigator.vibrate) navigator.vibrate([100, 100, 100]);
                    drawDino();
                    endGame(true); // Call endGame when collision occurs with 'true' to indicate Game Over
                    return; // Stop loop
                }

                obstacles = obstacles.filter(o => o.x > -100);
                drawDino();
                frame++;
                state.game.engineId = requestAnimationFrame(loop);
            };

            const jump = (e) => {
                if (e && e.target.tagName !== 'BUTTON') e.preventDefault(); // ignore button clicks for jumping
                if (!dino.jumping && state.game.isPlaying) {
                    dino.vy = dino.jumpPower; dino.jumping = true; state.game.taps++; updateScore(0); // Add tap metric without score
                }
            };

            // Allow spacebar jump
            const kd = (e) => { if (e.code === 'Space') jump(e); };
            window.addEventListener('keydown', kd);

            document.addEventListener('touchstart', jump, { passive: false });
            document.addEventListener('mousedown', jump);

            state.game.engineId = requestAnimationFrame(loop);

            const origCleanup = cleanupGame;
            cleanupGame = () => {
                window.removeEventListener('keydown', kd);
                document.removeEventListener('touchstart', jump);
                document.removeEventListener('mousedown', jump);
                origCleanup(); cleanupGame = origCleanup;
            };
            break;
        }

    } // end switch
}
