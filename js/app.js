// Settings panel toggle
function toggleSettings() {
    const panel = document.getElementById('settingsPanel');
    panel.classList.toggle('open');
}

function openSettings() {
    document.getElementById('settingsPanel').classList.add('open');
}

// Google Sheets Integration
let sheetsConfig = JSON.parse(localStorage.getItem('sheetsConfig') || 'null');
let autoSyncInterval = null;

async function connectGoogleSheets() {
    const sheetId = document.getElementById('sheetId').value.trim();
    const scriptUrl = document.getElementById('scriptUrl').value.trim();

    if (!sheetId) {
        alert('Please enter a Sheet ID!');
        return;
    }

    try {
        const testUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/edit`;

        sheetsConfig = {
            sheetId: sheetId,
            scriptUrl: scriptUrl || null,
            connected: true,
            lastSync: null
        };

        localStorage.setItem('sheetsConfig', JSON.stringify(sheetsConfig));

        document.getElementById('sheetsSetup').style.display = 'none';
        document.getElementById('sheetsConnected').style.display = 'block';
        document.getElementById('syncStatus').textContent = '✅ Connected';
        document.getElementById('syncStatus').style.color = '#7A9B76';
        document.getElementById('syncDetails').textContent = 'Last synced: Just now';
        document.getElementById('sheetLink').href = testUrl;

        if (scriptUrl) {
            document.getElementById('autoSyncStatus').textContent = '✅ Enabled';
            document.getElementById('autoSyncNote').textContent = 'Changes sync automatically every 30 seconds';
            startAutoSync();
        } else {
            document.getElementById('autoSyncStatus').textContent = '⚠️ Manual only';
            document.getElementById('autoSyncNote').innerHTML = 'Add Apps Script URL above for auto-sync. <a href="#" onclick="document.getElementById(\'sheetsSetup\').style.display=\'block\'; document.getElementById(\'sheetsConnected\').style.display=\'none\'; return false;" style="color: var(--dark-crust); text-decoration: underline;">Edit connection</a>';
        }

        await syncNow();

        const message = scriptUrl
            ? 'Connected successfully with Apps Script! Full sync enabled.'
            : 'Connected successfully! Data saves to your sheet ID. Add Apps Script URL for cross-device sync.';
        alert(message);
    } catch (error) {
        alert('Error connecting: ' + error.message);
    }
}

async function testConnection() {
    const sheetId = document.getElementById('sheetId').value.trim();
    const scriptUrl = document.getElementById('scriptUrl').value.trim();

    if (!sheetId) {
        alert('Please enter a Sheet ID!');
        return;
    }

    const testUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/edit`;
    console.log('Testing sheet access...');
    window.open(testUrl, '_blank');

    let message = '✅ Sheet opened in new tab!\n\n';

    if (scriptUrl) {
        console.log('Testing Apps Script connection...');
        message += 'Testing Apps Script URL...\n';

        try {
            await fetch(scriptUrl, {
                method: 'GET',
                mode: 'no-cors'
            });

            message += '✅ Apps Script URL is reachable\n\n';
            message += '⚠️ Note: Due to CORS, we can\'t verify if it\'s working 100%.\n';
            message += 'After connecting, check your Google Sheet to see if data appears.\n\n';
            message += 'Common issues:\n';
            message += '• Make sure "Who has access" is set to "Anyone"\n';
            message += '• URL should end with /exec (not /dev)\n';
            message += '• You may need to redeploy after changing permissions';

        } catch (error) {
            message += '❌ Cannot reach Apps Script URL\n\n';
            message += 'Possible issues:\n';
            message += '• Wrong URL (should end with /exec)\n';
            message += '• Apps Script not deployed as Web App\n';
            message += '• "Who has access" not set to "Anyone"\n\n';
            message += 'Check the setup guide for deployment instructions.';
        }
    } else {
        message += '⚠️ No Apps Script URL provided\n';
        message += 'You can still connect, but sync will be manual only.';
    }

    alert(message);
}

function disconnectSheets() {
    if (confirm('Disconnect from Google Sheets? Your local data will remain, but won\'t sync anymore.')) {
        sheetsConfig = null;
        localStorage.removeItem('sheetsConfig');

        if (autoSyncInterval) {
            clearInterval(autoSyncInterval);
            autoSyncInterval = null;
        }

        document.getElementById('sheetsSetup').style.display = 'block';
        document.getElementById('sheetsConnected').style.display = 'none';
        document.getElementById('syncStatus').textContent = 'Not connected';
        document.getElementById('syncStatus').style.color = '';
        document.getElementById('syncDetails').textContent = 'Connect your Google Sheet to enable sync';
        document.getElementById('sheetId').value = '';
        document.getElementById('scriptUrl').value = '';
    }
}

function editConnection() {
    if (sheetsConfig) {
        document.getElementById('sheetId').value = sheetsConfig.sheetId || '';
        document.getElementById('scriptUrl').value = sheetsConfig.scriptUrl || '';
    }

    document.getElementById('sheetsSetup').style.display = 'block';
    document.getElementById('sheetsConnected').style.display = 'none';
    document.getElementById('syncStatus').textContent = 'Editing connection';
    document.getElementById('syncStatus').style.color = '#D97642';
    document.getElementById('syncDetails').textContent = 'Update your connection details below';
}

// Safe element helper — prevents null errors when auto-sync updates hidden UI
function setElText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}
function setElHTML(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
}

