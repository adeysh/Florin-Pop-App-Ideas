// State variables
let startTime = 0;
let elapsedTime = 0;
let timerInterval = null;
let isRunning = false;
let laps = [];
let lastLapTotalTime = 0;

// DOM Elements
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");
const millisecondsEl = document.getElementById("milliseconds");
const startPauseBtn = document.getElementById("startPauseBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");
const lapsContainer = document.getElementById("lapsContainer");
const lapsList = document.getElementById("lapsList");
const clearLapsBtn = document.getElementById("clearLapsBtn");

// Helper: Format milliseconds into padded MM:SS.SS time parts
function formatTime(timeInMs) {
  const mins = Math.floor(timeInMs / 60000);
  const secs = Math.floor((timeInMs % 60000) / 1000);
  const ms = Math.floor((timeInMs % 1000) / 10); // 2-digit centiseconds

  const formattedMins = String(mins).padStart(2, "0");
  const formattedSecs = String(secs).padStart(2, "0");
  const formattedMs = String(ms).padStart(2, "0");

  return {
    mins: formattedMins,
    secs: formattedSecs,
    ms: formattedMs,
    full: `${formattedMins}:${formattedSecs}.${formattedMs}`,
  };
}

// Update the main timer UI
function updateDisplay() {
  const formatted = formatTime(elapsedTime);
  minutesEl.textContent = formatted.mins;
  secondsEl.textContent = formatted.secs;
  millisecondsEl.textContent = formatted.ms;
}

// Start Timer
function startTimer() {
  isRunning = true;
  // Calculate start anchor to prevent drift on resume
  startTime = Date.now() - elapsedTime;

  timerInterval = setInterval(() => {
    elapsedTime = Date.now() - startTime;
    updateDisplay();
  }, 10);

  // UI state update
  startPauseBtn.textContent = "Pause";
  startPauseBtn.className = "btn btn-pause";
  lapBtn.disabled = false;
  resetBtn.disabled = false;
}

// Pause Timer
function pauseTimer() {
  isRunning = false;
  clearInterval(timerInterval);

  startPauseBtn.textContent = "Start";
  startPauseBtn.className = "btn btn-start";
  lapBtn.disabled = true;
}

// Toggle Start / Pause
function toggleStartPause() {
  if (isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

// Reset Stopwatch
function resetTimer() {
  pauseTimer();
  elapsedTime = 0;
  lastLapTotalTime = 0;
  updateDisplay();

  resetBtn.disabled = true;
  lapBtn.disabled = true;
}

// Record Lap
function recordLap() {
  if (!isRunning && elapsedTime === 0) return;

  const lapDuration = elapsedTime - lastLapTotalTime;
  lastLapTotalTime = elapsedTime;

  laps.unshift({
    lapNum: laps.length + 1,
    lapTimeMs: lapDuration,
    lapTimeFormatted: formatTime(lapDuration).full,
    totalTimeFormatted: formatTime(elapsedTime).full,
  });

  renderLaps();
}

// Clear all recorded laps
function clearLaps() {
  laps = [];
  lastLapTotalTime = elapsedTime;
  renderLaps();
}

// Render Laps Table with Fastest / Slowest highlights
function renderLaps() {
  if (laps.length === 0) {
    lapsContainer.classList.add("hidden");
    lapsList.innerHTML = "";
    return;
  }

  lapsContainer.classList.remove("hidden");

  // Find fastest and slowest lap durations if 2+ laps exist
  let minDuration = Infinity;
  let maxDuration = -1;

  if (laps.length > 1) {
    laps.forEach((lap) => {
      if (lap.lapTimeMs < minDuration) minDuration = lap.lapTimeMs;
      if (lap.lapTimeMs > maxDuration) maxDuration = lap.lapTimeMs;
    });
  }

  lapsList.innerHTML = laps
    .map((lap) => {
      let rowClass = "";
      if (laps.length > 1) {
        if (lap.lapTimeMs === minDuration) rowClass = "fastest";
        else if (lap.lapTimeMs === maxDuration) rowClass = "slowest";
      }

      return `
      <tr class="${rowClass}">
        <td>Lap ${lap.lapNum}</td>
        <td>${lap.lapTimeFormatted}</td>
        <td>${lap.totalTimeFormatted}</td>
      </tr>
    `;
    })
    .join("");
}

// Event Listeners
startPauseBtn.addEventListener("click", toggleStartPause);
lapBtn.addEventListener("click", recordLap);
resetBtn.addEventListener("click", resetTimer);
clearLapsBtn.addEventListener("click", clearLaps);
