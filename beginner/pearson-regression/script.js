// Data Store
let observations = [];

// DOM Elements
const xInput = document.getElementById("xInput");
const yInput = document.getElementById("yInput");
const addBtn = document.getElementById("addBtn");
const calcBtn = document.getElementById("calcBtn");
const clearBtn = document.getElementById("clearBtn");
const errorMessage = document.getElementById("errorMessage");
const tableBody = document.getElementById("tableBody");
const pairCount = document.getElementById("pairCount");
const csvFileInput = document.getElementById("csvFileInput");

// Result Elements
const meanXEl = document.getElementById("meanX");
const meanYEl = document.getElementById("meanY");
const stdDevXEl = document.getElementById("stdDevX");
const stdDevYEl = document.getElementById("stdDevY");
const rValueEl = document.getElementById("rValue");
const rInterpretationEl = document.getElementById("rInterpretation");
const regressionEqEl = document.getElementById("regressionEq");

// Canvas Element
const canvas = document.getElementById("scatterCanvas");
const ctx = canvas.getContext("2d");

/**
 * Validates if a string represents a valid real number
 */
function isValidRealNumber(val) {
  if (val === null || val.trim() === "") return false;
  const num = Number(val);
  return !isNaN(num) && isFinite(num);
}

/**
 * Validates input fields and toggles error message / calculate button status
 */
function validateInputs() {
  const xVal = xInput.value.trim();
  const yVal = yInput.value.trim();

  // Reset error message for real-time check
  errorMessage.classList.add("hidden");
  errorMessage.textContent = "";

  if (xVal !== "" || yVal !== "") {
    if (!isValidRealNumber(xVal) || !isValidRealNumber(yVal)) {
      errorMessage.textContent =
        "Please enter valid real numbers for both X and Y.";
      errorMessage.classList.remove("hidden");
      return false;
    }
  }

  return true;
}

/**
 * Updates Calculate button state based on observation count
 */
function updateButtonStates() {
  pairCount.textContent = observations.length;
  calcBtn.disabled = observations.length < 2;
}

/**
 * Adds an observation pair to the dataset
 */
function addObservation() {
  const xVal = xInput.value.trim();
  const yVal = yInput.value.trim();

  if (!isValidRealNumber(xVal) || !isValidRealNumber(yVal)) {
    errorMessage.textContent =
      "Both X and Y fields must contain valid real numbers.";
    errorMessage.classList.remove("hidden");
    return;
  }

  errorMessage.classList.add("hidden");
  observations.push({ x: parseFloat(xVal), y: parseFloat(yVal) });

  xInput.value = "";
  yInput.value = "";
  xInput.focus();

  renderTable();
  updateButtonStates();
  drawScatterPlot();
}

/**
 * Renders the data table
 */