async function syncNow() {
    if (!sheetsConfig) {
        alert('Please connect to Google Sheets first!');
        return;
    }

    if (!sheetsConfig.scriptUrl) {
        setElHTML('syncDetails', `<span style="color:#D97642;">⚠️ Add an Apps Script URL in Settings for full sync</span>`);
        return;
    }

    try {
        await pushToSheet();
        await pullFromSheet();

        sheetsConfig.lastSync = new Date().toISOString();
        localStorage.setItem('sheetsConfig', JSON.stringify(sheetsConfig));
        setElText('syncDetails', `Last synced: ${new Date().toLocaleTimeString()}`);

        const syncButton = document.querySelector('button[onclick="syncNow()"]');
        if (syncButton) {
            const orig = syncButton.textContent;
            syncButton.textContent = '✅ Synced!';
            syncButton.style.background = '#7A9B76';
            setTimeout(() => { syncButton.textContent = orig; syncButton.style.background = ''; }, 2000);
        }
    } catch (error) {
        console.error('Sync error:', error);
        setElHTML('syncDetails', `Last attempted: ${new Date().toLocaleTimeString()} <span style="color:#D97642;">⚠️ Sync failed</span>`);
    }
}

async function pushToSheet() {
    if (!sheetsConfig?.scriptUrl) return;

    const nameInput = document.getElementById('starterName');
    const data = {
        starterName: localStorage.getItem('starterName') || (nameInput ? nameInput.value.trim() : null) || null,
        startDate: localStorage.getItem(STORAGE_KEYS.startDate),
        feedings: feedings,
        activities: activities,
        reminders: loadReminders(),
        lastUpdated: new Date().toISOString()
    };

    console.log('[push] starterName =', data.starterName, '| startDate =', data.startDate);

    await fetch(sheetsConfig.scriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(data),
        mode: 'no-cors',
        redirect: 'follow'
    });
}

async function pullFromSheet() {
    if (!sheetsConfig?.scriptUrl) return;

    const response = await fetch(sheetsConfig.scriptUrl, { method: 'GET', mode: 'cors' });
    if (!response.ok) throw new Error('Failed to fetch from Apps Script');

    const data = await response.json();

    const pulledName = data.starterName;
    console.log('[pull] starterName =', pulledName);
    if (pulledName && pulledName !== 'Unnamed Starter') localStorage.setItem('starterName', pulledName);
    if (data.startDate)   localStorage.setItem(STORAGE_KEYS.startDate, data.startDate);
    if (data.feedings?.length)  { feedings   = data.feedings;   localStorage.setItem(STORAGE_KEYS.feedings,  JSON.stringify(feedings)); }
    if (data.activities?.length){ activities = data.activities; localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities)); }
    if (data.reminders)         { saveReminders(data.reminders); }

    console.log('Data pulled from Google Sheets');

    displayFeedingLog();
    displayActivityLog();
    updateDayTracker();
    renderInlineReminders();
}

