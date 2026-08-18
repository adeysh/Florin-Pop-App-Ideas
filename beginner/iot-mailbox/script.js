/**
 * Monitor the light levels inside an IOT enabled snail mailbox to detect
 * when the mailbox door has been opened and closed.
 * @class IOTMailbox
 */
class IOTMailbox {
  /**
   * Creates an instance of IOTMailbox.
   * @param {number} [signalInterval=500] Timer interval for checking mailbox status.
   * @param {function} signalCallback Function to invoke when the timer interval expires.
   */
  constructor(signalInterval = 500, signalCallback) {
    this.signalInterval = signalInterval;
    this.signalCallback = signalCallback;
    this.intervalID = null;
    this.lastLightLevel = 0;
  }

  /**
   * Start monitoring of the mailbox and invoke the caller specified callback
   * function when the interval expires.
   */
  startMonitoring = () => {
    console.log(`Starting monitoring of mailbox...`);
    this.intervalID = window.setInterval(
      this.signalStateChange,
      this.signalInterval,
    );
  };

  /**
   * Stop monitoring the mailbox status
   */
  stopMonitoring = () => {
    if (this.intervalID === null) return;
    window.clearInterval(this.intervalID);
    this.intervalID = null;
    console.log(`Mailbox monitoring stopped...`);
  };

  /**
   * Pass the current light level inside the mailbox to the users callback function.
   * Positive light levels indicate the door is open while negative levels indicate it is closed.
   */
  signalStateChange = () => {
    // Generates a light level: positive if previously closed/open toggle simulation
    const lightLevel =
      this.lastLightLevel >= 0
        ? parseFloat((Math.random() * -1).toFixed(2))
        : parseFloat(Math.random().toFixed(2));

    console.log(`Mailbox state changed - lightLevel: ${lightLevel}`);

    // Invoke user callback with numeric light level
    if (typeof this.signalCallback === "function") {
      this.signalCallback(lightLevel);
    }

    this.lastLightLevel = lightLevel;
  };
}

// --- Application Logic & Controller ---
// DOM Elements
const btnStart = document.getElementById("btnStart");
const btnStop = document.getElementById("btnStop");
const btnReset = document.getElementById("btnReset");
const btnClearLogs = document.getElementById("btnClearLogs");
const intervalInput = document.getElementById("intervalInput");
const logPanel = document.getElementById("logPanel");
const notificationPanel = document.getElementById("notificationPanel");
const lightLevelDisplay = document.getElementById("lightLevelDisplay");
const mailboxGraphic = document.getElementById("mailboxGraphic");
const mailboxIcon = document.getElementById("mailboxIcon");
const doorStateBadge = document.getElementById("doorStateBadge");

let mailboxInstance = null;
let isDoorCurrentlyOpen = false;
let openStateConsecutiveCount = 0;

/**
 * Audio Alert Synthesizer (Bonus Feature)
 * Plays a quick chime tone when the mailbox door opens.
 */
function playDoorOpenSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    const audioCtx = new AudioContext();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
    osc.frequency.exponentialRampToValueAtTime(
      880,
      audioCtx.currentTime + 0.15,
    ); // A5

    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.25);
  } catch (e) {
    console.warn("Web Audio API initialized on user interaction.");
  }
}

/**
 * Appends a styled entry to the Execution Log Panel
 */
function appendLog(message, category = "system") {
  const timeStr = new Date().toLocaleTimeString();
  const entry = document.createElement("div");
  entry.className = `log-entry ${category}`;
  entry.textContent = `[${timeStr}] ${message}`;
  logPanel.appendChild(entry);
  logPanel.scrollTop = logPanel.scrollHeight;
}

/**
 * Adds a notification card to the Notification Panel
 */
function addNotification(message, type = "info") {
  const timeStr = new Date().toLocaleTimeString();
  const item = document.createElement("div");
  item.className = `notification-item ${type}`;
  item.innerHTML = `
      <span class="notif-time">${timeStr}</span>
      <p>${message}</p>
    `;
  notificationPanel.prepend(item);
}

