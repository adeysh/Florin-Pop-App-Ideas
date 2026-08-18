// Global DOM Connector Nodes
const eventForm = document.getElementById("eventForm");
const eventNameInput = document.getElementById("eventName");
const eventDateInput = document.getElementById("eventDate");
const eventTimeInput = document.getElementById("eventTime");
const alertConsole = document.getElementById("alertConsole");
const activeTimersGrid = document.getElementById("activeTimersGrid");
const emptyPlaceholder = document.getElementById("emptyPlaceholder");

// In-Memory Global Array Registry containing state data models
let trackedEvents = [];

// --- Initialize Framework and LocalStorage Operations ---
function initApp() {
  const rawData = localStorage.getItem("countdown_events");
  if (rawData) {
    try {
      trackedEvents = JSON.parse(rawData);
    } catch (e) {
      trackedEvents = [];
    }
  }

  // Core Engine Loop Hook setup (Runs loop update calculations every 1000ms)
  setInterval(updateAllActiveClocks, 1000);
  renderAllEventCards();
}

function saveToStorage() {
  localStorage.setItem("countdown_events", JSON.stringify(trackedEvents));
}

// --- Form Action and Custom Precision Math Validation ---
eventForm.addEventListener("submit", (e) => {
  e.preventDefault();
  alertConsole.classList.add("hidden");
  alertConsole.innerHTML = "";

  const name = eventNameInput.value.trim();
  const dateVal = eventDateInput.value;
  const timeVal = eventTimeInput.value;

  let errorLogs = [];

  // User Story 1: Check if Name field evaluates blank
  if (!name) {
    errorLogs.push("• Event Title cannot be left blank.");
  }

  // User Story 2: Check for presence of fundamental target dates fields
  if (!dateVal) {
    errorLogs.push("• A valid Target Date selection is required.");
  }

  if (errorLogs.length > 0) {
    displayWarnings(errorLogs);
    return;
  }

  // Deconstruct fields layout parameters manually to compute precise local target objects
  // This systematically protects against browser UTC date shift variations.
  const dateParts = dateVal.split("-"); // [YYYY, MM, DD]
  const year = parseInt(dateParts[0], 10);
  const month = parseInt(dateParts[1], 10) - 1; // 0-indexed months
  const day = parseInt(dateParts[2], 10);

  let hours = 0;
  let minutes = 0;

  if (timeVal) {
    const timeParts = timeVal.split(":"); // [HH, MM]
    hours = parseInt(timeParts[0], 10);
    minutes = parseInt(timeParts[1], 10);
  }

  // User Story Constraints: Fallback automatically to Local Midnight if time string values match blank
  const targetTimestamp = new Date(
    year,
    month,
    day,
    hours,
    minutes,
    0,
    0,
  ).getTime();
  const currentTimestamp = Date.now();

  // User Story 3: Check for invalid timestamps or past calendar frames
  if (isNaN(targetTimestamp)) {
    errorLogs.push(
      "• The provided date or time values are structurally malformed.",
    );
  } else if (targetTimestamp <= currentTimestamp) {
    errorLogs.push(
      "• Scheduled milestones must be targets configured in the future.",
    );
  }

  // User Story 4: Check if the value overflows the precision of the countdown timer.
  // Setting a strict boundary at 100 years out prevents layout precision issues.
  const maxFutureHorizonLimit =
    currentTimestamp + 100 * 365.25 * 24 * 60 * 60 * 1000; // 100 Earth Calendar Years

  if (targetTimestamp > maxFutureHorizonLimit) {
    errorLogs.push(
      "• Target exceeds calculation bounds (Maximum scheduling horizon limit cap is 100 years).",
    );
  }

  if (errorLogs.length > 0) {
    displayWarnings(errorLogs);
    return;
  }

  // Append verified object model record item
  const newEvent = {
    id: "evt_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
    name: name,
    targetTime: targetTimestamp,
    displayDateString: `${dateVal} ${timeVal ? timeVal : "00:00 (Midnight)"}`,
    alerted: false,
  };

  trackedEvents.push(newEvent);
  saveToStorage();
  renderAllEventCards();

  // Clear forms parameters targets safely
  eventForm.reset();
});

