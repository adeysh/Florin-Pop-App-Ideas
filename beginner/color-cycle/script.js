// Global Element Connectors
const formatSelect = document.getElementById("formatSelect");
const inputsWrapper = document.getElementById("componentInputsWrapper");
const validationWarning = document.getElementById("validationWarning");
const intervalInput = document.getElementById("intervalInput");
const actionBtn = document.getElementById("actionBtn");
const colorBox = document.getElementById("colorBox");
const currentColorLabel = document.getElementById("currentColorLabel");

let cycleIntervalId = null;
let isCycling = false;

// Runtime Color Tracking State Registry
let currentColorState = { r: 0, g: 0, b: 0, h: 0, s: 50, l: 50 };

// --- Dynamic Input UI Rendering Manager ---
function renderInputFormFields() {
  const format = formatSelect.value;
  inputsWrapper.innerHTML = "";

  if (format === "rgb") {
    inputsWrapper.innerHTML = `
        <div class="component-row">
          <div class="form-group">
            <label>Start Red (Hex)</label>
            <input type="text" id="start_r" value="3F" maxlength="2" class="hex-validate">
          </div>
          <div class="form-group">
            <label>Red Increment</label>
            <input type="number" id="inc_r" value="5">
          </div>
        </div>
        <div class="component-row">
          <div class="form-group">
            <label>Start Green (Hex)</label>
            <input type="text" id="start_g" value="66" maxlength="2" class="hex-validate">
          </div>
          <div class="form-group">
            <label>Green Increment</label>
            <input type="number" id="inc_g" value="10">
          </div>
        </div>
        <div class="component-row">
          <div class="form-group">
            <label>Start Blue (Hex)</label>
            <input type="text" id="start_b" value="EF" maxlength="2" class="hex-validate">
          </div>
          <div class="form-group">
            <label>Blue Increment</label>
            <input type="number" id="inc_b" value="15">
          </div>
        </div>
      `;
    // Attach real-time Hex characters regex input monitor
    document.querySelectorAll(".hex-validate").forEach((input) => {
      input.addEventListener("input", validateHexFields);
    });
  } else {
    // Setup HSL Form Inputs Structure template layout
    inputsWrapper.innerHTML = `
        <div class="component-row">
          <div class="form-group">
            <label>Start Hue (0-360)</label>
            <input type="number" id="start_h" min="0" max="360" value="200">
          </div>
          <div class="form-group">
            <label>Hue Increment</label>
            <input type="number" id="inc_h" value="8">
          </div>
        </div>
        <div class="component-row">
          <div class="form-group">
            <label>Start Sat % (0-100)</label>
            <input type="number" id="start_s" min="0" max="100" value="80">
          </div>
          <div class="form-group">
            <label>Sat Increment</label>
            <input type="number" id="inc_s" value="2">
          </div>
        </div>
        <div class="component-row">
          <div class="form-group">
            <label>Start Light % (0-100)</label>
            <input type="number" id="start_l" min="0" max="100" value="50">
          </div>
          <div class="form-group">
            <label>Light Increment</label>
            <input type="number" id="inc_l" value="1">
          </div>
        </div>
      `;
  }
  updateDisplayCanvasFromInputs();
}

// --- Regex Validation Engine ---
function validateHexFields() {
  const hexRegex = /^[0-9A-Fa-f]{1,2}$/;
  const elements = document.querySelectorAll(".hex-validate");
  let hasError = false;

  elements.forEach((el) => {
    if (el.value.trim() !== "" && !hexRegex.test(el.value)) {
      hasError = true;
    }
  });

  if (hasError) {
    validationWarning.classList.remove("hidden");
    actionBtn.disabled = true;
  } else {
    validationWarning.classList.add("hidden");
    actionBtn.disabled = false;
    updateDisplayCanvasFromInputs();
  }
}