/**
 * State Change Callback invoked by IOTMailbox instance
 * @param {number} lightLevel
 */
function handleMailboxSignal(lightLevel) {
  const isOpen = lightLevel > 0;
  const doorStatusText = isOpen ? "OPEN" : "CLOSED";

  // Log user story: numeric light level + door state
  appendLog(
    `Signal received -> Light Level: ${lightLevel} | Door: ${doorStatusText}`,
    isOpen ? "open" : "closed",
  );

  // Update UI Reading & Graphic
  lightLevelDisplay.textContent = lightLevel.toFixed(2);

  if (isOpen) {
    mailboxGraphic.className = "mailbox-visual open";
    mailboxIcon.textContent = "📬";
    doorStateBadge.className = "badge badge-open";
    doorStateBadge.textContent = "Door Open";

    openStateConsecutiveCount++;

    // Trigger action when door transitions from closed to open
    if (!isDoorCurrentlyOpen) {
      isDoorCurrentlyOpen = true;

      // User Story: Notification when door opens
      addNotification(
        "📬 Snail mail arrived! Mailbox door has been OPENED.",
        "alert",
      );

      // Bonus: Audible alert
      playDoorOpenSound();
    }

    // Bonus Feature: Notification if door is left open for multiple cycles
    if (openStateConsecutiveCount >= 3) {
      addNotification("⚠️ Warning: Mailbox door has been LEFT OPEN!", "danger");
    }
  } else {
    mailboxGraphic.className = "mailbox-visual closed";
    mailboxIcon.textContent = "📪";
    doorStateBadge.className = "badge badge-closed";
    doorStateBadge.textContent = "Door Closed";

    if (isDoorCurrentlyOpen) {
      isDoorCurrentlyOpen = false;
      addNotification("🔒 Mailbox door has been CLOSED.", "info");
    }

    openStateConsecutiveCount = 0;
  }
}

// --- Controls Handlers ---

// 1. Start Monitoring
btnStart.addEventListener("click", () => {
  const intervalMs = parseInt(intervalInput.value, 10) || 500;

  // Instantiate Mailbox
  mailboxInstance = new IOTMailbox(intervalMs, handleMailboxSignal);
  mailboxInstance.startMonitoring();

  // Toggle Button States (Bonus requirement)
  btnStart.disabled = true;
  btnStop.disabled = false;
  intervalInput.disabled = true;

  appendLog(`Monitoring started with interval ${intervalMs}ms.`, "system");
  addNotification(
    `Started monitoring mailbox at ${intervalMs}ms interval.`,
    "info",
  );
});

// 2. Stop Monitoring
btnStop.addEventListener("click", () => {
  if (mailboxInstance) {
    mailboxInstance.stopMonitoring();
    mailboxInstance = null;
  }

  // Toggle Button States (Bonus requirement)
  btnStart.disabled = false;
  btnStop.disabled = true;
  intervalInput.disabled = false;

  appendLog("Monitoring stopped by user.", "stopped");
  addNotification("Stopped monitoring mailbox state.", "info");
});

// 3. Reset Application State
btnReset.addEventListener("click", () => {
  if (mailboxInstance) {
    mailboxInstance.stopMonitoring();
    mailboxInstance = null;
  }

  // Reset UI Elements
  btnStart.disabled = false;
  btnStop.disabled = true;
  intervalInput.disabled = false;

  isDoorCurrentlyOpen = false;
  openStateConsecutiveCount = 0;

  lightLevelDisplay.textContent = "0.00";
  mailboxGraphic.className = "mailbox-visual closed";
  mailboxIcon.textContent = "📪";
  doorStateBadge.className = "badge badge-closed";
  doorStateBadge.textContent = "Door Closed";

  logPanel.innerHTML = "";
  notificationPanel.innerHTML = "";

  appendLog("[SYSTEM] App reset completed.", "system");
  addNotification("System reset to default initial state.", "info");
});

// Clear log helper
btnClearLogs.addEventListener("click", () => {
  logPanel.innerHTML = "";
});
