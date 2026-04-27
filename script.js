/*
 * Ethiopian Calendar To-Do Application
 * 
 * Features:
 * - Ethiopian Calendar View
 * - Task Management (Add, Edit, Delete, Complete)
 * - Persistent Storage
 * - Search Functionality
 */

const ethiopianMonths = [
    'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት',
    'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ'
];

// State
let currentEthYear, currentEthMonth;
let selectedDate = { year: null, month: null, day: null };

// DOM Elements
const calendarBody = document.getElementById('calendar-body');
const tableTitle = document.getElementById('table-title');
const selectedDateHeading = document.getElementById('h1');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');

// Initialize
function init() {
    const today = new Date();
    const ethDate = getEthiopianDate(today);

    currentEthYear = ethDate.year;
    currentEthMonth = ethDate.month;

    // Select today by default
    selectDate(ethDate.year, ethDate.month, ethDate.day);

    // Event Listeners
    document.getElementById('button1').addEventListener('click', prevMonth);
    document.getElementById('button2').addEventListener('click', nextMonth);
    document.getElementById('enter').addEventListener('click', addTask);
    document.getElementById('search').addEventListener('click', searchTasks);
    document.getElementById('clear-all').addEventListener('click', clearAllTasks);

    // Add Enter key support for inputs
    document.getElementById('task-input').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') addTask();
    });
    searchInput.addEventListener('input', searchTasks); // Live search
}

// Conversion using Intl API
function getEthiopianDate(date) {
    try {
        const formatter = new Intl.DateTimeFormat('en-US', { calendar: 'ethiopic', day: 'numeric', month: 'numeric', year: 'numeric' });
        const parts = formatter.formatToParts(date);

        let year, month, day;
        parts.forEach(p => {
            if (p.type === 'year') year = parseInt(p.value);
            if (p.type === 'month') month = parseInt(p.value);
            if (p.type === 'day') day = parseInt(p.value);
        });

        return { year, month, day };
    } catch (e) {
        console.error("Intl API not supported or error in conversion", e);
        // Fallback or alert user
        alert("Your browser does not support Ethiopian Calendar conversion.");
        return { year: 2015, month: 1, day: 1 };
    }
}

// Get Day of Week for Month Start
function getStartDayOfWeek(year, month) {
    // Anchor: Meskerem 1, 2015 (Eth) = Sunday (0)
    // 2015 is a leap year (366 days) in Ethiopian Calendar

    let days = 0;

    // Calculate days difference from 2015
    if (year >= 2015) {
        for (let y = 2015; y < year; y++) {
            days += (y % 4 === 3) ? 366 : 365;
        }
    } else {
        for (let y = year; y < 2015; y++) {
            days -= (y % 4 === 3) ? 366 : 365;
        }
    }

    // Add days for months
    days += (month - 1) * 30;

    // Calculate day of week
    let dayOfWeek = days % 7;
    if (dayOfWeek < 0) dayOfWeek += 7;

    return dayOfWeek;
}

function getDaysInMonth(year, month) {
    if (month === 13) {
        return (year % 4 === 3) ? 6 : 5;
    }
    return 30;
}