function startAutoSync() {
    if (!sheetsConfig?.scriptUrl) return;
    pullFromSheet().catch(err => console.warn('Initial pull failed:', err));
}

function markLocalUpdate() { pushToSheet(); }

// Storage keys
const STORAGE_KEYS = {
    startDate: 'starterStartDate',
    feedings: 'starterFeedings',
    activities: 'starterActivities',
    reminders: 'starterReminders'
};

// Activity log
let activities = JSON.parse(localStorage.getItem(STORAGE_KEYS.activities) || '[]');

function logActivity() {
    const type = document.getElementById('activityType').value;
    const note = document.getElementById('quickNote').value.trim();

    if (!note) {
        alert('Please enter a note!');
        return;
    }

    const activity = {
        type: type,
        note: note,
        timestamp: new Date().toISOString()
    };

    activities.unshift(activity);
    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
    markLocalUpdate();
    displayActivityLog();

    document.getElementById('quickNote').value = '';
    document.getElementById('activityType').value = 'observation';
}

function displayActivityLog() {
    const logEl = document.getElementById('activityLog');

    if (activities.length === 0) {
        logEl.innerHTML = '<p style="color: var(--crust); text-align: center;">No activities logged yet.</p>';
        return;
    }

    const typeEmoji = {
        observation: '👀',
        feeding: '🍽️',
        milestone: '🎉',
        issue: '⚠️',
        success: '✅'
    };

    const typeColor = {
        observation: '#888',
        feeding: 'var(--crust)',
        milestone: 'var(--active)',
        issue: '#D97642',
        success: '#7A9B76'
    };

    logEl.innerHTML = activities.map(a => {
        const date = new Date(a.timestamp);
        return `
            <div class="log-entry" style="border-left-color: ${typeColor[a.type]}">
                <strong style="color: ${typeColor[a.type]}">${typeEmoji[a.type]} ${a.type.charAt(0).toUpperCase() + a.type.slice(1)}</strong><br>
                <span style="font-size: 0.85rem; color: #888;">${date.toLocaleString()}</span><br>
                <em>${a.note}</em>
            </div>
        `;
    }).join('');
}

function downloadActivityLog() {
    if (activities.length === 0) {
        alert('No activities to download!');
        return;
    }

    const text = activities.map(a => {
        const date = new Date(a.timestamp);
        return `[${date.toLocaleString()}] ${a.type.toUpperCase()}: ${a.note}`;
    }).join('\n\n');

    downloadTextFile('sourdough-activity-log.txt', text);
}

function downloadFeedingLog() {
    if (feedings.length === 0) {
        alert('No feedings to download!');
        return;
    }

    const text = feedings.map(f => {
        const ratio = `1:${Math.round(f.flour/f.starter)}:${Math.round(f.water/f.starter)}`;
        return `[${f.time.toLocaleString()}]
Ratio: ${ratio}
Amounts: ${f.starter}g starter + ${f.flour}g flour + ${f.water}g water
Notes: ${f.observations || 'None'}`;
    }).join('\n\n---\n\n');

    downloadTextFile('sourdough-feeding-log.txt', text);
}

// Backup and restore
function downloadBackup() {
    const data = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        starterName: localStorage.getItem('starterName'),
        startDate: localStorage.getItem(STORAGE_KEYS.startDate),
        feedings: feedings,
        activities: activities,
        reminders: JSON.parse(localStorage.getItem(STORAGE_KEYS.reminders) || '[]')
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sourdough-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function restoreBackup(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);

            if (confirm('This will overwrite your current data. Continue?')) {
                if (data.starterName) localStorage.setItem('starterName', data.starterName);
                if (data.startDate) localStorage.setItem(STORAGE_KEYS.startDate, data.startDate);
                if (data.feedings) {
                    feedings = data.feedings;
                    localStorage.setItem(STORAGE_KEYS.feedings, JSON.stringify(feedings));
                }
                if (data.activities) {
                    activities = data.activities;
                    localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
                }
                if (data.reminders) {
                    localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(data.reminders));
                }

                alert('Backup restored successfully!');
                location.reload();
            }
        } catch (err) {
            alert('Error reading backup file: ' + err.message);
        }
    };
    reader.readAsText(file);
}

