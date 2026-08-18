// DOM Elements
const startPrompt = document.getElementById("startPrompt");
const displayPanel = document.getElementById("displayPanel");
const primaryCard = document.getElementById("primaryCard");

// Key displays
const keyValueDisplay = document.getElementById("keyValueDisplay");
const keyCodeDisplay = document.getElementById("keyCodeDisplay");
const numericKeyCodeDisplay = document.getElementById("numericKeyCodeDisplay");

// Modifier Cards & Statuses
const modAlt = document.getElementById("mod-alt");
const modCtrl = document.getElementById("mod-ctrl");
const modMeta = document.getElementById("mod-meta");
const modShift = document.getElementById("mod-shift");

const statusAlt = document.getElementById("status-alt");
const statusCtrl = document.getElementById("status-ctrl");
const statusMeta = document.getElementById("status-meta");
const statusShift = document.getElementById("status-shift");

// Audio Toggle
const soundToggle = document.getElementById("soundToggle");

// Web Audio Context for synthesizer bonus feature
let audioCtx = null;

/**
 * Generates dynamic audio frequency based on key value/code
 */
function playKeyTone(keyString, keyCode) {
  if (!soundToggle.checked) return;

  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    // Calculate frequency from ASCII / charCode
    const charCode = keyString.charCodeAt(0) || keyCode || 65;
    const frequency = 150 + ((charCode * 12) % 800); // Map to range 150Hz - 950Hz

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);

    // Smooth decay sound envelope
    gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(
      0.001,
      audioCtx.currentTime + 0.18,
    );

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.18);
  } catch (err) {
    console.warn("Audio playback error:", err);
  }
}

/**
 * Generates dynamic color hue based on key code
 */
function setDynamicBackground(codeStr) {
  let hash = 0;
  for (let i = 0; i < codeStr.length; i++) {
    hash = codeStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash % 360);

  // Set card background with dynamic dark hue
  primaryCard.style.backgroundColor = `hsl(${hue}, 40%, 18%)`;
  primaryCard.style.borderColor = `hsl(${hue}, 60%, 35%)`;
}

/**
 * Updates modifier indicator UI state
 */
function updateModifier(cardElement, statusElement, isPressed) {
  if (isPressed) {
    cardElement.classList.add("active");
    statusElement.textContent = "True";
  } else {
    cardElement.classList.remove("active");
    statusElement.textContent = "False";
  }
}

/**
 * Main Keyboard Event Listener
 */
window.addEventListener("keydown", (e) => {
  // Prevent default browser hotkey triggers if desired (e.g. space scroll)
  if (e.key === " " || e.key === "Tab") {
    e.preventDefault();
  }

  // Hide prompt on first key press
  startPrompt.classList.add("hidden");
  displayPanel.classList.remove("hidden");

  // Key Value Display (Handle spacebar explicitly for clarity)
  const keyVal = e.key === " " ? "Space" : e.key;
  keyValueDisplay.textContent = keyVal;

  // Key Code & Numeric Code
  keyCodeDisplay.textContent = e.code || "N/A";
  numericKeyCodeDisplay.textContent = e.keyCode || e.which || "N/A";

  // User Story: Update Alt, Control, Meta, Shift indicators (True/False)
  updateModifier(modAlt, statusAlt, e.altKey);
  updateModifier(modCtrl, statusCtrl, e.ctrlKey);
  updateModifier(modMeta, statusMeta, e.metaKey);
  updateModifier(modShift, statusShift, e.shiftKey);

  // Bonus Feature 1: Play unique audio tone
  playKeyTone(e.key, e.keyCode);

  // Bonus Feature 2: Change background color dynamically
  setDynamicBackground(e.code || e.key);

  // Visual press animation bounce
  primaryCard.classList.add("key-active");
  setTimeout(() => primaryCard.classList.remove("key-active"), 100);
});

// Track keyup to update modifiers when released
window.addEventListener("keyup", (e) => {
  updateModifier(modAlt, statusAlt, e.altKey);
  updateModifier(modCtrl, statusCtrl, e.ctrlKey);
  updateModifier(modMeta, statusMeta, e.metaKey);
  updateModifier(modShift, statusShift, e.shiftKey);
});
