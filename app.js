// 2026 Tracker App
const YEAR = 2026;
const STORAGE_KEY = 'tracker2026';
const NOTES_KEY = 'tracker2026_notes';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 
                'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const CELEBRATIONS = ['🔥', '⚡', '✨', '💫', '🌟', '💥', '🎯', '🚀', '🎉', '⭐'];

let trackedDays = {};
let notes = [];

// Load saved data
function loadData() {
    const savedDays = localStorage.getItem(STORAGE_KEY);
    if (savedDays) {
        trackedDays = JSON.parse(savedDays);
    }
    
    const savedNotes = localStorage.getItem(NOTES_KEY);
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
    }
}

// Save data
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trackedDays));
}

function saveNotes() {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
}

// Get date key for storage
function getDateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

// Check if date is today
function isToday(year, month, day) {
    const today = new Date();
    return today.getFullYear() === year && 
           today.getMonth() === month && 
           today.getDate() === day;
}

// Get days in month
function getDaysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
}

// Get first day of month (Monday = 0)
function getFirstDayOfMonth(year, month) {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
}

// Create particles effect
function createParticles(x, y) {
    const container = document.getElementById('particles');
    const colors = ['#EDD282', '#D6A81F', '#8D98A7', '#253841', '#fff'];
    
    for (let i = 0; i < 12; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        const size = Math.random() * 8 + 4;
        const angle = (Math.PI * 2 * i) / 12;
        const velocity = Math.random() * 80 + 40;
        const tx = Math.cos(angle) * velocity;
        const ty = Math.sin(angle) * velocity - 20;
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${x}px;
            top: ${y}px;
            --tx: ${tx}px;
            --ty: ${ty}px;
        `;
        
        container.appendChild(particle);
        setTimeout(() => particle.remove(), 800);
    }
}

// Show celebration emoji
function showCelebration() {
    const celebration = document.getElementById('celebration');
    celebration.textContent = CELEBRATIONS[Math.floor(Math.random() * CELEBRATIONS.length)];
    celebration.classList.remove('show');
    void celebration.offsetWidth;
    celebration.classList.add('show');
}

// Percentage of the year that has already elapsed, clamped 0–100.
function getYearElapsedPercent(year) {
    const now = new Date();
    const start = new Date(year, 0, 1);
    const end = new Date(year + 1, 0, 1);
    if (now <= start) return 0;
    if (now >= end) return 100;
    return Math.round(((now - start) / (end - start)) * 100);
}

// Calculate stats
function calculateStats() {
    const dates = Object.keys(trackedDays).filter(key => trackedDays[key]);
    const totalDays = dates.length;
    
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    let checkDate = new Date(today);
    const checkKey = getDateKey(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate());
    
    if (!trackedDays[checkKey]) {
        checkDate.setDate(checkDate.getDate() - 1);
    }
    
    while (true) {
        const key = getDateKey(checkDate.getFullYear(), checkDate.getMonth(), checkDate.getDate());
        if (trackedDays[key]) {
            currentStreak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    let longestStreak = 0;
    let tempStreak = 0;
    
    const sortedDates = dates.sort();
    for (let i = 0; i < sortedDates.length; i++) {
        if (i === 0) {
            tempStreak = 1;
        } else {
            const prevDate = new Date(sortedDates[i - 1]);
            const currDate = new Date(sortedDates[i]);
            const diffDays = Math.round((currDate - prevDate) / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                tempStreak++;
            } else {
                tempStreak = 1;
            }
        }
        longestStreak = Math.max(longestStreak, tempStreak);
    }
    
    // "Done" now reflects how much of the year has elapsed, not tracked days.
    const percentage = getYearElapsedPercent(YEAR);
    
    return { totalDays, currentStreak, longestStreak, percentage };
}

// Update stats display
function updateStats() {
    const stats = calculateStats();
    
    const elements = {
        totalDays: document.getElementById('totalDays'),
        currentStreak: document.getElementById('currentStreak'),
        longestStreak: document.getElementById('longestStreak'),
        percentage: document.getElementById('percentage')
    };
    
    Object.keys(elements).forEach(key => {
        const el = elements[key];
        const value = key === 'percentage' ? `${stats[key]}%` : stats[key];
        
        if (el.textContent !== String(value)) {
            el.textContent = value;
            el.classList.remove('bump');
            void el.offsetWidth;
            el.classList.add('bump');
        }
    });
}

// Handle day click
function handleDayClick(dayEl, year, month, day) {
    const dateKey = getDateKey(year, month, day);
    
    trackedDays[dateKey] = !trackedDays[dateKey];
    
    if (trackedDays[dateKey]) {
        dayEl.classList.add('tracked', 'burst');
        
        const rect = dayEl.getBoundingClientRect();
        createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2);
        
        if (Math.random() > 0.5) {
            showCelebration();
        }
        
        setTimeout(() => dayEl.classList.remove('burst'), 500);
    } else {
        dayEl.classList.remove('tracked');
    }
    
    saveData();
    updateStats();
}

// Build calendar
function buildCalendar() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';
    
    for (let month = 0; month < 12; month++) {
        const monthCard = document.createElement('div');
        monthCard.className = 'month-card';
        
        const monthName = document.createElement('div');
        monthName.className = 'month-name';
        monthName.textContent = MONTHS[month];
        monthCard.appendChild(monthName);
        
        const weekdayHeader = document.createElement('div');
        weekdayHeader.className = 'weekday-header';
        WEEKDAYS.forEach(day => {
            const span = document.createElement('span');
            span.textContent = day;
            weekdayHeader.appendChild(span);
        });
        monthCard.appendChild(weekdayHeader);
        
        const daysGrid = document.createElement('div');
        daysGrid.className = 'days-grid';
        
        const daysInMonth = getDaysInMonth(YEAR, month);
        const firstDay = getFirstDayOfMonth(YEAR, month);
        
        const prevMonth = month === 0 ? 11 : month - 1;
        const prevYear = month === 0 ? YEAR - 1 : YEAR;
        const daysInPrevMonth = getDaysInMonth(prevYear, prevMonth);
        
        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'day empty';
            emptyDay.textContent = daysInPrevMonth - firstDay + 1 + i;
            daysGrid.appendChild(emptyDay);
        }
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'day';
            dayEl.textContent = day;
            
            const dateKey = getDateKey(YEAR, month, day);
            
            if (trackedDays[dateKey]) {
                dayEl.classList.add('tracked');
            }
            
            if (isToday(YEAR, month, day)) {
                dayEl.classList.add('today');
            }
            
            dayEl.addEventListener('click', () => handleDayClick(dayEl, YEAR, month, day));
            daysGrid.appendChild(dayEl);
        }
        
        const totalCells = firstDay + daysInMonth;
        const remainingCells = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
        
        for (let i = 1; i <= remainingCells; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'day empty';
            emptyDay.textContent = i;
            daysGrid.appendChild(emptyDay);
        }
        
        monthCard.appendChild(daysGrid);
        grid.appendChild(monthCard);
    }
}

// Notes functionality
function formatNoteDate(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function createNoteElement(note) {
    const noteItem = document.createElement('div');
    noteItem.className = 'note-item';
    noteItem.dataset.id = note.id;
    
    const noteDate = document.createElement('div');
    noteDate.className = 'note-date';
    noteDate.textContent = formatNoteDate(note.created);
    
    const noteContent = document.createElement('textarea');
    noteContent.className = 'note-content';
    noteContent.placeholder = 'Write something...';
    noteContent.value = note.content;
    noteContent.addEventListener('input', () => {
        note.content = noteContent.value;
        saveNotes();
    });
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'note-delete';
    deleteBtn.textContent = '×';
    deleteBtn.addEventListener('click', () => deleteNote(note.id));
    
    noteItem.appendChild(noteDate);
    noteItem.appendChild(noteContent);
    noteItem.appendChild(deleteBtn);
    
    return noteItem;
}

function renderNotes() {
    const notesList = document.getElementById('notesList');
    notesList.innerHTML = '';
    
    if (notes.length === 0) {
        notesList.innerHTML = '<div class="empty-notes">No notes yet.<br>Click + to add one.</div>';
        return;
    }
    
    notes.sort((a, b) => b.created - a.created);
    notes.forEach(note => {
        notesList.appendChild(createNoteElement(note));
    });
}

function addNote() {
    const newNote = {
        id: Date.now(),
        content: '',
        created: Date.now()
    };
    
    notes.unshift(newNote);
    saveNotes();
    renderNotes();
    
    // Focus the new note
    const firstTextarea = document.querySelector('.note-content');
    if (firstTextarea) {
        firstTextarea.focus();
    }
}

function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);
    saveNotes();
    renderNotes();
}

// Scroll to today
function scrollToToday() {
    const today = document.querySelector('.day.today');
    if (today) {
        today.scrollIntoView({ behavior: 'smooth', block: 'center' });
        today.classList.add('burst');
        setTimeout(() => today.classList.remove('burst'), 500);
    }
}

// Initialize
function init() {
    loadData();
    buildCalendar();
    updateStats();
    renderNotes();
    
    document.getElementById('todayBtn').addEventListener('click', scrollToToday);
    document.getElementById('addNoteBtn').addEventListener('click', addNote);

    // Keep the year-elapsed "Done" stat live without requiring a click.
    setInterval(updateStats, 60 * 1000);
}

document.addEventListener('DOMContentLoaded', init);