function downloadTextFile(filename, text) {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

// Notification system
let notificationsEnabled = false;

const FEEDING_DAYS = [8, 10, 12, 14];

const DAY_LABELS = {
    8:  'Day 8 — First Feeding',
    10: 'Day 10 — Second Feeding',
    12: 'Day 12 — Third Feeding',
    14: 'Day 14 — Bake Day!'
};

const DAY_MESSAGES = {
    8:  'Day 8: Time for your first feeding! Discard half and add 113g flour + 113g water.',
    10: 'Day 10: Second feeding time! Discard half and add 113g flour + 113g water.',
    12: 'Day 12: Third feeding time! Discard half and add 113g flour + 113g water.',
    14: 'Day 14: Your starter should be ready to bake! Test it and give it a final feeding.'
};

function loadReminders() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.reminders) || '[]');
}

function saveReminders(reminders) {
    localStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminders));
}

function getReminderForDay(day) {
    return loadReminders().find(r => r.day === day) || null;
}

function reminderStatus(reminder) {
    if (!reminder) return null;
    const now = new Date();
    if (reminder.completed) return 'completed';
    if (!reminder.enabled) return 'disabled';
    if (new Date(reminder.time) < now) return 'missed';
    return 'scheduled';
}

function statusBadge(status) {
    const map = {
        completed: { label: '✅ Completed', color: '#7A9B76', bg: '#E8F8E8' },
        missed:    { label: '⚠️ Missed',    color: '#D97642', bg: '#FDF3EE' },
        scheduled: { label: '🔔 Scheduled', color: '#8B6F47', bg: '#FFF9E6' },
        disabled:  { label: '⏸ Disabled',   color: '#888',    bg: '#F0F0F0' }
    };
    const s = map[status] || map.disabled;
    return `<span class="reminder-status" style="background:${s.bg}; color:${s.color};">${s.label}</span>`;
}

function scheduleAllReminders() {
    const startDate = localStorage.getItem(STORAGE_KEYS.startDate);
    if (!startDate) return;

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);

    const existing = loadReminders();

    const updated = FEEDING_DAYS.map(day => {
        const prev = existing.find(r => r.day === day);
        const feedDate = new Date(start);
        feedDate.setDate(start.getDate() + (day - 1));
        feedDate.setHours(9, 0, 0, 0);

        return {
            day,
            time: prev ? prev.time : feedDate.toISOString(),
            enabled: prev ? prev.enabled : true,
            completed: prev ? prev.completed : false,
            message: DAY_MESSAGES[day]
        };
    });

    saveReminders(updated);
    scheduleNotifications(updated);
    renderInlineReminders();
}

function scheduleNotifications(reminders) {
    if (Notification.permission !== 'granted') return;
    const now = new Date();
    reminders.forEach(r => {
        if (!r.enabled || r.completed) return;
        const t = new Date(r.time);
        if (t > now) {
            setTimeout(() => {
                if (Notification.permission === 'granted') {
                    new Notification('🥖 Sourdough Starter Reminder', {
                        body: r.message,
                        requireInteraction: true
                    });
                }
            }, t - now);
        }
    });
}

function toggleReminder(day) {
    const reminders = loadReminders();
    const r = reminders.find(r => r.day === day);
    if (r) r.enabled = !r.enabled;
    saveReminders(reminders);
    scheduleNotifications(reminders);
    renderInlineReminders();
    pushToSheet();
}

function markComplete(day) {
    const reminders = loadReminders();
    const r = reminders.find(r => r.day === day);
    if (r) r.completed = !r.completed;
    saveReminders(reminders);
    renderInlineReminders();
    pushToSheet();
}