function generateCalendar() {
    calendarBody.innerHTML = '';

    // Update Header
    tableTitle.textContent = `${ethiopianMonths[currentEthMonth - 1]} ${currentEthYear}`;

    const startDay = getStartDayOfWeek(currentEthYear, currentEthMonth);
    const daysInMonth = getDaysInMonth(currentEthYear, currentEthMonth);

    let row = document.createElement('tr');
    let dayCount = 0;

    // Empty cells for days before start of month
    for (let i = 0; i < startDay; i++) {
        const cell = document.createElement('td');
        // cell.style.backgroundColor = '#ddd'; // Optional: grey out empty cells
        row.appendChild(cell);
        dayCount++;
    }

    // Days
    for (let day = 1; day <= daysInMonth; day++) {
        if (dayCount % 7 === 0 && dayCount !== 0) {
            calendarBody.appendChild(row);
            row = document.createElement('tr');
        }

        const cell = document.createElement('td');
        cell.className = 'calendar-day';
        cell.dataset.date = `${currentEthYear}-${currentEthMonth}-${day}`;

        // Check selection
        if (selectedDate.year === currentEthYear &&
            selectedDate.month === currentEthMonth &&
            selectedDate.day === day) {
            cell.classList.add('selected');
        }

        // Content
        const dayNum = document.createElement('div');
        dayNum.className = 'calendar-day-number';
        dayNum.textContent = day;
        cell.appendChild(dayNum);

        // Tasks preview
        const tasks = getTasks(currentEthYear, currentEthMonth, day);
        const taskContainer = document.createElement('div');
        taskContainer.className = 'calendar-day-tasks';

        tasks.slice(0, 3).forEach(task => {
            const tDiv = document.createElement('div');

            // Format time if available (e.g. "09:00 AM - Task Name")
            let taskDisplay = task.text;
            if (task.startTime) {
                const timeStr = formatTime(task.startTime).split(' ')[0]; // Get just the time part, keep it short
                const endTimeStr = formatTime(task.endTime).split(' ')[0]; // Get just the time part, keep it short
                taskDisplay = `${timeStr} - ${endTimeStr} ${task.text}`;
            }

            tDiv.textContent = taskDisplay;
            tDiv.style.whiteSpace = 'nowrap';
            tDiv.style.overflow = 'hidden';
            tDiv.style.textOverflow = 'ellipsis';
            tDiv.style.fontSize = '0.85em'; // Slightly smaller font for better fit

            if (task.completed) {
                tDiv.style.textDecoration = 'line-through';
                tDiv.style.opacity = '0.7';
            }
            taskContainer.appendChild(tDiv);
        });

        if (tasks.length > 3) {
            const moreDiv = document.createElement('div');
            moreDiv.textContent = `+${tasks.length - 3} more`;
            moreDiv.style.fontSize = '0.8em';
            moreDiv.style.color = '#d91d1dff';
            taskContainer.appendChild(moreDiv);
        }

        cell.appendChild(taskContainer);

        cell.addEventListener('click', () => selectDate(currentEthYear, currentEthMonth, day));

        row.appendChild(cell);
        dayCount++;
    }

    // Fill last row with empty cells
    while (dayCount % 7 !== 0) {
        const cell = document.createElement('td');
        row.appendChild(cell);
        dayCount++;
    }
    calendarBody.appendChild(row);
}

function selectDate(year, month, day) {
    selectedDate = { year, month, day };

    // Update UI
    const monthName = ethiopianMonths[month - 1];
    selectedDateHeading.textContent = `የተመረጠው ቀን፡ ${monthName} ${day}, ${year}`;

    generateCalendar(); // Re-render to update selection highlight
    renderTasks();
}

function prevMonth() {
    currentEthMonth--;
    if (currentEthMonth < 1) {
        currentEthMonth = 13;
        currentEthYear--;
    }
    generateCalendar();
}

function nextMonth() {
    currentEthMonth++;
    if (currentEthMonth > 13) {
        currentEthMonth = 1;
        currentEthYear++;
    }
    generateCalendar();
}

// Task Management
function getTaskKey(year, month, day) {
    return `tasks_${year}_${month}_${day}`;
}

function getTasks(year, month, day) {
    const key = getTaskKey(year, month, day);
    return JSON.parse(localStorage.getItem(key) || '[]');
}

function saveTasks(year, month, day, tasks) {
    const key = getTaskKey(year, month, day);
    localStorage.setItem(key, JSON.stringify(tasks));
}

function formatTime(time24) {
    if (!time24) return '';
    const [h, m] = time24.split(':');
    let hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12;
    hour = hour ? hour : 12;
    return `${hour}:${m} ${ampm}`;
}

function addTask() {
    const input = document.getElementById('task-input');
    const startTimeInput = document.getElementById('start-time');
    const endTimeInput = document.getElementById('end-time');

    const text = input.value.trim();
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;

    if (!text) return;

    if (startTime && endTime && startTime > endTime) {
        alert('Start time cannot be later than end time');
        return;
    }

    const tasks = getTasks(selectedDate.year, selectedDate.month, selectedDate.day);
    tasks.push({
        id: Date.now(),
        text,
        startTime,
        endTime,
        completed: false,
        reason: ''
    });

    saveTasks(selectedDate.year, selectedDate.month, selectedDate.day, tasks);

    // Clear inputs
    input.value = '';
    startTimeInput.value = '';
    endTimeInput.value = '';

    renderTasks();
    generateCalendar();
}

