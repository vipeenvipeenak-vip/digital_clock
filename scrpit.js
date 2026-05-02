const clockEl = document.getElementById('clock');
const dateEl = document.getElementById('date');
const alarmTimeInput = document.getElementById('alarmTime');
const setAlarmBtn = document.getElementById('setAlarm');
const clearAlarmBtn = document.getElementById('clearAlarm');
const alarmStatus = document.getElementById('alarmStatus');
const alarmOverlay = document.getElementById('alarmOverlay');
const dismissAlarmBtn = document.getElementById('dismissAlarm');
const textDisplay = document.getElementById('textDisplay');
const typingInput = document.getElementById('typingInput');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const timerEl = document.getElementById('timer');
const bestWpmEl = document.getElementById('bestWpm');
const restartBtn = document.getElementById('restartBtn');

const textSamples = [
    "The quick brown fox jumps over the lazy dog near the riverbank at dawn.",
    "Programming is the art of telling a computer what to do in precise terms.",
    "Time flies like an arrow but fruit flies like a banana in the summer heat.",
    "Every moment of hesitation is a moment lost forever in the void of time.",
    "The only way to do great work is to love what you do each and every day.",
    "Simplicity is the ultimate sophistication in both design and daily life.",
    "In the middle of difficulty lies opportunity waiting to be discovered.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "Code is poetry written for machines but read by humans who seek clarity.",
    "Precision and speed define excellence in everything we choose to pursue."
];

let alarmTime = null;
let alarmInterval = null;
let currentText = '';
let typedChars = 0;
let correctChars = 0;
let testStarted = false;
let testTimer = null;
let timeLeft = 60;
let bestWpm = parseInt(localStorage.getItem('bestWpm')) || 0;

function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    clockEl.textContent = `${hours}:${minutes}:${seconds}`;
    
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateEl.textContent = now.toLocaleDateString('en-US', options).toUpperCase();
    
    checkAlarm(hours, minutes);
}

function checkAlarm(hours, minutes) {
    if (alarmTime && alarmTime === `${hours}:${minutes}`) {
        triggerAlarm();
    }
}

function triggerAlarm() {
    alarmOverlay.classList.add('active');
    alarmTime = null;
    alarmStatus.textContent = 'NO ALARM SET';
    alarmStatus.classList.remove('active');
}

function dismissAlarm() {
    alarmOverlay.classList.remove('active');
}

function setAlarm() {
    const time = alarmTimeInput.value;
    if (time) {
        alarmTime = time;
        alarmStatus.textContent = `ALARM SET FOR ${time}`;
        alarmStatus.classList.add('active');
    }
}

function clearAlarm() {
    alarmTime = null;
    alarmTimeInput.value = '';
    alarmStatus.textContent = 'NO ALARM SET';
    alarmStatus.classList.remove('active');
}

function getRandomText() {
    return textSamples[Math.floor(Math.random() * textSamples.length)];
}

function renderText() {
    const typed = typingInput.value;
    let html = '';
    
    for (let i = 0; i < currentText.length; i++) {
        const char = currentText[i];
        const displayChar = char === ' ' ? '&nbsp;' : char;
        
        if (i < typed.length) {
            if (typed[i] === char) {
                html += `<span class="correct">${displayChar}</span>`;
            } else {
                html += `<span class="incorrect">${displayChar}</span>`;
            }
        } else if (i === typed.length) {
            html += `<span class="current">${displayChar}</span>`;
        } else {
            html += `<span class="pending">${displayChar}</span>`;
        }
    }
    
    textDisplay.innerHTML = html;
}

function startTest() {
    if (!testStarted) {
        testStarted = true;
        testTimer = setInterval(updateTimer, 1000);
    }
}

function updateTimer() {
    timeLeft--;
    timerEl.textContent = timeLeft;
    
    if (timeLeft <= 0) {
        endTest();
    }
}

function calculateStats() {
    const typed = typingInput.value;
    typedChars = typed.length;
    correctChars = 0;
    
    for (let i = 0; i < typed.length; i++) {
        if (typed[i] === currentText[i]) {
            correctChars++;
        }
    }
    
    const elapsedMinutes = (60 - timeLeft) / 60;
    const words = correctChars / 5;
    const wpm = elapsedMinutes > 0 ? Math.round(words / elapsedMinutes) : 0;
    const accuracy = typedChars > 0 ? Math.round((correctChars / typedChars) * 100) : 100;
    
    wpmEl.textContent = wpm;
    accuracyEl.textContent = accuracy;
    
    return wpm;
}

function endTest() {
    clearInterval(testTimer);
    testStarted = false;
    typingInput.disabled = true;
    
    const finalWpm = calculateStats();
    
    if (finalWpm > bestWpm) {
        bestWpm = finalWpm;
        localStorage.setItem('bestWpm', bestWpm);
        bestWpmEl.textContent = bestWpm;
    }
}

function restartTest() {
    clearInterval(testTimer);
    testStarted = false;
    timeLeft = 60;
    typedChars = 0;
    correctChars = 0;
    
    currentText = getRandomText();
    typingInput.value = '';
    typingInput.disabled = false;
    
    timerEl.textContent = '60';
    wpmEl.textContent = '0';
    accuracyEl.textContent = '100';
    bestWpmEl.textContent = bestWpm;
    
    renderText();
    typingInput.focus();
}

function handleTyping() {
    if (!testStarted && typingInput.value.length > 0) {
        startTest();
    }
    
    renderText();
    calculateStats();
    
    if (typingInput.value.length >= currentText.length) {
        endTest();
    }
}

function init() {
    updateClock();
    setInterval(updateClock, 1000);
    
    bestWpmEl.textContent = bestWpm;
    currentText = getRandomText();
    renderText();
    
    setAlarmBtn.addEventListener('click', setAlarm);
    clearAlarmBtn.addEventListener('click', clearAlarm);
    dismissAlarmBtn.addEventListener('click', dismissAlarm);
    typingInput.addEventListener('input', handleTyping);
    restartBtn.addEventListener('click', restartTest);
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && alarmOverlay.classList.contains('active')) {
            dismissAlarm();
        }
    });
}

init();
