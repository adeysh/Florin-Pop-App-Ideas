// Global App Elements
const toggleBtn = document.getElementById("toggleBtn");
const rowCountInput = document.getElementById("rowCountInput");
const speedInput = document.getElementById("speedInput");
const speedVal = document.getElementById("speedVal");
const intensityInput = document.getElementById("intensityInput");
const intensityVal = document.getElementById("intensityVal");
const individualControls = document.getElementById("individualControls");
const lightsDisplay = document.getElementById("lightsDisplay");

// Default parameters for the 7 unique light configurations
const defaultColors = [
  "#ff0000",
  "#ff7f00",
  "#ffff00",
  "#00ff00",
  "#00ffff",
  "#0000ff",
  "#8b00ff",
];
const lightConfigs = Array.from({ length: 7 }, (_, i) => ({
  color: defaultColors[i],
  size: 40, // default size in pixels
}));

let animationInterval = null;
let activeIndex = 0;
let isRunning = false;

// --- Initialize Config UI Elements ---
function buildConfiguratorUI() {
  individualControls.innerHTML = "";
  lightConfigs.forEach((config, idx) => {
    const row = document.createElement("div");
    row.className = "config-row";

    row.innerHTML = `
        <span>L${idx + 1}:</span>
        <input type="color" data-index="${idx}" value="${config.color}" class="color-picker">
        <input type="range" data-index="${idx}" min="20" max="70" value="${config.size}" class="size-slider">
      `;
    individualControls.appendChild(row);
  });
}

// --- Render Display Stage Grid Structure ---
function renderLightsDisplay() {
  lightsDisplay.innerHTML = "";

  // FIX 1: Provide a solid fallback value (3) if the browser value isn't parsed correctly on load
  const numRows =
    parseInt(rowCountInput.value) ||
    parseInt(rowCountInput.getAttribute("value")) ||
    3;

  for (let r = 0; r < numRows; r++) {
    const rowEl = document.createElement("div");
    rowEl.className = "light-row";

    for (let c = 0; c < 7; c++) {
      const circle = document.createElement("div");
      circle.className = `circle col-${c}`;

      // Load custom sizes & baseline styles
      applyLightStyles(circle, c);
      rowEl.appendChild(circle);
    }
    lightsDisplay.appendChild(rowEl);
  }

  // Maintain state visually if running
  if (isRunning) updateIlluminationDOM();
}

function applyLightStyles(element, colIndex) {
  const config = lightConfigs[colIndex];
  element.style.width = `${config.size}px`;
  element.style.height = `${config.size}px`;
  element.style.backgroundColor = config.color;
}

// --- Animation Core Sequence ---
function stepAnimation() {
  activeIndex = (activeIndex + 1) % 7;
  updateIlluminationDOM();
}

function updateIlluminationDOM() {
  const maxGlowSpread = intensityInput.value;

  for (let c = 0; c < 7; c++) {
    const columns = document.querySelectorAll(`.col-${c}`);
    columns.forEach((el) => {
      if (c === activeIndex) {
        // Illuminate Target Node
        el.style.opacity = "1";
        el.style.transform = "scale(1.15)";
        el.style.boxShadow = `0 0 ${maxGlowSpread}px ${parseInt(maxGlowSpread) / 2}px ${lightConfigs[c].color}`;
      } else {
        // Revert to baseline state (dimmed but visible)
        el.style.opacity = "0.2";
        el.style.transform = "scale(1.0)";
        el.style.boxShadow =
          "inset 0 -4px 8px rgba(0, 0, 0, 0.5), inset 0 4px 8px rgba(255, 255, 255, 0.2)";
      }
    });
  }
}

function startAnimation() {
  isRunning = true;
  toggleBtn.textContent = "Stop Display";
  toggleBtn.classList.add("running");

  // FIX 2: Trigger the illumination instantly on click so it doesn't wait for the interval timer
  updateIlluminationDOM();

  animationInterval = setInterval(stepAnimation, parseInt(speedInput.value));
}

function stopAnimation() {
  isRunning = false;
  toggleBtn.textContent = "Start Animation";
  toggleBtn.classList.remove("running");
  clearInterval(animationInterval);

  // Reset all bulbs to baseline resting state cleanly upon stopping
  document.querySelectorAll(".circle").forEach((el) => {
    el.style.opacity = "0.2";
    el.style.transform = "scale(1.0)";
    el.style.boxShadow =
      "inset 0 -4px 8px rgba(0, 0, 0, 0.5), inset 0 4px 8px rgba(255, 255, 255, 0.2)";
  });
}

// --- Dynamic Form Event Handlers ---
individualControls.addEventListener("input", (e) => {
  const idx = parseInt(e.target.dataset.index);
  if (isNaN(idx)) return;

  if (e.target.classList.contains("color-picker")) {
    lightConfigs[idx].color = e.target.value;
  } else if (e.target.classList.contains("size-slider")) {
    lightConfigs[idx].size = e.target.value;
  }

  document.querySelectorAll(`.col-${idx}`).forEach((el) => {
    applyLightStyles(el, idx);
  });
  if (isRunning) updateIlluminationDOM();
});

// Listen to both 'input' and 'change' for instant rendering updates
rowCountInput.addEventListener("input", () => {
  let val = parseInt(rowCountInput.value);
  if (val < 1) rowCountInput.value = 1;
  if (val > 7) rowCountInput.value = 7;
  renderLightsDisplay();
});

speedInput.addEventListener("input", () => {
  speedVal.textContent = `${speedInput.value}ms`;
  if (isRunning) {
    clearInterval(animationInterval);
    animationInterval = setInterval(stepAnimation, parseInt(speedInput.value));
  }
});

intensityInput.addEventListener("input", () => {
  intensityVal.textContent = `${intensityInput.value}px`;
  if (isRunning) updateIlluminationDOM();
});

toggleBtn.addEventListener("click", () => {
  if (isRunning) stopAnimation();
  else startAnimation();
});

// Startup Orchestration
buildConfiguratorUI();
renderLightsDisplay();