function displayWarnings(logs) {
  alertConsole.innerHTML = logs.join("<br>");
  alertConsole.classList.remove("hidden");
}

// --- Dynamic DOM Card Rendering Engines ---
function renderAllEventCards() {
  // Clear everything except structural base dynamic layers placeholder template layouts
  const cards = activeTimersGrid.querySelectorAll(".countdown-card");
  cards.forEach((c) => c.remove());

  if (trackedEvents.length === 0) {
    emptyPlaceholder.classList.remove("hidden");
    return;
  }

  emptyPlaceholder.classList.add("hidden");

  trackedEvents.forEach((evt) => {
    const card = document.createElement("div");
    card.className = "countdown-card";
    card.setAttribute("data-id", evt.id);

    card.innerHTML = `
        <div class="card-header">
          <span class="card-title">${escapeHTML(evt.name)}</span>
          <button class="btn-delete" title="Remove Tracker">✖</button>
        </div>
        <div class="time-display-grid">
          <div class="time-segment"><span class="segment-num data-d">00</span><span class="segment-label">Days</span></div>
          <div class="time-segment"><span class="segment-num data-h">00</span><span class="segment-label">Hours</span></div>
          <div class="time-segment"><span class="segment-num data-m">00</span><span class="segment-label">Mins</span></div>
          <div class="time-segment"><span class="segment-num data-s">00</span><span class="segment-label">Secs</span></div>
        </div>
        <div class="card-target-date">Target: ${evt.displayDateString}</div>
      `;

    // Set delete callback hooks routing mapping pipelines
    card.querySelector(".btn-delete").addEventListener("click", () => {
      removeEventItem(evt.id);
    });

    activeTimersGrid.appendChild(card);
  });

  // Fire immediately once to fill numeric configurations data outputs right at start
  updateAllActiveClocks();
}

function removeEventItem(id) {
  trackedEvents = trackedEvents.filter((item) => item.id !== id);
  saveToStorage();
  renderAllEventCards();
}

// --- Core Clock Decrement Loop Processor Engine ---
function updateAllActiveClocks() {
  if (trackedEvents.length === 0) return;

  const now = Date.now();

  trackedEvents.forEach((evt) => {
    const cardNode = activeTimersGrid.querySelector(`[data-id="${evt.id}"]`);
    if (!cardNode) return;

    const deltaMs = evt.targetTime - now;

    let d = 0,
      h = 0,
      m = 0,
      s = 0;

    if (deltaMs > 0) {
      // User Story Calculation Logic: Native mathematical remainder conversions
      s = Math.floor((deltaMs / 1000) % 60);
      m = Math.floor((deltaMs / (1000 * 60)) % 60);
      h = Math.floor((deltaMs / (1000 * 60 * 60)) % 24);
      d = Math.floor(deltaMs / (1000 * 60 * 60 * 24));
    } else {
      // Milestone Target Cap hit! Trigger alert notifications sequence blocks
      if (!evt.alerted) {
        evt.alerted = true;
        saveToStorage();
        // Bonus Alert Rule Trigger execution block asynchronously
        setTimeout(() => {
          alert(
            `🎉 Milestone Reached: "${evt.name}" has officially taken place!`,
          );
        }, 10);
      }
      cardNode.classList.add("reached");
    }

    // Safe update manipulations to text elements inside the DOM
    cardNode.querySelector(".data-d").textContent = String(d).padStart(2, "0");
    cardNode.querySelector(".data-h").textContent = String(h).padStart(2, "0");
    cardNode.querySelector(".data-m").textContent = String(m).padStart(2, "0");
    cardNode.querySelector(".data-s").textContent = String(s).padStart(2, "0");
  });
}

// Basic utility to prevent DOM injection strings vulnerabilities
function escapeHTML(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Launch Initialization Hook Sequence
initApp();
