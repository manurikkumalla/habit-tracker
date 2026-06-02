let habits = JSON.parse(localStorage.getItem('habits')) || [];
const habitsGrid = document.getElementById('habitsGrid');
const habitForm = document.getElementById('habitForm');
const habitName = document.getElementById('habitName');
const habitIcon = document.getElementById('habitIcon');

const daysList = [];
for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    daysList.push({
        dateString: d.toDateString(),
        dayLabel: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
        dateNum: d.getDate()
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderHabits();
    habitForm.addEventListener('submit', createHabit);
});

function createHabit(e) {
    e.preventDefault();
    const name = habitName.value.trim();
    const icon = habitIcon.value;
    if (name) {
        habits.push({ id: Date.now(), name, icon, history: {} });
        localStorage.setItem('habits', JSON.stringify(habits));
        bootstrap.Modal.getInstance(document.getElementById('addHabitModal')).hide();
        habitForm.reset();
        renderHabits();
    }
}

function deleteHabit(id) {
    if (confirm("Delete this habit?")) {
        habits = habits.filter(h => h.id !== id);
        localStorage.setItem('habits', JSON.stringify(habits));
        renderHabits();
    }
}

function toggleDay(habitId, dateString) {
    const habit = habits.find(h => h.id === habitId);
    if (habit) {
        habit.history[dateString] = !habit.history[dateString];
        localStorage.setItem('habits', JSON.stringify(habits));
        renderHabits();
    }
}

function calculateStreak(habit) {
    let streak = 0;
    const temp = new Date();
    while (true) {
        if (habit.history[temp.toDateString()]) {
            streak++;
            temp.setDate(temp.getDate() - 1);
        } else {
            break;
        }
    }
    return streak;
}

function renderHabits() {
    habitsGrid.innerHTML = '';
    if (habits.length === 0) {
        habitsGrid.innerHTML = '<div class="col-12 text-center py-5 text-muted"><p>No habits tracked. Click New Habit to start.</p></div>';
        return;
    }
    habits.forEach(h => {
        const streak = calculateStreak(h);
        const historyKeys = Object.keys(h.history);
        const completedDays = historyKeys.filter(k => h.history[k] === true).length;
        const compRate = historyKeys.length > 0 ? Math.round((completedDays / historyKeys.length) * 100) : 0;

        let weekdaysHtml = '';
        daysList.forEach(day => {
            const isCompleted = h.history[day.dateString] ? 'completed' : '';
            weekdaysHtml += `
                <div class="text-center d-flex flex-column align-items-center">
                    <span class="text-muted small mb-1" style="font-size:0.7rem">${day.dayLabel}</span>
                    <div class="day-bubble ${isCompleted}" onclick="toggleDay(${h.id}, '${day.dateString}')">${day.dateNum}</div>
                </div>
            `;
        });

        const col = document.createElement('div');
        col.className = 'col-lg-4 col-md-6';
        col.innerHTML = `
            <div class="glass-card p-4">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <div class="d-flex align-items-center">
                        <div class="habit-icon-circle me-3"><i class="fa-solid ${h.icon}"></i></div>
                        <div>
                            <h5 class="fw-bold text-white mb-0">${escapeHTML(h.name)}</h5>
                            <span class="text-muted small"><i class="fa-solid fa-fire text-warning me-1"></i>${streak} day streak</span>
                        </div>
                    </div>
                    <button class="btn-delete-habit" onclick="deleteHabit(${h.id})"><i class="fa-solid fa-trash-can"></i></button>
                </div>
                <div class="d-flex justify-content-between mb-4">${weekdaysHtml}</div>
                <div>
                    <div class="d-flex justify-content-between mb-1 small text-muted"><span>Consistency</span><span>${compRate}%</span></div>
                    <div class="progress"><div class="progress-bar bg-violet" role="progressbar" style="width:${compRate}%"></div></div>
                </div>
            </div>
        `;
        habitsGrid.appendChild(col);
    });
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
}