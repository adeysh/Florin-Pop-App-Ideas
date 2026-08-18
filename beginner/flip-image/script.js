const matrixGrid = document.getElementById("matrixGrid");
const imageUrlInput = document.getElementById("imageUrlInput");
const btnDisplay = document.getElementById("btnDisplay");
const errorMessage = document.getElementById("errorMessage");

// Track the unique state values for each of the 4 cells in the grid matrix
// x: 1 (Normal) or -1 (Flipped Horizontally)
// y: 1 (Normal) or -1 (Flipped Vertically)
const cellTransformStates = [
  { x: 1, y: 1 },
  { x: 1, y: 1 },
  { x: 1, y: 1 },
  { x: 1, y: 1 },
];

/**
 * Initializes the 2x2 grid structure inside the DOM container workspace
 */
function buildMatrixLayout(imgUrl) {
  matrixGrid.innerHTML = ""; // Wipes the workspace clean

  for (let i = 0; i < 4; i++) {
    const cell = document.createElement("div");
    cell.className = "matrix-cell";
    cell.setAttribute("data-index", i);

    cell.innerHTML = `
        <div class="image-wrapper">
          <img src="${imgUrl}" id="img-target-${i}" alt="Transformation Frame Asset ${i + 1}">
        </div>
        <div class="control-overlay">
          <button class="nav-btn btn-up" data-dir="up" title="Flip Vertically">▲</button>
          <button class="nav-btn btn-left" data-dir="left" title="Flip Horizontally">◀</button>
          <button class="nav-btn btn-right" data-dir="right" title="Flip Horizontally">▶</button>
          <button class="nav-btn btn-down" data-dir="down" title="Flip Vertically">▼</button>
        </div>
      `;

    matrixGrid.appendChild(cell);
    // Re-apply existing rotation transformations if update pipeline triggered mid-session
    updateCellTransformCSS(i);
  }
}

/**
 * Computes and applies structural scale modifications using state values
 */
function updateCellTransformCSS(index) {
  const imgElement = document.getElementById(`img-target-${index}`);
  if (imgElement) {
    const state = cellTransformStates[index];
    // Construct native transformation matrix target vector mapping parameters cleanly
    imgElement.style.transform = `scale(${state.x}, ${state.y})`;
  }
}

/**
 * Handles incoming interactive actions from the arrow button overlay controllers
 */
function handleFlipAction(cellIndex, direction) {
  const state = cellTransformStates[cellIndex];

  if (direction === "left" || direction === "right") {
    // Horizontal inversion sequence
    state.x = state.x === 1 ? -1 : 1;
  } else if (direction === "up" || direction === "down") {
    // Vertical inversion sequence
    state.y = state.y === 1 ? -1 : 1;
  }

  updateCellTransformCSS(cellIndex);
}

/**
 * Asynchronous validation engine logic that verifies URLs before updating the grid layout
 */
function validateAndInjectAsset() {
  const targetUrl = imageUrlInput.value.trim();

  if (!targetUrl) {
    displayError(
      "URL value channel cannot evaluate blank destination pointers.",
    );
    return;
  }

  // Hide existing error messages before starting validation
  errorMessage.classList.add("hidden");
  btnDisplay.disabled = true;
  btnDisplay.textContent = "Loading...";

  // Construct an isolated in-memory testing probe element to monitor the asset load state
  const testerImage = new Image();

  testerImage.onload = () => {
    // Asset loaded successfully. Update all 4 cells.
    buildMatrixLayout(targetUrl);
    btnDisplay.disabled = false;
    btnDisplay.textContent = "Display Image";
  };

  testerImage.onerror = () => {
    // Load failed. Revert interface states and surface error boundaries.
    displayError(
      "Failed to resolve image asset pipeline. Verify URL host routing boundaries.",
    );
    btnDisplay.disabled = false;
    btnDisplay.textContent = "Display Image";
  };

  testerImage.src = targetUrl;
}

function displayError(msg) {
  errorMessage.textContent = `⚠️ ${msg}`;
  errorMessage.classList.remove("hidden");
}

// --- Dynamic Central Event Delegation System Engine ---
matrixGrid.addEventListener("click", (event) => {
  const targetBtn = event.target.closest(".nav-btn");
  if (!targetBtn) return; // Ignore clicks that miss control nodes

  const cellElement = targetBtn.closest(".matrix-cell");
  const cellIndex = parseInt(cellElement.getAttribute("data-index"), 10);
  const direction = targetBtn.getAttribute("data-dir");

  handleFlipAction(cellIndex, direction);
});

btnDisplay.addEventListener("click", validateAndInjectAsset);

// Allow running pipeline evaluation triggers via Standard Keyboard Return key bindings
imageUrlInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    validateAndInjectAsset();
  }
});

// Initial Boot sequence configuration using default profile metrics
buildMatrixLayout(imageUrlInput.value);