function renderTasks(tasksToRender = null) {
    // If tasksToRender is provided (e.g. from search), use it. 
    // Otherwise get tasks for selected date.
    const tasks = tasksToRender || getTasks(selectedDate.year, selectedDate.month, selectedDate.day);

    taskList.innerHTML = '';

    if (tasks.length === 0) {
        taskList.innerHTML = '<li class="no-tasks">No tasks found</li>';
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        if (task.completed) li.classList.add('completed');

        const timeDisplay = (task.startTime || task.endTime)
            ? `${formatTime(task.startTime)} - ${formatTime(task.endTime)}`
            : '';

        li.innerHTML = `
            <div class="task-info">
                <span class="task-text">${task.text}</span>
                <div class="task-time">${timeDisplay}</div>
                ${task.reason ? `<div class="task-reason">Reason: ${task.reason}</div>` : ''}
                ${task.dateLabel ? `<div class="task-date-label" style="font-size:0.8em; color:blue;">${task.dateLabel}</div>` : ''}
            </div>
            <div class="task-actions">
                <button class="complete-btn" onclick="toggleTask(${task.id}, ${task.originalYear}, ${task.originalMonth}, ${task.originalDay})">${task.completed ? 'Undo' : 'Done'}</button>
                <button class="not-complete-btn" onclick="markNotCompleted(${task.id}, ${task.originalYear}, ${task.originalMonth}, ${task.originalDay})">Fail</button>
                <button class="edit-btn" onclick="editTask(${task.id}, ${task.originalYear}, ${task.originalMonth}, ${task.originalDay})">Edit</button>
                <button class="delete-btn" onclick="deleteTask(${task.id}, ${task.originalYear}, ${task.originalMonth}, ${task.originalDay})">Delete</button>
            </div>
        `;
        taskList.appendChild(li);
    });
}

// Global helpers for inline onclick events
// We pass year/month/day to support operations on search results which might be from different dates
window.toggleTask = function (id, y, m, d) {
    const year = y || selectedDate.year;
    const month = m || selectedDate.month;
    const day = d || selectedDate.day;

    const tasks = getTasks(year, month, day);
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        if (!task.completed) task.reason = ''; // Clear reason if undoing completion
        saveTasks(year, month, day, tasks);

        // Refresh view
        if (searchInput.value.trim()) searchTasks();
        else renderTasks();
        generateCalendar();
    }
};


window.markNotCompleted = function (id, y, m, d) {
    const year = y || selectedDate.year;
    const month = m || selectedDate.month;
    const day = d || selectedDate.day;

    const tasks = getTasks(year, month, day);
    const task = tasks.find(t => t.id === id);
    if (task) {
        const reason = prompt("Reason for not completing:", task.reason || "");
        if (reason !== null) {
            task.completed = false;
            task.reason = reason;
            saveTasks(year, month, day, tasks);

            if (searchInput.value.trim()) searchTasks();
            else renderTasks();
            generateCalendar();
        }
    }
};

window.deleteTask = function (id, y, m, d) {
    const year = y || selectedDate.year;
    const month = m || selectedDate.month;
    const day = d || selectedDate.day;

    let tasks = getTasks(year, month, day);
    tasks = tasks.filter(t => t.id !== id);
    saveTasks(year, month, day, tasks);

    if (searchInput.value.trim()) searchTasks();
    else renderTasks();
    generateCalendar();
};

window.editTask = function (id, y, m, d) {
    const year = y || selectedDate.year;
    const month = m || selectedDate.month;
    const day = d || selectedDate.day;

    const tasks = getTasks(year, month, day);
    const task = tasks.find(t => t.id === id);
    if (task) {
        const newText = prompt("Edit task:", task.text);
        if (newText !== null) {
            task.text = newText;
            saveTasks(year, month, day, tasks);

            if (searchInput.value.trim()) searchTasks();
            else renderTasks();
            generateCalendar();
        }
    }
};
function clearAllTasks() {
    if (confirm('Are you sure you want to delete all tasks for this date?')) {
        localStorage.removeItem(getTaskKey(selectedDate.year, selectedDate.month, selectedDate.day));
        renderTasks();
        generateCalendar();
    }
}

function searchTasks() {
    const query = searchInput.value.toLowerCase().trim();
    if (!query) {
        // Restore title to selected date
        const monthName = ethiopianMonths[selectedDate.month - 1];
        selectedDateHeading.textContent = `የተመረጠው ቀን፡ ${monthName} ${selectedDate.day}, ${selectedDate.year}`;
        renderTasks(); // Show selected date tasks
        return;
    }

    // Search across all localStorage keys
    const allTasks = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('tasks_')) {
            const parts = key.split('_');
            const year = parseInt(parts[1]);
            const month = parseInt(parts[2]);
            const day = parseInt(parts[3]);

            const tasks = JSON.parse(localStorage.getItem(key));
            tasks.forEach(task => {
                if (task.text.toLowerCase().includes(query)) {
                    // Add context for the task
                    task.originalYear = year;
                    task.originalMonth = month;
                    task.originalDay = day;
                    task.dateLabel = `${ethiopianMonths[month - 1]} ${day}, ${year}`;
                    allTasks.push(task);
                }
            });
        }
    }

    // Update header to show we are searching
    selectedDateHeading.textContent = `Search Results: "${query}" (${allTasks.length} found)`;
    renderTasks(allTasks);
}

// Start
init();
