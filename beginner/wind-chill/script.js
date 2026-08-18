// App State
let currentUnit = "metric"; // 'metric' or 'english'
let lastCalculatedState = { temp: null, speed: null, unit: null };

// DOM Elements
const unitMetricBtn = document.getElementById("unitMetricBtn");
const unitEnglishBtn = document.getElementById("unitEnglishBtn");
const temperatureInput = document.getElementById("temperatureInput");
const windSpeedInput = document.getElementById("windSpeedInput");
const tempUnitLabel = document.getElementById("tempUnitLabel");
const windUnitLabel = document.getElementById("windUnitLabel");
const calculateBtn = document.getElementById("calculateBtn");
const statusBanner = document.getElementById("statusBanner");
const resultValue = document.getElementById("resultValue");
const resultDetails = document.getElementById("resultDetails");

/**
 * Calculates Wind Chill Factor using standard Meteorological Formulas
 *
 * Metric Formula (°C, km/h):
 * T_wc = 13.12 + 0.6215*T - 11.37*(V^0.16) + 0.3965*T*(V^0.16)
 * Valid for T <= 10°C and V > 4.8 km/h
 *
 * English Formula (°F, mph):
 * T_wc = 35.74 + 0.6215*T - 35.75*(V^0.16) + 0.4275*T*(V^0.16)
 * Valid for T <= 50°F and V > 3.0 mph
 */
function calculateWindChill(temp, speed, unit) {
  if (unit === "metric") {
    return (
      13.12 +
      0.6215 * temp -
      11.37 * Math.pow(speed, 0.16) +
      0.3965 * temp * Math.pow(speed, 0.16)
    );
  } else {
    return (
      35.74 +
      0.6215 * temp -
      35.75 * Math.pow(speed, 0.16) +
      0.4275 * temp * Math.pow(speed, 0.16)
    );
  }
}

// Banner Message Handler
function showStatus(message, type = "warning") {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
}

function clearStatus() {
  statusBanner.textContent = "";
  statusBanner.classList.add("hidden");
}

// Switch Measurement Units
function setMeasurementSystem(unit) {
  if (currentUnit === unit) return;

  currentUnit = unit;

  if (unit === "metric") {
    unitMetricBtn.classList.add("active");
    unitEnglishBtn.classList.remove("active");
    tempUnitLabel.textContent = "°C";
    windUnitLabel.textContent = "km/h";
  } else {
    unitEnglishBtn.classList.add("active");
    unitMetricBtn.classList.remove("active");
    tempUnitLabel.textContent = "°F";
    windUnitLabel.textContent = "mph";
  }

  // Clear previous state and trigger live evaluation
  lastCalculatedState = { temp: null, speed: null, unit: null };
  processCalculation({ isExplicitButtonClick: false });
}

// Primary Calculation Function
function processCalculation(options = { isExplicitButtonClick: false }) {
  clearStatus();

  const tempVal = temperatureInput.value.trim();
  const speedVal = windSpeedInput.value.trim();

  // 1. Validation: Ensure both fields are entered
  if (tempVal === "" || speedVal === "") {
    if (options.isExplicitButtonClick) {
      showStatus(
        "⚠️ Error: Please enter both actual temperature and wind speed.",
        "error",
      );
    }
    resultValue.textContent = "--";
    resultDetails.textContent = "Enter valid temperature and wind speed above.";
    return;
  }

  const temp = parseFloat(tempVal);
  const speed = parseFloat(speedVal);

  if (isNaN(temp) || isNaN(speed)) {
    showStatus("⚠️ Error: Please enter valid numeric values.", "error");
    return;
  }

  // 2. Bonus Feature: Prompt user if inputs have not changed since last calculation
  if (
    options.isExplicitButtonClick &&
    temp === lastCalculatedState.temp &&
    speed === lastCalculatedState.speed &&
    currentUnit === lastCalculatedState.unit
  ) {
    showStatus(
      "ℹ️ Inputs have not changed. Please modify temperature or wind speed to recalculate.",
      "info",
    );
    return;
  }

  // Thresholds for formula applicability
  const maxTemp = currentUnit === "metric" ? 10 : 50;
  const minSpeed = currentUnit === "metric" ? 4.8 : 3.0;
  const tempUnit = currentUnit === "metric" ? "°C" : "°F";
  const speedUnit = currentUnit === "metric" ? "km/h" : "mph";

  // Check if conditions warrant wind chill calculation
  if (temp > maxTemp || speed < minSpeed) {
    const reason =
      temp > maxTemp
        ? `temperature must be ≤ ${maxTemp}${tempUnit}`
        : `wind speed must be > ${minSpeed} ${speedUnit}`;

    showStatus(
      `⚠️ Wind chill factor formula is not applicable: ${reason}. At these conditions, perceived temperature equals actual air temperature.`,
      "warning",
    );

    resultValue.textContent = `${temp.toFixed(1)}${tempUnit}`;
    resultDetails.textContent = `No cooling effect applied (Perceived = Actual Temperature).`;

    // Save last state
    lastCalculatedState = { temp, speed, unit: currentUnit };
    return;
  }

  // Compute Wind Chill
  const windChill = calculateWindChill(temp, speed, currentUnit);

  // 3. Bonus Feature: Assert / Error check if wind chill >= actual temperature
  console.assert(
    windChill < temp,
    `Assertion Failure: Wind chill (${windChill.toFixed(1)}) must be less than actual temperature (${temp}).`,
  );

  if (windChill >= temp) {
    showStatus(
      "⚠️ Internal Error: The resulting wind chill factor is greater than or equal to the actual temperature.",
      "error",
    );
    resultValue.textContent = "Error";
    resultDetails.textContent = "Invalid result produced by calculations.";
    return;
  }

  // Success Output
  resultValue.textContent = `${windChill.toFixed(1)}${tempUnit}`;
  const tempDrop = (temp - windChill).toFixed(1);
  resultDetails.textContent = `Wind speeds make it feel ${tempDrop}${tempUnit} colder than actual temperature (${temp}${tempUnit}).`;

  // Update last calculated state
  lastCalculatedState = { temp, speed, unit: currentUnit };
}

// Event Listeners
unitMetricBtn.addEventListener("click", () => setMeasurementSystem("metric"));
unitEnglishBtn.addEventListener("click", () => setMeasurementSystem("english"));

// Bonus Feature 3: Auto-calculate whenever temperature or wind speed changes
temperatureInput.addEventListener("input", () =>
  processCalculation({ isExplicitButtonClick: false }),
);
windSpeedInput.addEventListener("input", () =>
  processCalculation({ isExplicitButtonClick: false }),
);

// Manual Calculate Button click
calculateBtn.addEventListener("click", () =>
  processCalculation({ isExplicitButtonClick: true }),
);
