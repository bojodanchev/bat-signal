/**
 * THE BAT SIGNAL v2.1 - Gotham Command Center
 * Enhanced JavaScript for Master Bojo's dashboard
 */

// ============================================
// STATE
// ============================================
let batSignalActive = false;
let rainActive = false;
let soundActive = false;
let startTime = Date.now();
let selectedPriority = 'medium';

// Pomodoro state
let pomodoroTime = 25 * 60; // seconds
let pomodoroTotal = 25 * 60;
let pomodoroInterval = null;
let pomodoroRunning = false;

// ============================================
// TIME & DATE
// ============================================
function updateTime() {
    const now = new Date();
    
    // Main time (Sofia)
    const hours = now.toLocaleTimeString('en-GB', { 
        timeZone: 'Europe/Sofia',
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
    });
    const seconds = now.toLocaleTimeString('en-GB', { 
        timeZone: 'Europe/Sofia',
        second: '2-digit'
    }).split(':').pop();
    
    document.getElementById('currentTime').textContent = hours;
    document.getElementById('currentSeconds').textContent = seconds;
    
    // Date
    const dateStr = now.toLocaleDateString('en-US', {
        timeZone: 'Europe/Sofia',
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('currentDate').textContent = dateStr;
    
    // World clocks
    document.getElementById('nycTime').textContent = now.toLocaleTimeString('en-US', {
        timeZone: 'America/New_York',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    document.getElementById('lonTime').textContent = now.toLocaleTimeString('en-GB', {
        timeZone: 'Europe/London',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    
    document.getElementById('tyoTime').textContent = now.toLocaleTimeString('ja-JP', {
        timeZone: 'Asia/Tokyo',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
}

setInterval(updateTime, 1000);
updateTime();

// ============================================
// UPTIME
// ============================================
function updateUptime() {
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const hours = Math.floor(elapsed / 3600);
    const minutes = Math.floor((elapsed % 3600) / 60);
    const seconds = elapsed % 60;
    
    document.getElementById('uptime').textContent = 
        `Uptime: ${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

setInterval(updateUptime, 1000);
updateUptime();

// ============================================
// WEATHER
// ============================================
async function fetchWeather() {
    const weatherDisplay = document.getElementById('weatherDisplay');
    
    try {
        const response = await fetch('https://wttr.in/Sofia?format=j1');
        const data = await response.json();
        
        const current = data.current_condition[0];
        const temp = current.temp_C;
        const desc = current.weatherDesc[0].value;
        const humidity = current.humidity;
        const wind = current.windspeedKmph;
        const feelsLike = current.FeelsLikeC;
        
        const weatherIcons = {
            'Clear': '🌙',
            'Sunny': '☀️',
            'Partly cloudy': '⛅',
            'Partly Cloudy': '⛅',
            'Cloudy': '☁️',
            'Overcast': '☁️',
            'Mist': '🌫️',
            'Fog': '🌫️',
            'Light rain': '🌧️',
            'Light Rain': '🌧️',
            'Patchy rain possible': '🌦️',
            'Rain': '🌧️',
            'Moderate rain': '🌧️',
            'Heavy rain': '⛈️',
            'Thunderstorm': '⛈️',
            'Snow': '❄️',
            'Light snow': '🌨️'
        };
        
        const icon = weatherIcons[desc] || '🌙';
        
        weatherDisplay.innerHTML = `
            <div class="weather-main">
                <span class="weather-icon">${icon}</span>
                <span class="weather-temp">${temp}<span class="unit">°C</span></span>
            </div>
            <div class="weather-desc">${desc}</div>
            <div class="weather-details">
                <div class="weather-detail">
                    <span class="weather-detail-label">FEELS LIKE</span>
                    <span class="weather-detail-value">${feelsLike}°C</span>
                </div>
                <div class="weather-detail">
                    <span class="weather-detail-label">HUMIDITY</span>
                    <span class="weather-detail-value">${humidity}%</span>
                </div>
                <div class="weather-detail">
                    <span class="weather-detail-label">WIND</span>
                    <span class="weather-detail-value">${wind} km/h</span>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Weather fetch failed:', error);
        weatherDisplay.innerHTML = `
            <div class="weather-main">
                <span class="weather-icon">🌙</span>
                <span class="weather-temp">--<span class="unit">°C</span></span>
            </div>
            <div class="weather-desc">Weather data unavailable</div>
        `;
    }
}

fetchWeather();
setInterval(fetchWeather, 30 * 60 * 1000);

// ============================================
// POMODORO TIMER
// ============================================
function updatePomodoroDisplay() {
    const minutes = Math.floor(pomodoroTime / 60);
    const seconds = pomodoroTime % 60;
    document.getElementById('pomodoroTime').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    // Update progress ring
    const progress = document.getElementById('pomodoroProgress');
    const circumference = 2 * Math.PI * 45; // r=45
    const offset = circumference * (1 - pomodoroTime / pomodoroTotal);
    progress.style.strokeDasharray = circumference;
    progress.style.strokeDashoffset = offset;
}

function startPomodoro() {
    if (pomodoroRunning) return;
    
    pomodoroRunning = true;
    document.getElementById('pomodoroLabel').textContent = 'FOCUS';
    
    pomodoroInterval = setInterval(() => {
        pomodoroTime--;
        updatePomodoroDisplay();
        
        if (pomodoroTime <= 0) {
            clearInterval(pomodoroInterval);
            pomodoroRunning = false;
            document.getElementById('pomodoroLabel').textContent = 'COMPLETE';
            showNotification('⏰ FOCUS SESSION COMPLETE', 'Time for a break, Master.');
            
            // Play notification sound if available
            try {
                const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1xdH15eXx+goKDhIaJi42OkJKTlJWXl5mam5ydnp+goKGho6OjpKSkpaWmp6eoqKmpqqqqq6usrKytrq6ur6+wsLCxsbGysrOztLS0tbW2tra3t7e4uLi5ubm6urq7u7y8vL29vb6+vr+/v8DAwMHBwcLCwsPDw8TExMXFxcbGxsfHx8jIyMnJycrKysvLy8zMzM3Nzc7Ozs/Pz9DQ0NHR0dLS0tPT09TU1NXV1dbW1tfX19jY2NnZ2dra2tvb29zc3N3d3d7e3t/f3+Dg4OHh4eLi4uPj4+Tk5OXl5ebm5ufn5+jo6Onp6erq6uvr6+zs7O3t7e7u7u/v7/Dw8PHx8fLy8vPz8/T09PX19fb29vf39/j4+Pn5+fr6+vv7+/z8/P39/f7+/v///w==');
                audio.play();
            } catch (e) {}
        }
    }, 1000);
}

function pausePomodoro() {
    if (!pomodoroRunning) return;
    
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    document.getElementById('pomodoroLabel').textContent = 'PAUSED';
}

function resetPomodoro() {
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    pomodoroTime = pomodoroTotal;
    document.getElementById('pomodoroLabel').textContent = 'READY';
    updatePomodoroDisplay();
}

function setPomodoro(minutes) {
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    pomodoroTime = minutes * 60;
    pomodoroTotal = minutes * 60;
    document.getElementById('pomodoroLabel').textContent = 'READY';
    updatePomodoroDisplay();
    
    // Update active preset button
    document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

updatePomodoroDisplay();

// ============================================
// RAIN EFFECT
// ============================================
function createRain() {
    const container = document.getElementById('rainContainer');
    container.innerHTML = '';
    
    for (let i = 0; i < 100; i++) {
        const drop = document.createElement('div');
        drop.className = 'rain-drop';
        drop.style.left = Math.random() * 100 + '%';
        drop.style.animationDuration = (0.5 + Math.random() * 0.5) + 's';
        drop.style.animationDelay = Math.random() * 2 + 's';
        drop.style.opacity = 0.3 + Math.random() * 0.4;
        container.appendChild(drop);
    }
}

function toggleRain() {
    const container = document.getElementById('rainContainer');
    const btn = document.getElementById('rainToggle');
    
    rainActive = !rainActive;
    
    if (rainActive) {
        createRain();
        container.classList.add('active');
        btn.classList.add('active');
        btn.querySelector('.control-icon').textContent = '🌧️';
    } else {
        container.classList.remove('active');
        btn.classList.remove('active');
        btn.querySelector('.control-icon').textContent = '🌧️';
    }
}

// ============================================
// SOUND TOGGLE
// ============================================
function toggleSound() {
    const audio = document.getElementById('ambientAudio');
    const btn = document.getElementById('soundToggle');
    
    soundActive = !soundActive;
    
    if (soundActive) {
        audio.volume = 0.3;
        audio.play().catch(e => console.log('Audio autoplay blocked'));
        btn.classList.add('active');
        btn.querySelector('.control-icon').textContent = '🔊';
    } else {
        audio.pause();
        btn.classList.remove('active');
        btn.querySelector('.control-icon').textContent = '🔇';
    }
}

// ============================================
// LIGHTNING EFFECT
// ============================================
function triggerLightning() {
    const lightning = document.getElementById('lightning');
    lightning.classList.add('flash');
    
    setTimeout(() => {
        lightning.classList.remove('flash');
    }, 300);
}

// ============================================
// FLYING BATS
// ============================================
function spawnBats() {
    const container = document.getElementById('flyingBats');
    
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            const bat = document.createElement('div');
            bat.className = 'flying-bat';
            bat.textContent = '🦇';
            bat.style.top = (10 + Math.random() * 40) + '%';
            bat.style.left = '-50px';
            bat.style.animationDuration = (5 + Math.random() * 4) + 's';
            container.appendChild(bat);
            
            setTimeout(() => bat.remove(), 10000);
        }, i * 200);
    }
    
    showNotification('🦇 BATS RELEASED', 'The creatures of the night take flight.');
}

// ============================================
// BAT SIGNAL
// ============================================
function activateBatSignal() {
    const batSignal = document.getElementById('batSignal');
    const btn = document.getElementById('batSignalBtn');
    
    batSignalActive = !batSignalActive;
    
    if (batSignalActive) {
        batSignal.classList.add('active');
        btn.classList.add('active');
        showNotification('🦇 BAT SIGNAL ACTIVATED', 'The night sky illuminates...');
    } else {
        batSignal.classList.remove('active');
        btn.classList.remove('active');
        showNotification('🌙 BAT SIGNAL DEACTIVATED', 'Darkness returns to Gotham.');
    }
}

// ============================================
// SUMMON ALFRED MODAL
// ============================================
function summonAlfred() {
    document.getElementById('summonModal').classList.add('active');
    setTimeout(() => document.getElementById('summonMessage').focus(), 100);
}

function closeSummonModal() {
    document.getElementById('summonModal').classList.remove('active');
    document.getElementById('summonMessage').value = '';
}

function sendSummon() {
    const message = document.getElementById('summonMessage').value.trim();
    
    if (message) {
        const summons = JSON.parse(localStorage.getItem('batcave_summons') || '[]');
        summons.push({
            message,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('batcave_summons', JSON.stringify(summons));
        
        showNotification('📡 TRANSMISSION SENT', 'Alfred has received your message.');
        
        document.getElementById('alfredMessage').textContent = 
            `Received your command, Master: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}" I shall attend to it promptly.`;
        document.getElementById('messageTime').textContent = 'Just now';
    }
    
    closeSummonModal();
}

// ============================================
// MISSIONS
// ============================================
function loadMissions() {
    const missions = JSON.parse(localStorage.getItem('batcave_missions') || '[]');
    const missionsList = document.getElementById('missionsList');
    const missionCount = document.getElementById('missionCount');
    
    // Update count (only active missions)
    const activeCount = missions.filter(m => !m.completed).length;
    missionCount.textContent = activeCount;
    
    if (missions.length === 0) {
        missionsList.innerHTML = `
            <div class="mission-item" style="justify-content: center; opacity: 0.5;">
                <span class="mission-name">No active missions</span>
            </div>
        `;
        return;
    }
    
    missionsList.innerHTML = missions.map((mission, index) => `
        <div class="mission-item ${mission.completed ? 'completed' : ''}" onclick="toggleMission(${index})">
            <span class="mission-status ${mission.completed ? 'status-complete' : (mission.priority === 'high' ? 'status-active' : 'status-pending')}"></span>
            <span class="mission-name">${escapeHtml(mission.name)}</span>
            <span class="mission-priority priority-${mission.completed ? 'done' : mission.priority}">${mission.completed ? 'DONE' : mission.priority.toUpperCase()}</span>
            <button class="mission-delete" onclick="event.stopPropagation(); deleteMission(${index})" title="Delete">✕</button>
        </div>
    `).join('');
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function addMission() {
    document.getElementById('missionModal').classList.add('active');
    setTimeout(() => document.getElementById('missionName').focus(), 100);
}

function closeMissionModal() {
    document.getElementById('missionModal').classList.remove('active');
    document.getElementById('missionName').value = '';
    selectedPriority = 'medium';
    updatePriorityButtons();
}

function selectPriority(priority) {
    selectedPriority = priority;
    updatePriorityButtons();
}

function updatePriorityButtons() {
    document.querySelectorAll('.priority-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.classList.contains(selectedPriority)) {
            btn.classList.add('active');
        }
    });
}

function saveMission() {
    const name = document.getElementById('missionName').value.trim();
    
    if (name) {
        const missions = JSON.parse(localStorage.getItem('batcave_missions') || '[]');
        missions.unshift({
            name,
            priority: selectedPriority,
            completed: false,
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('batcave_missions', JSON.stringify(missions));
        
        showNotification('📋 MISSION LOGGED', `New objective: ${name}`);
        loadMissions();
    }
    
    closeMissionModal();
}

function toggleMission(index) {
    const missions = JSON.parse(localStorage.getItem('batcave_missions') || '[]');
    if (missions[index]) {
        missions[index].completed = !missions[index].completed;
        localStorage.setItem('batcave_missions', JSON.stringify(missions));
        loadMissions();
        
        if (missions[index].completed) {
            showNotification('✅ MISSION COMPLETE', missions[index].name);
        }
    }
}

function deleteMission(index) {
    const missions = JSON.parse(localStorage.getItem('batcave_missions') || '[]');
    if (missions[index]) {
        const name = missions[index].name;
        missions.splice(index, 1);
        localStorage.setItem('batcave_missions', JSON.stringify(missions));
        loadMissions();
        showNotification('🗑️ MISSION DELETED', name);
    }
}

// ============================================
// GITHUB ACTIVITY
// ============================================
async function fetchGitHubActivity() {
    const display = document.getElementById('githubDisplay');
    
    try {
        const response = await fetch('https://api.github.com/users/bojodanchev/events/public?per_page=5');
        const events = await response.json();
        
        if (!Array.isArray(events) || events.length === 0) {
            throw new Error('No events');
        }
        
        const eventIcons = {
            'PushEvent': '📤',
            'CreateEvent': '✨',
            'DeleteEvent': '🗑️',
            'IssuesEvent': '📋',
            'PullRequestEvent': '🔀',
            'IssueCommentEvent': '💬',
            'WatchEvent': '⭐',
            'ForkEvent': '🍴',
            'ReleaseEvent': '🚀'
        };
        
        const recentEvents = events.slice(0, 4).map(event => {
            const icon = eventIcons[event.type] || '📁';
            const repo = event.repo.name.split('/')[1];
            const time = getRelativeTime(new Date(event.created_at));
            let action = event.type.replace('Event', '');
            
            if (event.type === 'PushEvent') {
                const commits = event.payload.commits?.length || 0;
                action = `${commits} commit${commits > 1 ? 's' : ''}`;
            }
            
            return `
                <div class="github-stat">
                    <span class="github-stat-icon">${icon}</span>
                    <div class="github-stat-info">
                        <span class="github-stat-label">${repo}</span>
                        <span class="github-stat-value">${action}</span>
                    </div>
                    <span class="github-time">${time}</span>
                </div>
            `;
        }).join('');
        
        display.innerHTML = `<div class="github-stats">${recentEvents}</div>`;
    } catch (error) {
        console.error('GitHub fetch failed:', error);
        display.innerHTML = `
            <div class="github-stats">
                <div class="github-stat">
                    <span class="github-stat-icon">📂</span>
                    <div class="github-stat-info">
                        <span class="github-stat-label">Bat-Files</span>
                        <span class="github-stat-value">Private Mode</span>
                    </div>
                </div>
            </div>
        `;
    }
}

function getRelativeTime(date) {
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    
    if (diff < 60) return 'now';
    if (diff < 3600) return Math.floor(diff / 60) + 'm';
    if (diff < 86400) return Math.floor(diff / 3600) + 'h';
    return Math.floor(diff / 86400) + 'd';
}

fetchGitHubActivity();
setInterval(fetchGitHubActivity, 5 * 60 * 1000);

// ============================================
// ALFRED QUOTES
// ============================================
const alfredQuotes = [
    "Why do we fall, sir? So that we can learn to pick ourselves up.",
    "Some men just want to watch the world burn.",
    "Endure, Master. Take it.",
    "I won't bury you. I've buried enough members of the Wayne family.",
    "Know your limits, Master.",
    "I have no wish to fill my few remaining years grieving for the loss of old friends.",
    "Perhaps the knife was too slow.",
    "You taught me the value of a good education, sir.",
    "Even in these trying times, a man must maintain standards.",
    "I trust when you're finished, you'll return to the cave and prepare for tonight.",
    "Shall I prepare the usual, sir?",
    "One thing I've learned about the Batman: he always comes back.",
    "The city needs Bruce Wayne, sir. Not just the Batman.",
    "I've sewn you up, I've set your bones, but I won't bury you.",
    "Your quarry awaits, sir."
];

function showRandomQuote() {
    const quote = alfredQuotes[Math.floor(Math.random() * alfredQuotes.length)];
    document.getElementById('quoteText').textContent = quote;
}

showRandomQuote();
setInterval(showRandomQuote, 60000);

// ============================================
// NOTIFICATIONS
// ============================================
function showNotification(title, message) {
    const container = document.getElementById('notificationsContainer');
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <div class="notification-icon">🦇</div>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
    `;
    
    container.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('removing');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================
document.addEventListener('keydown', (e) => {
    // ESC to close modals
    if (e.key === 'Escape') {
        closeSummonModal();
        closeMissionModal();
    }
    
    // Cmd/Ctrl + B for Bat Signal
    if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
        e.preventDefault();
        activateBatSignal();
    }
    
    // Cmd/Ctrl + S for Summon Alfred
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        summonAlfred();
    }
    
    // Cmd/Ctrl + M for new Mission
    if ((e.ctrlKey || e.metaKey) && e.key === 'm') {
        e.preventDefault();
        addMission();
    }
    
    // Cmd/Ctrl + L for Lightning
    if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
        e.preventDefault();
        triggerLightning();
    }
    
    // Enter to submit modals
    if (e.key === 'Enter' && !e.shiftKey) {
        if (document.getElementById('summonModal').classList.contains('active')) {
            e.preventDefault();
            sendSummon();
        }
        if (document.getElementById('missionModal').classList.contains('active')) {
            e.preventDefault();
            saveMission();
        }
    }
});

// ============================================
// MODAL BACKDROP CLOSE
// ============================================
document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
    backdrop.addEventListener('click', () => {
        closeSummonModal();
        closeMissionModal();
    });
});

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    loadMissions();
    updatePriorityButtons();
    
    // Welcome notification
    setTimeout(() => {
        showNotification('🦇 BATCAVE ONLINE', 'Welcome back, Master Bojo.');
    }, 1000);
    
    // Card entrance animations
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        setTimeout(() => {
            card.style.transition = 'all 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, 100 + index * 80);
    });
});

// ============================================
// CONSOLE EASTER EGG
// ============================================
console.log(`
%c🦇 THE BAT SIGNAL v2.1 🦇
%c━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Gotham Command Center
Built by Alfred for Master Bojo

Keyboard Shortcuts:
  ⌘/Ctrl + B  →  Toggle Bat Signal
  ⌘/Ctrl + S  →  Summon Alfred
  ⌘/Ctrl + M  →  New Mission
  ⌘/Ctrl + L  →  Lightning Strike
  ESC         →  Close Modals
  Enter       →  Submit Modal

"The night is darkest just before the dawn."

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`, 'font-size: 20px; color: #ffd700; font-weight: bold;', 'color: #8a8a9a;');