function renderTable() {
  tableBody.innerHTML = "";
  observations.forEach((obs, idx) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td class="index">${idx + 1}</td>
        <td>${obs.x}</td>
        <td>${obs.y}</td>
        <td><button class="del-row-btn" data-index="${idx}" title="Delete Pair">&times;</button></td>
      `;
    tableBody.appendChild(tr);
  });

  // Delete single row handler
  document.querySelectorAll(".del-row-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const index = parseInt(e.target.getAttribute("data-index"), 10);
      observations.splice(index, 1);
      renderTable();
      updateButtonStates();
      drawScatterPlot();
    });
  });
}

/**
 * Mathematics & Calculation Engine
 */
function calculateRegression() {
  const n = observations.length;
  if (n < 2) return;

  const xVals = observations.map((o) => o.x);
  const yVals = observations.map((o) => o.y);

  // 1. Calculate Means
  const meanX = xVals.reduce((sum, v) => sum + v, 0) / n;
  const meanY = yVals.reduce((sum, v) => sum + v, 0) / n;

  // 2. Calculate Standard Deviations (Sample std dev)
  const varX =
    xVals.reduce((sum, v) => sum + Math.pow(v - meanX, 2), 0) / (n - 1);
  const varY =
    yVals.reduce((sum, v) => sum + Math.pow(v - meanY, 2), 0) / (n - 1);
  const stdDevX = Math.sqrt(varX);
  const stdDevY = Math.sqrt(varY);

  // 3. Covariance & Pearson Correlation (r)
  let covarianceNumerator = 0;
  for (let i = 0; i < n; i++) {
    covarianceNumerator += (xVals[i] - meanX) * (yVals[i] - meanY);
  }

  const denominator = Math.sqrt(
    xVals.reduce((sum, v) => sum + Math.pow(v - meanX, 2), 0) *
      yVals.reduce((sum, v) => sum + Math.pow(v - meanY, 2), 0),
  );

  let r = 0;
  if (denominator !== 0) {
    r = covarianceNumerator / denominator;
  }

  // 4. Slope (m) and Intercept (b) for y = mx + b
  const sumSqX = xVals.reduce((sum, v) => sum + Math.pow(v - meanX, 2), 0);
  const slope = sumSqX !== 0 ? covarianceNumerator / sumSqX : 0;
  const intercept = meanY - slope * meanX;

  // Display Numerical Results
  meanXEl.textContent = meanX.toFixed(3);
  meanYEl.textContent = meanY.toFixed(3);
  stdDevXEl.textContent = stdDevX.toFixed(3);
  stdDevYEl.textContent = stdDevY.toFixed(3);
  rValueEl.textContent = r.toFixed(4);

  // Interpretation logic
  const absR = Math.abs(r);
  let interpretation = "";
  if (absR < 0.3) {
    interpretation = "No correlation / Negligible relationship";
  } else if (absR < 0.7) {
    interpretation = `Neutral / Moderate ${r > 0 ? "positive" : "negative"} correlation`;
  } else {
    interpretation = `Some correlation / Strong ${r > 0 ? "positive" : "negative"} correlation`;
  }

  rInterpretationEl.textContent = interpretation;
  regressionEqEl.textContent = `Regression Line: y = ${slope.toFixed(3)}x ${intercept >= 0 ? "+" : "-"} ${Math.abs(intercept).toFixed(3)}`;

  // Render Canvas with points and regression line
  drawScatterPlot({ slope, intercept, isCalculated: true });
}

/**
 * Custom Canvas Scatter Plot Renderer
 */
function drawScatterPlot(regression = null) {
  const width = canvas.width;
  const height = canvas.height;
  const padding = 40;

  ctx.clearRect(0, 0, width, height);

  // Background
  ctx.fillStyle = "#0b1120";
  ctx.fillRect(0, 0, width, height);

  if (observations.length === 0) {
    ctx.fillStyle = "#94a3b8";
    ctx.font = "14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "Plot will render here after adding data points",
      width / 2,
      height / 2,
    );
    return;
  }

  // Calculate Bounds
  const xVals = observations.map((o) => o.x);
  const yVals = observations.map((o) => o.y);

  let minX = Math.min(...xVals);
  let maxX = Math.max(...xVals);
  let minY = Math.min(...yVals);
  let maxY = Math.max(...yVals);

  // Add padding to scales
  if (minX === maxX) {
    minX -= 1;
    maxX += 1;
  }
  if (minY === maxY) {
    minY -= 1;
    maxY += 1;
  }

  const marginX = (maxX - minX) * 0.1 || 1;
  const marginY = (maxY - minY) * 0.1 || 1;

  minX -= marginX;
  maxX += marginX;
  minY -= marginY;
  maxY += marginY;

  // Coordinate mapping functions
  const mapX = (x) =>
    padding + ((x - minX) / (maxX - minX)) * (width - 2 * padding);
  const mapY = (y) =>
    height - padding - ((y - minY) / (maxY - minY)) * (height - 2 * padding);

  // Draw Grid & Axes
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1;

  ctx.beginPath();
  // X Axis
  ctx.moveTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  // Y Axis
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, height - padding);
  ctx.stroke();

  // Axis Labels
  ctx.fillStyle = "#94a3b8";
  ctx.font = "10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    `X (${minX.toFixed(1)} to ${maxX.toFixed(1)})`,
    width / 2,
    height - 10,
  );

  ctx.save();
  ctx.translate(15, height / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(`Y (${minY.toFixed(1)} to ${maxY.toFixed(1)})`, 0, 0);
  ctx.restore();

  // Plot Points
  observations.forEach((obs) => {
    const cx = mapX(obs.x);
    const cy = mapY(obs.y);

    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#3b82f6";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Draw Regression Line if requested
  if (regression && regression.isCalculated) {
    const startX = minX;
    const startY = regression.slope * startX + regression.intercept;

    const endX = maxX;
    const endY = regression.slope * endX + regression.intercept;

    ctx.beginPath();
    ctx.moveTo(mapX(startX), mapY(startY));
    ctx.lineTo(mapX(endX), mapY(endY));
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

/**
 * Handles CSV / TXT File Upload
 */
function handleFileUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const lines = event.target.result.split(/\r\n|\n/);
    const imported = [];

    lines.forEach((line) => {
      const parts = line.split(/[, \t]+/);
      if (parts.length >= 2) {
        const x = parts[0].trim();
        const y = parts[1].trim();
        if (isValidRealNumber(x) && isValidRealNumber(y)) {
          imported.push({ x: parseFloat(x), y: parseFloat(y) });
        }
      }
    });

    if (imported.length > 0) {
      observations = imported;
      renderTable();
      updateButtonStates();
      drawScatterPlot();
    } else {
      alert("Could not parse valid numerical (X, Y) pairs from file.");
    }
  };
  reader.readAsText(file);
}

// Event Listeners
xInput.addEventListener("input", validateInputs);
yInput.addEventListener("input", validateInputs);

addBtn.addEventListener("click", addObservation);
calcBtn.addEventListener("click", calculateRegression);

clearBtn.addEventListener("click", () => {
  observations = [];
  renderTable();
  updateButtonStates();
  drawScatterPlot();

  meanXEl.textContent = "-";
  meanYEl.textContent = "-";
  stdDevXEl.textContent = "-";
  stdDevYEl.textContent = "-";
  rValueEl.textContent = "-";
  rInterpretationEl.textContent =
    "Add at least 2 data points and click Calculate to view results.";
  regressionEqEl.textContent = "Equation: y = mx + b";
});

csvFileInput.addEventListener("change", handleFileUpload);

// Initial draw
drawScatterPlot();
