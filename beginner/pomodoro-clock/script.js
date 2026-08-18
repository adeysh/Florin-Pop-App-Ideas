// Session Configuration Defaults (in minutes)
let config = {
  work: 25,
  shortBreak: 5,
  longBreak: 10,
  soundEnabled: true,
};

// State Variables
let currentMode = "work"; // 'work' | 'shortBreak' | 'longBreak'
let timeLeft = config.work * 60; // in seconds
let totalSessionTime = config.work * 60;
let isRunning = false;
let timerInterval = null;
let endTime = null;
let completedWorkSessions = 0; // Tracks sessions completed towards 4th long break

// SVG Progress Circle Calculations
const circle = document.getElementById("progressCircle");
const radius = circle.r.baseVal.value;
const circumference = 2 * Math.PI * radius; // Approx 753.98
circle.style.strokeDasharray = `${circumference}`;

// DOM Elements
const timeDisplay = document.getElementById("timeDisplay");
const sessionLabel = document.getElementById("sessionLabel");
const cycleDisplay = document.getElementById("cycleDisplay");
const startPauseBtn = document.getElementById("startPauseBtn");
const stopResetBtn = document.getElementById("stopResetBtn");
const skipBtn = document.getElementById("skipBtn");
const trackerText = document.getElementById("trackerText");

// Mode Buttons
const modeButtons = {
  work: document.getElementById("workModeBtn"),
  shortBreak: document.getElementById("shortBreakModeBtn"),
  longBreak: document.getElementById("longBreakModeBtn"),
};

// Settings Elements
const workDurationInput = document.getElementById("workDuration");
const shortBreakDurationInput = document.getElementById("shortBreakDuration");
const longBreakDurationInput = document.getElementById("longBreakDuration");
const soundToggle = document.getElementById("soundToggle");
const applySettingsBtn = document.getElementById("applySettingsBtn");

/**
 * Audio Chime Generator using Pure Web Audio API (Synthesizer tone)
 * Avoids external audio file dependency bugs.
 */
function playCompletionChime() {
  if (!config.soundEnabled) return;

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();

    // Simple 3-tone chime sequence
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.value = freq;

      const startTime = ctx.currentTime + index * 0.18;
      const duration = 0.4;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  } catch (e) {
    console.warn("Audio play error:", e);
  }
}

/**
 * Updates timer text, title bar, and SVG progress ring
 */
function updateDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  timeDisplay.textContent = formattedTime;

  // Update Browser Tab Title
  const modeName = currentMode === "work" ? "Focus" : "Break";
  document.title = `${formattedTime} - ${modeName} (${sessionLabel.textContent})`;

  // Update Progress Ring
  const progress = totalSessionTime > 0 ? timeLeft / totalSessionTime : 1;
  const strokeDashoffset = circumference * (1 - progress);
  circle.style.strokeDashoffset = strokeDashoffset;
}

/**
 * Applies active theme styling based on mode
 */
function updateTheme() {
  const root = document.documentElement;
  Object.keys(modeButtons).forEach((mode) => {
    modeButtons[mode].classList.toggle("active", mode === currentMode);
  });

  if (currentMode === "work") {
    root.style.setProperty("--current-accent", "var(--accent-work)");
    sessionLabel.textContent = "Focus Session";
  } else if (currentMode === "shortBreak") {
    root.style.setProperty("--current-accent", "var(--accent-short)");
    sessionLabel.textContent = "Short Break";
  } else if (currentMode === "longBreak") {
    root.style.setProperty("--current-accent", "var(--accent-long)");
    sessionLabel.textContent = "Long Break";
  }

  cycleDisplay.textContent = `Pomodoro #${completedWorkSessions + 1}`;
  updateTrackerDots();
}

/**
 * Updates progress dots for the 4-Pomodoro long break cycle
 */
function updateTrackerDots() {
  const count = completedWorkSessions % 4;
  for (let i = 1; i <= 4; i++) {
    const dot = document.getElementById(`dot-${i}`);
    if (dot) {
      dot.classList.toggle("completed", i <= count);
    }
  }
  trackerText.textContent = `${count} of 4 work sessions completed before Long Break.`;
}

/**
 * Sets mode and resets timer time
 */
function setMode(mode, autoStart = false) {
  pauseTimer();
  currentMode = mode;
  totalSessionTime = config[currentMode] * 60;
  timeLeft = totalSessionTime;

  updateTheme();
  updateDisplay();

  if (autoStart) {
    startTimer();
  }
}

/**
 * Starts or resumes the countdown timer
 */
function startTimer() {
  if (isRunning) return;

  isRunning = true;
  startPauseBtn.textContent = "⏸ Pause";
  startPauseBtn.classList.add("active-running");

  endTime = Date.now() + timeLeft * 1000;

  timerInterval = setInterval(() => {
    const remainingSeconds = Math.max(
      0,
      Math.round((endTime - Date.now()) / 1000),
    );
    timeLeft = remainingSeconds;
    updateDisplay();

    if (timeLeft <= 0) {
      handleSessionCompletion();
    }
  }, 250);
}

/**
 * Pauses the countdown
 */
function pauseTimer() {
  isRunning = false;
  startPauseBtn.textContent = "▶ Start";
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

/**
 * Stops the timer and resets current session
 */
function stopAndResetTimer() {
  pauseTimer();
  timeLeft = totalSessionTime;
  updateDisplay();
}

/**
 * Handles timer reaching 00:00 and session transitions
 */
function handleSessionCompletion() {
  pauseTimer();
  playCompletionChime();

  if (currentMode === "work") {
    completedWorkSessions++;

    // Trigger Long Break every 4th work session
    if (completedWorkSessions % 4 === 0) {
      setMode("longBreak", true);
    } else {
      setMode("shortBreak", true);
    }
  } else {
    // Transition back to Work mode after any break
    setMode("work", true);
  }
}

// Event Listeners for Controls
startPauseBtn.addEventListener("click", () => {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
});

stopResetBtn.addEventListener("click", stopAndResetTimer);

skipBtn.addEventListener("click", () => {
  pauseTimer();
  if (currentMode === "work") {
    completedWorkSessions++;
    if (completedWorkSessions % 4 === 0) {
      setMode("longBreak");
    } else {
      setMode("shortBreak");
    }
  } else {
    setMode("work");
  }
});

// Mode Switch Buttons
Object.keys(modeButtons).forEach((mode) => {
  modeButtons[mode].addEventListener("click", () => {
    setMode(mode);
  });
});

// Settings Form Handler
applySettingsBtn.addEventListener("click", () => {
  const w = parseInt(workDurationInput.value, 10);
  const sb = parseInt(shortBreakDurationInput.value, 10);
  const lb = parseInt(longBreakDurationInput.value, 10);

  if (w > 0 && sb > 0 && lb > 0) {
    config.work = w;
    config.shortBreak = sb;
    config.longBreak = lb;
    config.soundEnabled = soundToggle.checked;

    // Re-initialize current session duration
    setMode(currentMode);
    alert("Settings updated successfully!");
  } else {
    alert("Please enter valid positive numbers for session durations.");
  }
});

// Initial Setup
setMode("work");
