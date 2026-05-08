/**
 * FocusFlow Dashboard
 * Core Functionality File
 * Optimized and Refactored for ES6+ Vanilla JavaScript - SPA Architecture
 */

document.addEventListener('DOMContentLoaded', () => {
    // === 1. DOM Elements ===
    const dom = {
        body: document.body,
        themeToggle: document.getElementById('themeToggle'),
        sidebar: document.getElementById('sidebar'),
        sidebarOpen: document.getElementById('sidebarOpen'),
        sidebarClose: document.getElementById('sidebarClose'),
        navLinks: document.querySelectorAll('.nav-links li'),
        pages: document.querySelectorAll('.page-section'),
        searchInput: document.querySelector('.search-box input'),
        
        // Premium Ad
        premiumAd: document.getElementById('premiumAd'),
        closeAdBtn: document.getElementById('closeAdBtn'),

        // Quote
        quoteText: document.getElementById('quoteTextLarge'),
        newQuoteBtn: document.getElementById('newQuoteBtn'),
        
        // Dashboard Stats
        stats: {
            completedTasks: document.querySelector('.stat-card:nth-child(1) h2'),
            focusHours: document.querySelector('.stat-card:nth-child(2) h2'),
            productivityScore: document.querySelector('.stat-card:nth-child(3) h2'),
            productivityBar: document.querySelector('.stat-card:nth-child(3) .progress'),
            studyStreak: document.querySelector('.stat-card:nth-child(4) h2'),
            resetFocusBtn: document.getElementById('resetFocusHours')
        },

        // Tasks
        taskInput: document.getElementById('taskInput'),
        addTaskBtn: document.getElementById('addTaskBtn'),
        taskList: document.getElementById('taskList'),
        filterBtns: document.querySelectorAll('.filter-btn'),

        // Pomodoro
        timer: {
            display: document.getElementById('timeLeft'),
            toggleBtn: document.getElementById('toggleTimer'),
            resetBtn: document.getElementById('resetTimer'),
            nextBtn: document.getElementById('nextTimer'),
            modeDisplay: document.getElementById('timerMode'),
            sessionCount: document.getElementById('sessionCount'),
            progressCircle: document.getElementById('timerProgress')
        },

        // Routine Generator
        routine: {
            btn: document.getElementById('generateRoutineBtn'),
            subjects: document.getElementById('subjects'),
            hours: document.getElementById('studyHours'),
            date: document.getElementById('examDate'),
            result: document.getElementById('routineResult')
        },
        
        // Analytics
        analyticsChart: document.querySelector('.analytics-chart')
    };

    // Calculate Streak based on dates
    function calculateStreak() {
        let streak = parseInt(localStorage.getItem('focusflow_streak')) || 0;
        let lastLogin = localStorage.getItem('focusflow_last_login');
        const today = new Date().toDateString();
        
        if (lastLogin) {
            const lastDate = new Date(lastLogin);
            const currentDate = new Date(today);
            const diffTime = Math.abs(currentDate - lastDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
            
            if (diffDays === 1) {
                // Consecutively logged in
                streak += 1;
            } else if (diffDays > 1) {
                // Streak broken
                streak = 1;
            }
        } else {
            // First time ever
            streak = 1;
        }
        
        localStorage.setItem('focusflow_streak', streak.toString());
        localStorage.setItem('focusflow_last_login', today);
        return streak;
    }

    // === 2. Global State ===
    const defaultAnalytics = [
        { day: 'Mon', focusMinutes: 0 },
        { day: 'Tue', focusMinutes: 0 },
        { day: 'Wed', focusMinutes: 0 },
        { day: 'Thu', focusMinutes: 0 },
        { day: 'Fri', focusMinutes: 0 },
        { day: 'Sat', focusMinutes: 0 },
        { day: 'Sun', focusMinutes: 0 }
    ];

    const state = {
        theme: localStorage.getItem('focusflow_theme') || 'dark',
        tasks: JSON.parse(localStorage.getItem('focusflow_tasks')) || [
            { id: 1, text: 'Complete Math Assignment', completed: false },
            { id: 2, text: 'Read Physics Chapter 4', completed: true },
            { id: 3, text: 'Prepare for English Presentation', completed: false }
        ],
        taskFilter: 'all',
        focusMinutesCompleted: parseInt(localStorage.getItem('focusflow_minutes')) || 0,
        studyStreak: calculateStreak(),
        searchQuery: '',
        analytics: JSON.parse(localStorage.getItem('focusflow_analytics')) || defaultAnalytics,
        
        // Pomodoro State
        timer: {
            focusTime: 25 * 60,
            shortBreak: 5 * 60,
            longBreak: 15 * 60,
            timeLeft: 25 * 60,
            isRunning: false,
            intervalId: null,
            isFocusMode: true,
            sessionCount: 1
        }
    };

    // === 3. Initialization ===
    init();

    function init() {
        initTheme();
        initQuotes();
        initSidebar();
        initTasks();
        initSearch();
        initPomodoro();
        initRoutine();
        renderAnalytics();
        updateDashboardStats();
        initAnimations();

        if (dom.stats.resetFocusBtn) {
            dom.stats.resetFocusBtn.addEventListener('click', () => {
                if(confirm("Are you sure you want to reset your tracked focus hours?")) {
                    state.focusMinutesCompleted = 0;
                    localStorage.setItem('focusflow_minutes', 0);
                    updateDashboardStats();
                }
            });
        }
    }

    // === 4. Theme Management ===
    function initTheme() {
        dom.body.setAttribute('data-theme', state.theme);
        updateThemeIcon(state.theme);

        dom.themeToggle.addEventListener('click', () => {
            state.theme = state.theme === 'dark' ? 'light' : 'dark';
            dom.body.setAttribute('data-theme', state.theme);
            localStorage.setItem('focusflow_theme', state.theme);
            updateThemeIcon(state.theme);
        });
    }

    function updateThemeIcon(theme) {
        const icon = dom.themeToggle.querySelector('i');
        if (icon) {
            icon.className = theme === 'light' ? 'bx bx-sun' : 'bx bx-moon';
        }
    }

    // === 5. Sidebar & Navigation (SPA Routing) ===
    function initSidebar() {
        // Mobile toggle
        if (dom.sidebarOpen && dom.sidebarClose) {
            dom.sidebarOpen.addEventListener('click', () => dom.sidebar.classList.add('active'));
            dom.sidebarClose.addEventListener('click', () => dom.sidebar.classList.remove('active'));
        }

        // Premium Ad Dismiss Logic
        if (dom.closeAdBtn && dom.premiumAd) {
            dom.closeAdBtn.addEventListener('click', () => {
                dom.premiumAd.style.display = 'none';
                localStorage.setItem('focusflow_hide_ad', 'true');
            });

            if (localStorage.getItem('focusflow_hide_ad') === 'true') {
                dom.premiumAd.style.display = 'none';
            }
        }

        dom.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const aTag = link.querySelector('a');
                if(!aTag) return;
                
                const targetId = aTag.getAttribute('href').substring(1);
                
                dom.navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
                
                if (window.innerWidth <= 768) {
                    dom.sidebar.classList.remove('active');
                }

                switchPage(targetId);
            });
        });

        const hash = window.location.hash.substring(1);
        if (hash) {
            const link = document.querySelector(`.nav-links a[href="#${hash}"]`);
            if (link) {
                link.parentElement.click();
            }
        }
    }

    function switchPage(pageId) {
        dom.pages.forEach(page => {
            if (page.id === pageId) {
                page.classList.add('active');
                window.location.hash = pageId;
                
                const animatedElements = page.querySelectorAll('.fade-in');
                animatedElements.forEach(el => {
                    el.style.animation = 'none';
                    el.offsetHeight; 
                    el.style.animation = null; 
                });
            } else {
                page.classList.remove('active');
            }
        });
    }

    // === 6. Dynamic Dashboard Stats ===
    function updateDashboardStats() {
        const completedCount = state.tasks.filter(t => t.completed).length;
        if (dom.stats.completedTasks) dom.stats.completedTasks.textContent = completedCount;

        const focusHours = (state.focusMinutesCompleted / 60).toFixed(1);
        const newFocusText = `${focusHours}h`;
        
        // Apply interactive pulse animation to focus hours when changed
        if (dom.stats.focusHours && dom.stats.focusHours.textContent !== newFocusText) {
            dom.stats.focusHours.textContent = newFocusText;
            const card = dom.stats.focusHours.closest('.stat-card');
            if(card) {
                card.classList.remove('pulse-animation');
                void card.offsetWidth; // Trigger reflow for animation restart
                card.classList.add('pulse-animation');
            }
        }

        const totalTasks = state.tasks.length;
        let score = 0;
        if (totalTasks > 0) {
            score = Math.round((completedCount / totalTasks) * 100);
        }
        if (dom.stats.productivityScore) dom.stats.productivityScore.textContent = `${score}%`;
        if (dom.stats.productivityBar) {
            dom.stats.productivityBar.style.width = `${score}%`;
            dom.stats.productivityBar.style.background = score > 70 ? 'var(--success)' : score > 40 ? 'var(--warning)' : 'var(--danger)';
        }

        if (dom.stats.studyStreak) dom.stats.studyStreak.textContent = `${state.studyStreak} Days`;
    }

    // === 7. Search Functionality ===
    function initSearch() {
        if(dom.searchInput) {
            dom.searchInput.addEventListener('input', (e) => {
                state.searchQuery = e.target.value.toLowerCase().trim();
                
                // Softly switch view to Tasks to show real-time search results smoothly
                if(state.searchQuery.length > 0) {
                    const taskLink = document.querySelector(`.nav-links a[href="#tasks"]`);
                    if (taskLink && !taskLink.parentElement.classList.contains('active')) {
                        // Switch without stealing focus or messing with history
                        dom.pages.forEach(page => page.classList.remove('active'));
                        dom.navLinks.forEach(l => l.classList.remove('active'));
                        document.getElementById('tasks').classList.add('active');
                        taskLink.parentElement.classList.add('active');
                    }
                }
                
                renderTasks();
            });
        }
    }

    // === 8. Task Management ===
    function initTasks() {
        if (dom.addTaskBtn) dom.addTaskBtn.addEventListener('click', addTask);
        if (dom.taskInput) dom.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addTask();
        });

        if (dom.taskList) {
            dom.taskList.addEventListener('change', (e) => {
                if (e.target.classList.contains('custom-checkbox')) {
                    const li = e.target.closest('li');
                    if (li) {
                        const id = parseInt(li.dataset.id);
                        toggleTask(id);
                    }
                }
            });

            dom.taskList.addEventListener('click', (e) => {
                const deleteBtn = e.target.closest('.delete-btn');
                if (deleteBtn) {
                    const li = deleteBtn.closest('li');
                    if (li) {
                        const id = parseInt(li.dataset.id);
                        deleteTask(id);
                    }
                }
            });
        }

        if (dom.filterBtns) {
            dom.filterBtns.forEach(btn => {
                btn.addEventListener('click', () => {
                    dom.filterBtns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    state.taskFilter = btn.getAttribute('data-filter');
                    renderTasks();
                });
            });
        }

        renderTasks();
    }

    function saveTasks() {
        localStorage.setItem('focusflow_tasks', JSON.stringify(state.tasks));
        updateDashboardStats();
    }

    function renderTasks() {
        if(!dom.taskList) return;
        dom.taskList.innerHTML = '';
        
        let filteredTasks = state.tasks;
        
        if (state.taskFilter === 'pending') {
            filteredTasks = state.tasks.filter(t => !t.completed);
        } else if (state.taskFilter === 'completed') {
            filteredTasks = state.tasks.filter(t => t.completed);
        }

        if (state.searchQuery) {
            filteredTasks = filteredTasks.filter(t => t.text.toLowerCase().includes(state.searchQuery));
        }

        if (filteredTasks.length === 0) {
            dom.taskList.innerHTML = `<p style="color: var(--text-secondary); text-align: center; padding: 1rem;">No tasks found matching your search.</p>`;
            return;
        }

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;
            li.innerHTML = `
                <div class="task-content">
                    <input type="checkbox" class="custom-checkbox" ${task.completed ? 'checked' : ''} aria-label="Toggle task">
                    <span class="task-text">${escapeHTML(task.text)}</span>
                </div>
                <button class="delete-btn" aria-label="Delete Task"><i class='bx bx-trash'></i></button>
            `;
            dom.taskList.appendChild(li);
        });
    }

    function addTask() {
        const text = dom.taskInput.value.trim();
        if (text) {
            const newTask = {
                id: Date.now(),
                text: text,
                completed: false
            };
            state.tasks.unshift(newTask);
            saveTasks();
            renderTasks();
            dom.taskInput.value = '';
        }
    }

    function toggleTask(id) {
        const task = state.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }
    }

    function deleteTask(id) {
        state.tasks = state.tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
    }

    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag])
        );
    }

    // === 9. Pomodoro Timer ===
    function initPomodoro() {
        if (dom.timer.progressCircle) {
            const radius = dom.timer.progressCircle.r.baseVal.value;
            const circumference = radius * 2 * Math.PI;
            dom.timer.progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
            dom.timer.progressCircle.style.strokeDashoffset = 0;
            dom.timer.circumference = circumference;
        }

        updateTimerDisplay();

        if (dom.timer.toggleBtn) dom.timer.toggleBtn.addEventListener('click', toggleTimer);
        if (dom.timer.resetBtn) dom.timer.resetBtn.addEventListener('click', resetTimer);
        if (dom.timer.nextBtn) dom.timer.nextBtn.addEventListener('click', skipTimer);
    }

    function setProgress(percent) {
        if (!dom.timer.progressCircle) return;
        const offset = dom.timer.circumference - (percent / 100) * dom.timer.circumference;
        dom.timer.progressCircle.style.strokeDashoffset = offset;
    }

    function updateTimerDisplay() {
        const minutes = Math.floor(state.timer.timeLeft / 60);
        const seconds = state.timer.timeLeft % 60;
        if (dom.timer.display) {
            dom.timer.display.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        let totalTime = state.timer.focusTime;
        if (!state.timer.isFocusMode) {
            totalTime = (state.timer.sessionCount % 4 === 0) ? state.timer.longBreak : state.timer.shortBreak;
        }
        
        const percentage = (state.timer.timeLeft / totalTime) * 100;
        setProgress(percentage);
    }

    function toggleTimer() {
        if (state.timer.isRunning) {
            clearInterval(state.timer.intervalId);
            dom.timer.toggleBtn.innerHTML = "<i class='bx bx-play'></i>";
            state.timer.isRunning = false;
        } else {
            state.timer.intervalId = setInterval(() => {
                state.timer.timeLeft--;
                updateTimerDisplay();
                if (state.timer.timeLeft <= 0) {
                    handleTimerComplete(false); // Natural completion
                }
            }, 1000);
            dom.timer.toggleBtn.innerHTML = "<i class='bx bx-pause'></i>";
            state.timer.isRunning = true;
        }
    }

    function handleTimerComplete(isSkipped = false) {
        clearInterval(state.timer.intervalId);
        state.timer.isRunning = false;
        if (dom.timer.toggleBtn) dom.timer.toggleBtn.innerHTML = "<i class='bx bx-play'></i>";
        
        if (state.timer.isFocusMode) {
            if (!isSkipped) {
                // STRICT CHECK: Only log time if timer reached 0 naturally without skipping
                state.focusMinutesCompleted += 25; 
                localStorage.setItem('focusflow_minutes', state.focusMinutesCompleted);
                updateDashboardStats(); // This triggers the interactive pulse!
                addAnalyticsData(25);
            }

            if (state.timer.sessionCount % 4 === 0) {
                switchTimerMode(false, state.timer.longBreak, "Long Break");
            } else {
                switchTimerMode(false, state.timer.shortBreak, "Short Break");
            }
        } else {
            if (state.timer.sessionCount % 4 === 0) {
                state.timer.sessionCount = 1;
            } else {
                state.timer.sessionCount++;
            }
            if (dom.timer.sessionCount) dom.timer.sessionCount.textContent = state.timer.sessionCount;
            switchTimerMode(true, state.timer.focusTime, "Focus Session");
        }
    }

    function skipTimer() {
        handleTimerComplete(true); // Flag as skipped
    }

    function switchTimerMode(isFocus, time, modeText) {
        state.timer.isFocusMode = isFocus;
        state.timer.timeLeft = time;
        if (dom.timer.modeDisplay) dom.timer.modeDisplay.textContent = modeText;
        
        if (isFocus) {
            if (dom.timer.progressCircle) dom.timer.progressCircle.style.stroke = 'var(--primary)';
            if (dom.timer.toggleBtn) dom.timer.toggleBtn.style.background = 'var(--primary)';
        } else {
            if (dom.timer.progressCircle) dom.timer.progressCircle.style.stroke = 'var(--secondary)';
            if (dom.timer.toggleBtn) dom.timer.toggleBtn.style.background = 'var(--secondary)';
        }
        
        updateTimerDisplay();
    }

    function resetTimer() {
        clearInterval(state.timer.intervalId);
        state.timer.isRunning = false;
        
        state.timer.sessionCount = 1;
        if (dom.timer.sessionCount) dom.timer.sessionCount.textContent = state.timer.sessionCount;
        if (dom.timer.toggleBtn) dom.timer.toggleBtn.innerHTML = "<i class='bx bx-play'></i>";
        
        switchTimerMode(true, state.timer.focusTime, "Focus Session");
    }

    // === 10. Dynamic Analytics ===
    function addAnalyticsData(minutes) {
        const today = new Date();
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const dayName = days[today.getDay()];
        
        const dayData = state.analytics.find(d => d.day === dayName);
        if (dayData) {
            dayData.focusMinutes += minutes;
            localStorage.setItem('focusflow_analytics', JSON.stringify(state.analytics));
            renderAnalytics();
        }
    }

    function renderAnalytics() {
        if (!dom.analyticsChart) return;
        dom.analyticsChart.innerHTML = '';
        
        const maxMinutes = Math.max(60, ...state.analytics.map(d => d.focusMinutes));
        
        state.analytics.forEach(data => {
            const heightPercent = Math.min(100, (data.focusMinutes / maxMinutes) * 100);
            
            let bgColor = 'var(--primary)';
            if (heightPercent > 80) bgColor = 'var(--success)';
            else if (heightPercent > 50) bgColor = 'var(--secondary)';
            else if (heightPercent > 20) bgColor = 'var(--highlight)';
            else if (heightPercent > 0) bgColor = 'var(--warning)';
            else bgColor = 'var(--card-border)'; // Empty bar

            dom.analyticsChart.innerHTML += `
                <div class="chart-bar" title="${data.focusMinutes} minutes">
                    <div class="bar-fill" style="height: ${heightPercent}%; background: ${bgColor};"></div>
                    <span class="day">${data.day}</span>
                </div>
            `;
        });
    }

    // === 11. AI Routine Generator ===
    function initRoutine() {
        if (!dom.routine.btn) return;

        dom.routine.btn.addEventListener('click', () => {
            const subjectsInput = dom.routine.subjects.value.trim();
            const hoursInput = parseFloat(dom.routine.hours.value);
            
            if (!subjectsInput || isNaN(hoursInput) || hoursInput <= 0) {
                alert("Please enter valid subjects and available study hours.");
                return;
            }

            const subjects = subjectsInput.split(',').map(s => s.trim()).filter(s => s !== '');
            if (subjects.length === 0) {
                alert("Please enter at least one subject.");
                return;
            }

            generateRoutine(subjects, hoursInput);
        });
    }

    function generateRoutine(subjects, totalHours) {
        dom.routine.result.innerHTML = '';
        dom.routine.result.style.display = 'grid';

        const originalText = dom.routine.btn.innerHTML;
        dom.routine.btn.innerHTML = "<i class='bx bx-loader-alt bx-spin'></i> Generating...";
        dom.routine.btn.disabled = true;

        setTimeout(() => {
            // Exactly divide the hours evenly
            const hoursPerSubject = (totalHours / subjects.length);

            let startTime = new Date();
            startTime.setHours(9, 0, 0, 0);

            const formatTime = (date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

            subjects.forEach((subject, index) => {
                let allocatedHours = hoursPerSubject;

                if (allocatedHours > 0) {
                    let endTime = new Date(startTime.getTime() + allocatedHours * 60 * 60 * 1000);
                    
                    // Format output to be clean (e.g. 1.5 Hours instead of 1.5000)
                    const formattedHours = allocatedHours % 1 === 0 ? allocatedHours : allocatedHours.toFixed(1);
                    
                    const card = document.createElement('div');
                    card.className = 'routine-card';
                    card.innerHTML = `
                        <h3>${escapeHTML(subject)}</h3>
                        <p><i class='bx bx-time'></i> ${formatTime(startTime)} - ${formatTime(endTime)}</p>
                        <p><i class='bx bx-target-lock'></i> Deep Work Session</p>
                        <p style="color: var(--primary); margin-top: 0.5rem; font-weight: 500;">
                            ${formattedHours} Hour${allocatedHours !== 1 ? 's' : ''}
                        </p>
                    `;
                    dom.routine.result.appendChild(card);
                    
                    startTime = new Date(endTime.getTime() + 15 * 60 * 1000);
                }
            });

            dom.routine.btn.innerHTML = originalText;
            dom.routine.btn.disabled = false;
        }, 1500);
    }

    // === 12. Quotes ===
    function initQuotes() {
        if (!dom.quoteText) return;

        const quotes = [
            "The secret of getting ahead is getting started.",
            "It always seems impossible until it's done.",
            "Don't watch the clock; do what it does. Keep going.",
            "Success is the sum of small efforts, repeated day in and day out.",
            "The future depends on what you do today.",
            "Focus on being productive instead of busy.",
            "Your limitation—it's only your imagination.",
            "Push yourself, because no one else is going to do it for you."
        ];

        let currentQuoteIndex = 0;
        let quoteInterval;
        
        function changeQuote() {
            dom.quoteText.style.opacity = 0;
            setTimeout(() => {
                currentQuoteIndex = Math.floor(Math.random() * quotes.length);
                dom.quoteText.textContent = `"${quotes[currentQuoteIndex]}"`;
                dom.quoteText.style.opacity = 1;
            }, 500);
        }
        
        dom.quoteText.style.transition = 'opacity 0.5s ease';
        
        if (dom.newQuoteBtn) {
            dom.newQuoteBtn.addEventListener('click', () => {
                clearInterval(quoteInterval);
                changeQuote();
                quoteInterval = setInterval(changeQuote, 10000);
            });
        }

        quoteInterval = setInterval(changeQuote, 10000);
    }

    // === 13. Animations Initialization ===
    function initAnimations() {
        const fadeElements = document.querySelectorAll('.fade-in');
        fadeElements.forEach((el, index) => {
            if(!el.style.getPropertyValue('--delay')) {
                el.style.animationDelay = `${index * 0.1}s`;
            }
        });
    }

});