// --- Dynamic Color Calculations & State Mapping ---
function updateDisplayCanvasFromInputs() {
  const format = formatSelect.value;

  if (format === "rgb") {
    const rVal = document.getElementById("start_r").value || "00";
    const gVal = document.getElementById("start_g").value || "00";
    const bVal = document.getElementById("start_b").value || "00";

    currentColorState.r = parseInt(rVal, 16) || 0;
    currentColorState.g = parseInt(gVal, 16) || 0;
    currentColorState.b = parseInt(bVal, 16) || 0;
  } else {
    currentColorState.h =
      parseInt(document.getElementById("start_h").value) || 0;
    currentColorState.s =
      parseInt(document.getElementById("start_s").value) || 0;
    currentColorState.l =
      parseInt(document.getElementById("start_l").value) || 0;
  }
  refreshColorCanvasDOM();
}

function refreshColorCanvasDOM() {
  const format = formatSelect.value;
  if (format === "rgb") {
    const hexStr = `#${convertToHexSegment(currentColorState.r)}${convertToHexSegment(currentColorState.g)}${convertToHexSegment(currentColorState.b)}`;
    colorBox.style.backgroundColor = hexStr;
    currentColorLabel.textContent = hexStr.toUpperCase();
  } else {
    const hslStr = `hsl(${currentColorState.h}, ${currentColorState.s}%, ${currentColorState.l}%)`;
    colorBox.style.backgroundColor = hslStr;
    currentColorLabel.textContent = hslStr;
  }
}

function convertToHexSegment(num) {
  return num.toString(16).padStart(2, "0");
}

// --- Runtime Loops Optimization Execution Logic ---
function executeColorCycleStep() {
  const format = formatSelect.value;

  if (format === "rgb") {
    const incR = parseInt(document.getElementById("inc_r").value) || 0;
    const incG = parseInt(document.getElementById("inc_g").value) || 0;
    const incB = parseInt(document.getElementById("inc_b").value) || 0;

    // Mathematical Loop wrap-around boundary constraint processing logic (0-255)
    currentColorState.r = (currentColorState.r + incR + 256) % 256;
    currentColorState.g = (currentColorState.g + incG + 256) % 256;
    currentColorState.b = (currentColorState.b + incB + 256) % 256;
  } else {
    const incH = parseInt(document.getElementById("inc_h").value) || 0;
    const incS = parseInt(document.getElementById("inc_s").value) || 0;
    const incL = parseInt(document.getElementById("inc_l").value) || 0;

    // Hue loops cleanly around 360 degrees circle spectrum grid layout
    currentColorState.h = (currentColorState.h + incH + 360) % 360;

    // Saturation and Lightness clamp tightly between standard absolute 0% to 100% ranges
    currentColorState.s = Math.min(
      100,
      Math.max(0, currentColorState.s + incS),
    );
    currentColorState.l = Math.min(
      100,
      Math.max(0, currentColorState.l + incL),
    );
  }
  refreshColorCanvasDOM();
}

function startCycling() {
  isCycling = true;
  actionBtn.textContent = "Stop";
  actionBtn.className = "btn btn-stop";

  // Toggle input lock states across runtime execution scopes
  toggleFormControlsInputState(true);

  const stepSpeed = parseInt(intervalInput.value) || 250;
  cycleIntervalId = setInterval(executeColorCycleStep, stepSpeed);
}

function stopCycling() {
  isCycling = false;
  actionBtn.textContent = "Start";
  actionBtn.className = "btn btn-start";

  // Release input locks cleanly
  toggleFormControlsInputState(false);
  clearInterval(cycleIntervalId);
}

function toggleFormControlsInputState(shouldDisable) {
  formatSelect.disabled = shouldDisable;
  intervalInput.disabled = shouldDisable;
  const inputs = inputsWrapper.querySelectorAll("input");
  inputs.forEach((input) => (input.disabled = shouldDisable));
}

// --- Configuration Event Listeners ---
actionBtn.addEventListener("click", () => {
  if (isCycling) stopCycling();
  else startCycling();
});

formatSelect.addEventListener("change", renderInputFormFields);

// Real-time component tracking configurations update handlers
inputsWrapper.addEventListener("input", (e) => {
  if (!isCycling && !e.target.classList.contains("hex-validate")) {
    updateDisplayCanvasFromInputs();
  }
});

// Initialization Sequence Execution Entry Trigger
renderInputFormFields();