function updateReminderTime(day) {
    const input = document.getElementById(`timeInput_${day}`);
    if (!input || !input.value) return;
    const reminders = loadReminders();
    const r = reminders.find(r => r.day === day);
    if (r) r.time = new Date(input.value).toISOString();
    saveReminders(reminders);
    scheduleNotifications(reminders);
    renderInlineReminders();
    pushToSheet();
}

function toDatetimeLocal(isoString) {
    const d = new Date(isoString);
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function renderInlineReminders() {
    const reminders = loadReminders();
    const notifGranted = Notification.permission === 'granted';

    FEEDING_DAYS.forEach(day => {
        const el = document.getElementById(`reminderWidget_${day}`);
        if (!el) return;

        // Notifications not enabled yet — show a prompt
        if (!notifGranted) {
            el.innerHTML = `<div class="inline-reminder-prompt">🔔 <a onclick="openSettings()">Enable notifications</a> in Settings to get a reminder for this step.</div>`;
            return;
        }

        const r = reminders.find(r => r.day === day);
        if (!r) return;

        const status = reminderStatus(r);
        const statusClass = status === 'completed' ? 'is-completed' : status === 'missed' ? 'is-missed' : status === 'disabled' ? 'is-disabled' : '';

        const timeLabel = new Date(r.time).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
        const toggleLabel = r.enabled ? 'Disable' : 'Enable';
        const toggleStyle = r.enabled ? 'background:#D97642;' : 'background:#7A9B76;';
        const completeLabel = r.completed ? 'Unmark' : '✓ Done';
        const completeStyle = r.completed ? 'background:#888;' : 'background:#7A9B76;';

        el.innerHTML = `
            <div class="inline-reminder ${statusClass}">
                <span class="inline-reminder-time">🔔 ${timeLabel}</span>
                ${statusBadge(status)}
                <input type="datetime-local" id="timeInput_${day}" value="${toDatetimeLocal(r.time)}" ${r.completed ? 'disabled' : ''} style="flex:0 0 auto; width:auto; min-width:160px; margin-bottom:0; padding:6px 10px; font-size:0.82rem;" />
                <button class="btn-sm" onclick="updateReminderTime(${day})" ${r.completed ? 'disabled' : ''} style="padding:6px 10px;">Save</button>
                <button class="btn-sm" onclick="toggleReminder(${day})" ${r.completed ? 'disabled' : ''} style="${toggleStyle} padding:6px 10px;">${toggleLabel}</button>
                <button class="btn-sm" onclick="markComplete(${day})" style="${completeStyle} padding:6px 10px;">${completeLabel}</button>
            </div>`;
    });
}

async function enableNotifications() {
    if (!('Notification' in window)) {
        alert('Your browser doesn\'t support notifications. Try Chrome, Firefox, or Safari.');
        return;
    }

    const permission = await Notification.requestPermission();

    if (permission === 'granted') {
        notificationsEnabled = true;
        document.getElementById('notifStatus').textContent = '✅ Enabled';
        document.getElementById('notifStatus').style.color = '#7A9B76';
        document.getElementById('enableNotifBtn').style.display = 'none';

        new Notification('🥖 Sourdough Companion', {
            body: 'Reminders enabled! Your feeding schedule is ready.',
        });

        scheduleAllReminders();
    } else {
        alert('Please allow notifications to use reminders.');
    }
}

function checkReminders() {
    const reminders = loadReminders();
    scheduleNotifications(reminders);
}

// Day tracker
const daySchedule = {
    1: {
        status: "Initial Mix",
        action: "Mix 113g (4oz) filtered water + 113g (4oz) flour. Stir well, scrape down sides, wipe clean with paper towel. Cover loosely and rest at room temp.",
        next: "Wait for liquid (hooch) to gather on top - this could happen anywhere from Day 4-7. Check daily!"
    },
    2: { status: "Waiting Period", action: "No action needed today. Just observe. You're looking for liquid to gather on top.", next: "Keep waiting for hooch to appear (likely Day 6-8)" },
    3: { status: "Waiting Period", action: "No action needed today. Just observe. You're looking for liquid to gather on top.", next: "Keep waiting for hooch to appear (likely Day 6-8)" },
    4: { status: "Waiting Period", action: "No action needed today. Just observe. You're looking for liquid to gather on top.", next: "Keep waiting for hooch to appear (likely Day 6-8)" },
    5: { status: "Waiting Period", action: "No action needed today. Just observe. You're looking for liquid to gather on top.", next: "Keep waiting for hooch to appear (likely Day 6-8)" },
    6: { status: "Waiting Period", action: "No action needed today. Just observe. You're looking for liquid to gather on top.", next: "Keep waiting for hooch to appear (likely Day 7-8)" },
    7: { status: "Waiting Period", action: "No action needed today. Liquid should be gathering on top soon! When you see it, proceed to Day 8 feeding.", next: "First feeding on Day 8 (or when hooch appears)" },
    8: {
        status: "First Feeding! 🎉",
        action: "Stir well and discard at least half. Add 113g (4oz) water + 113g (4oz) flour. Stir well, cover loosely, rest 2 days.",
        next: "Second feeding on Day 10"
    },
    9: { status: "Resting After First Feed", action: "No action needed. Let it rest and develop.", next: "Second feeding tomorrow (Day 10)" },
    10: {
        status: "Second Feeding",
        action: "Stir well and discard at least half. Add 113g (4oz) water + 113g (4oz) flour. Stir well, cover loosely, rest 2 days.",
        next: "Third feeding on Day 12"
    },
    11: { status: "Resting After Second Feed", action: "No action needed. Let it rest and develop.", next: "Third feeding tomorrow (Day 12)" },
    12: {
        status: "Third Feeding",
        action: "Stir well and discard at least half. Add 113g (4oz) water + 113g (4oz) flour. Stir well, cover loosely, rest 2 days.",
        next: "Fourth feeding and first bake on Day 14!"
    },
    13: { status: "Resting After Third Feed", action: "No action needed. Let it rest and develop. Almost ready!", next: "Fourth feeding and bake test tomorrow (Day 14)!" },
    14: {
        status: "Ready to Bake! 🥖",
        action: "Test your starter by making dough - if it doubles in 24 hours, you're ready! Give remaining starter a feeding (57g water + 57g flour), let it bubble, then refrigerate.",
        next: "Your starter is mature! Move to weekly maintenance in the fridge."
    }
};

function saveStarterName(value) {
    const trimmed = value.trim();
    if (trimmed) {
        localStorage.setItem('starterName', trimmed);
    } else {
        localStorage.removeItem('starterName');
    }
}

function setStartDate() {
    const dateInput = document.getElementById('startDate');
    const nameInput = document.getElementById('starterName');

    if (!dateInput.value) {
        alert('Please select a start date!');
        return;
    }

    localStorage.setItem('starterStartDate', dateInput.value);
    saveStarterName(nameInput.value);

    updateDayTracker();
    scheduleAllReminders();
    document.getElementById('progressTracker').style.display = 'block';
    syncNow();
}

function clearStartDate() {
    localStorage.removeItem('starterStartDate');
    localStorage.removeItem('starterName');
    document.getElementById('progressTracker').style.display = 'none';
    document.getElementById('startDate').value = '';
    document.getElementById('starterName').value = '';
}

function updateDayTracker() {
    const startDate = localStorage.getItem('starterStartDate');
    if (!startDate) return;

    const starterName = localStorage.getItem('starterName');

    const nameDisplay = document.getElementById('starterNameDisplay');
    if (starterName) {
        nameDisplay.textContent = `"${starterName}"`;
        nameDisplay.style.display = 'block';
    } else {
        nameDisplay.style.display = 'none';
    }

    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysDiff = Math.floor((today - start) / (1000 * 60 * 60 * 24)) + 1;
    const currentDay = Math.max(1, Math.min(daysDiff, 14));

    const dayInfo = daySchedule[currentDay];

    document.getElementById('currentDay').textContent = `Day ${currentDay}`;
    document.getElementById('dayStatus').textContent = dayInfo.status;
    document.getElementById('actionDescription').textContent = dayInfo.action;
    document.getElementById('nextMilestone').textContent = dayInfo.next;

    const progress = ((currentDay - 1) / 13) * 100;
    document.getElementById('progressBar').style.width = progress + '%';
    document.getElementById('progressPercent').textContent = Math.round(progress) + '% Complete';

    if (currentDay > 14) {
        document.getElementById('currentDay').textContent = 'Complete! ✅';
        document.getElementById('dayStatus').textContent = 'Your starter is mature';
        document.getElementById('todayAction').textContent = 'Maintenance Mode:';
        document.getElementById('actionDescription').textContent = 'Feed only when low on starter. Keep refrigerated and stir hooch back in before using.';
        document.getElementById('nextMilestone').textContent = 'Check out the Feed & Maintain tab for ongoing care!';
        document.getElementById('progressBar').style.width = '100%';
        document.getElementById('progressPercent').textContent = '100% Complete';
    }
}

// Page load
window.addEventListener('DOMContentLoaded', () => {
    if (sheetsConfig && sheetsConfig.connected) {
        document.getElementById('sheetsSetup').style.display = 'none';
        document.getElementById('sheetsConnected').style.display = 'block';
        document.getElementById('syncStatus').textContent = '✅ Connected';
        document.getElementById('syncStatus').style.color = '#7A9B76';
        document.getElementById('sheetId').value = sheetsConfig.sheetId;

        const sheetUrl = `https://docs.google.com/spreadsheets/d/${sheetsConfig.sheetId}/edit`;
        document.getElementById('sheetLink').href = sheetUrl;

        if (sheetsConfig.lastSync) {
            const lastSync = new Date(sheetsConfig.lastSync);
            document.getElementById('syncDetails').textContent = `Last synced: ${lastSync.toLocaleString()}`;
        }

        startAutoSync();
    }

    if ('Notification' in window && Notification.permission === 'granted') {
        notificationsEnabled = true;
        document.getElementById('notifStatus').textContent = '✅ Enabled';
        document.getElementById('notifStatus').style.color = '#7A9B76';
        document.getElementById('enableNotifBtn').style.display = 'none';
        checkReminders();
    }

    renderInlineReminders();

    displayActivityLog();

    const startDate = localStorage.getItem('starterStartDate');
    const starterName = localStorage.getItem('starterName');

    if (startDate) {
        document.getElementById('startDate').value = startDate.slice(0, 10);
        document.getElementById('progressTracker').style.display = 'block';
        updateDayTracker();
        setInterval(updateDayTracker, 60000);
    }

    if (starterName) {
        document.getElementById('starterName').value = starterName;
    }

    displayFeedingLog();
});

// Tab switching
function switchTab(tabName, clickedButton) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.content').forEach(content => content.classList.remove('active'));

    if (clickedButton) {
        clickedButton.classList.add('active');
    } else {
        document.querySelectorAll('.tab').forEach(tab => {
            if (tab.getAttribute('onclick').includes(`'${tabName}'`)) {
                tab.classList.add('active');
            }
        });
    }

    document.getElementById(tabName).classList.add('active');
}

