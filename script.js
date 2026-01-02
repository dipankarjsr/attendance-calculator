// Initialize Chart Variable
let attendanceChart = null;

// Initialize Tooltips
document.addEventListener('DOMContentLoaded', () => {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Load Saved Theme
    const savedTheme = localStorage.getItem('theme') || 'theme-light';
    setTheme(savedTheme);

    // Load Last Calculation
    loadLastCalculation();
});

// Theme Switcher Logic
function setTheme(themeName) {
    document.body.className = themeName;
    localStorage.setItem('theme', themeName);
    
    // Update Chart colors if it exists
    if (attendanceChart) {
        updateChartTheme();
    }
}

// Stepper Logic
function stepNumber(id, step) {
    const input = document.getElementById(id);
    let value = parseInt(input.value) || 0;
    value += step;
    if (value < 0) value = 0;
    if (id === 'minAttendance' && value > 100) value = 100;
    input.value = value;
}

// Form Submission
document.getElementById('attendanceForm').addEventListener('submit', function(e) {
    e.preventDefault();
    calculateAttendance();
});

// Reset Function
document.getElementById('resetBtn').addEventListener('click', () => {
    document.getElementById('attendanceForm').reset();
    document.getElementById('noDataState').classList.remove('d-none');
    document.getElementById('resultState').classList.add('d-none');
    localStorage.removeItem('lastCalc');
});

function calculateAttendance() {
    const total = parseInt(document.getElementById('totalClasses').value);
    const attended = parseInt(document.getElementById('attendedClasses').value);
    const minRequired = parseInt(document.getElementById('minAttendance').value) || 75;

    // Validation
    if (isNaN(total) || isNaN(attended) || total < 0 || attended < 0) {
        alert('Please enter valid positive numbers.');
        return;
    }

    if (attended > total) {
        alert('Classes attended cannot be more than total classes.');
        return;
    }

    const percentage = total === 0 ? 0 : (attended / total) * 100;
    displayResults(total, attended, minRequired, percentage);
    
    // Save to LocalStorage
    localStorage.setItem('lastCalc', JSON.stringify({ total, attended, minRequired }));
}

function displayResults(total, attended, minRequired, percentage) {
    const resultState = document.getElementById('resultState');
    const noDataState = document.getElementById('noDataState');
    const resPercentage = document.getElementById('resPercentage');
    const progressCircle = document.getElementById('progressCircle');
    const statusBadge = document.getElementById('statusBadge');
    const resMessage = document.getElementById('resMessage');
    const recommendationText = document.getElementById('recommendationText');

    noDataState.classList.add('d-none');
    resultState.classList.remove('d-none');

    // Update Percentage and Circle
    resPercentage.innerText = Math.round(percentage) + '%';
    progressCircle.style.background = `conic-gradient(var(--primary) ${percentage * 3.6}deg, var(--input-bg) 0deg)`;

    // Status logic
    if (percentage >= minRequired) {
        statusBadge.innerHTML = '<i class="fas fa-check-circle me-1"></i> Meets Requirement';
        statusBadge.className = 'status-badge status-valid mb-3';
        
        const extraClasses = Math.floor(attended - (minRequired * total / 100));
        resMessage.innerText = `You are on safe grounds! You have ${extraClasses} spare classes.`;
        
        // Success celebration
        if (percentage >= 90) {
            triggerConfetti();
        }
        
        recommendationText.innerText = "You're doing great! Keep it up to maintain your scholarship or eligibility.";
    } else {
        statusBadge.innerHTML = '<i class="fas fa-exclamation-triangle me-1"></i> Below Requirement';
        statusBadge.className = 'status-badge status-invalid mb-3';
        
        const classesNeeded = Math.ceil(((minRequired * total) - (100 * attended)) / (100 - minRequired));
        resMessage.innerText = `You need to attend ${classesNeeded} more classes consecutively to reach ${minRequired}%.`;
        recommendationText.innerText = `Try not to miss any more classes. Every lecture counts towards your ${minRequired}% goal!`;
    }

    // Chart update
    updateChart(attended, total - attended);
}

function updateChart(attended, missed) {
    const ctx = document.getElementById('attendanceChart').getContext('2d');
    const isDark = document.body.classList.contains('theme-dark');
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--primary').trim();
    const mutedColor = getComputedStyle(document.body).getPropertyValue('--text-muted').trim();

    if (attendanceChart) {
        attendanceChart.destroy();
    }

    attendanceChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Attended', 'Missed'],
            datasets: [{
                data: [attended, missed],
                backgroundColor: [primaryColor, 'rgba(0,0,0,0.1)'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        color: mutedColor,
                        font: { family: 'Outfit', weight: '600' }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

function updateChartTheme() {
    if (!attendanceChart) return;
    const primaryColor = getComputedStyle(document.body).getPropertyValue('--primary').trim();
    const mutedColor = getComputedStyle(document.body).getPropertyValue('--text-muted').trim();
    
    attendanceChart.data.datasets[0].backgroundColor[0] = primaryColor;
    attendanceChart.options.plugins.legend.labels.color = mutedColor;
    attendanceChart.update();
}

function triggerConfetti() {
    confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#3b82f6', '#10b981', '#fbbf24']
    });
}

function loadLastCalculation() {
    const lastCalc = localStorage.getItem('lastCalc');
    if (lastCalc) {
        const data = JSON.parse(lastCalc);
        document.getElementById('totalClasses').value = data.total;
        document.getElementById('attendedClasses').value = data.attended;
        document.getElementById('minAttendance').value = data.minRequired;
        calculateAttendance();
    }
}