// Feeding log
let feedings = JSON.parse(localStorage.getItem(STORAGE_KEYS.feedings) || '[]');
feedings = feedings.map(f => ({ ...f, time: new Date(f.time) }));

function logFeeding() {
    const time = document.getElementById('feedTime').value;
    const starter = document.getElementById('starterAmount').value;
    const flour = document.getElementById('flourAmount').value;
    const water = document.getElementById('waterAmount').value;
    const obs = document.getElementById('observations').value;

    if (!time || !starter || !flour || !water) {
        alert('Please fill in all required fields!');
        return;
    }

    const feeding = {
        time: new Date(time),
        starter: parseInt(starter),
        flour: parseInt(flour),
        water: parseInt(water),
        observations: obs
    };

    feedings.unshift(feeding);
    localStorage.setItem(STORAGE_KEYS.feedings, JSON.stringify(feedings));
    markLocalUpdate();
    displayFeedingLog();

    document.getElementById('feedTime').value = '';
    document.getElementById('starterAmount').value = '';
    document.getElementById('flourAmount').value = '';
    document.getElementById('waterAmount').value = '';
    document.getElementById('observations').value = '';
}

function displayFeedingLog() {
    const logEl = document.getElementById('feedingLog');

    if (feedings.length === 0) {
        logEl.innerHTML = '<p style="color: var(--crust); text-align: center;">No feedings logged yet. Start tracking above!</p>';
        return;
    }

    logEl.innerHTML = feedings.map(f => {
        const ratio = `1:${Math.round(f.flour/f.starter)}:${Math.round(f.water/f.starter)}`;
        return `
            <div class="log-entry">
                <strong>${new Date(f.time).toLocaleString()}</strong> - Ratio: ${ratio}<br>
                ${f.starter}g starter + ${f.flour}g flour + ${f.water}g water<br>
                ${f.observations ? `<em>${f.observations}</em>` : ''}
            </div>
        `;
    }).join('');
}

// Schedule calculator
function calculateSchedule() {
    const bakeTime = new Date(document.getElementById('bakeTime').value);
    const peakHours = parseInt(document.getElementById('peakTime').value);

    if (!document.getElementById('bakeTime').value) {
        alert('Please select a bake time!');
        return;
    }

    const feedTime = new Date(bakeTime.getTime() - peakHours * 60 * 60 * 1000);
    const prepTime = new Date(bakeTime.getTime() - 30 * 60 * 1000);

    const resultEl = document.getElementById('scheduleResult');
    resultEl.innerHTML = `
        <h3 style="color: var(--dark-crust); margin-bottom: 16px;">Your Baking Timeline</h3>
        <div class="schedule-item">
            <span class="schedule-time">${feedTime.toLocaleString()}</span>
            <span class="badge">Feed Starter</span>
        </div>
        <div class="schedule-item">
            <span class="schedule-time">${new Date(feedTime.getTime() + peakHours * 60 * 60 * 1000).toLocaleString()}</span>
            <span class="badge success">Starter at Peak</span>
        </div>
        <div class="schedule-item">
            <span class="schedule-time">${prepTime.toLocaleString()}</span>
            <span class="badge warning">Start Mixing Dough</span>
        </div>
        <div class="schedule-item">
            <span class="schedule-time">${bakeTime.toLocaleString()}</span>
            <span class="badge">Bake Time! 🥖</span>
        </div>
        <div class="tip" style="margin-top: 20px;">
            <strong>Remember:</strong> These are guidelines. Check your starter with the float test to confirm it's ready!
        </div>
    `;
}

// Timer functionality
let timerInterval;
let endTime;

function startTimer() {
    const hours = parseInt(document.getElementById('timerHours').value) || 0;
    const minutes = parseInt(document.getElementById('timerMinutes').value) || 0;

    if (hours === 0 && minutes === 0) {
        alert('Please enter a time!');
        return;
    }

    const totalMs = (hours * 60 * 60 + minutes * 60) * 1000;
    endTime = Date.now() + totalMs;

    if (timerInterval) clearInterval(timerInterval);

    timerInterval = setInterval(updateTimer, 100);
    document.getElementById('timerStatus').textContent = `Timer started for ${hours}h ${minutes}m`;
}

function updateTimer() {
    const remaining = endTime - Date.now();

    if (remaining <= 0) {
        stopTimer();
        document.getElementById('timerDisplay').textContent = '00:00:00';
        document.getElementById('timerStatus').textContent = '⏰ Time to check your starter!';
        document.getElementById('timerStatus').style.color = 'var(--dark-crust)';
        document.getElementById('timerStatus').style.fontSize = '1.2rem';

        if (window.Audio) {
            const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZQQ0PVqvn77BdGAg+ltryy3ksBS+AzPHejTkHG2i56+qhTA==');
            audio.play().catch(() => {});
        }
        return;
    }

    const hours = Math.floor(remaining / (1000 * 60 * 60));
    const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

    document.getElementById('timerDisplay').textContent =
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    document.getElementById('timerDisplay').textContent = '--:--:--';
    document.getElementById('timerStatus').textContent = '';
    document.getElementById('timerHours').value = '';
    document.getElementById('timerMinutes').value = '';
}
