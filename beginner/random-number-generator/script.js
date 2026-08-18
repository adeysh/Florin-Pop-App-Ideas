// DOM Elements
const form = document.getElementById("generatorForm");
const minInput = document.getElementById("minVal");
const maxInput = document.getElementById("maxVal");
const decimalToggle = document.getElementById("decimalToggle");
const precisionGroup = document.getElementById("precisionGroup");
const decimalPlacesInput = document.getElementById("decimalPlaces");
const resultValue = document.getElementById("resultValue");
const errorMsg = document.getElementById("errorMsg");
const copyBtn = document.getElementById("copyBtn");

// Toggle Precision Input when Decimal Option is Checked
decimalToggle.addEventListener("change", () => {
  if (decimalToggle.checked) {
    precisionGroup.classList.remove("hidden");
  } else {
    precisionGroup.classList.add("hidden"); // DOM Elements
    const form = document.getElementById("generatorForm");
    const minInput = document.getElementById("minVal");
    const maxInput = document.getElementById("maxVal");
    const decimalToggle = document.getElementById("decimalToggle");
    const precisionGroup = document.getElementById("precisionGroup");
    const decimalPlacesInput = document.getElementById("decimalPlaces");
    const resultValue = document.getElementById("resultValue");
    const errorMsg = document.getElementById("errorMsg");
    const copyBtn = document.getElementById("copyBtn");

    // Toggle Precision Input when Decimal Option is Checked
    decimalToggle.addEventListener("change", () => {
      if (decimalToggle.checked) {
        precisionGroup.classList.remove("hidden");
      } else {
        precisionGroup.classList.add("hidden");
      }
    });

    // Form Submission / Generate Number
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      generateRandomNumber();
    });

    function generateRandomNumber() {
      hideError();

      const min = parseFloat(minInput.value);
      const max = parseFloat(maxInput.value);
      const allowDecimals = decimalToggle.checked;
      const precision = parseInt(decimalPlacesInput.value) || 2;

      // Validation
      if (isNaN(min) || isNaN(max)) {
        showError("Please enter valid numeric values for Minimum and Maximum.");
        return;
      }

      if (min >= max) {
        showError("Minimum value must be strictly less than Maximum value.");
        return;
      }

      let randomNumber;

      if (allowDecimals) {
        // Generate float between min and max
        const rawVal = Math.random() * (max - min) + min;
        randomNumber = rawVal.toFixed(precision);
      } else {
        // Generate integer between min and max (inclusive)
        const minCeil = Math.ceil(min);
        const maxFloor = Math.floor(max);

        if (minCeil > maxFloor) {
          showError("No whole integers exist within this range.");
          return;
        }

        randomNumber =
          Math.floor(Math.random() * (maxFloor - minCeil + 1)) + minCeil;
      }

      // Display Result with visual animation
      displayResult(randomNumber);
    }

    function displayResult(val) {
      resultValue.textContent = val;

      // Animation effect
      resultValue.classList.remove("pop");
      void resultValue.offsetWidth; // Trigger reflow
      resultValue.classList.add("pop");
    }

    function showError(message) {
      errorMsg.textContent = message;
      errorMsg.classList.remove("hidden");
    }

    function hideError() {
      errorMsg.textContent = "";
      errorMsg.classList.add("hidden");
    }

    // Copy to Clipboard Feature
    copyBtn.addEventListener("click", () => {
      const textToCopy = resultValue.textContent.trim();

      if (textToCopy === "--") return;

      navigator.clipboard
        .writeText(textToCopy)
        .then(() => {
          const originalText = copyBtn.textContent;
          copyBtn.textContent = "✓ Copied!";

          setTimeout(() => {
            copyBtn.textContent = originalText;
          }, 1500);
        })
        .catch((err) => {
          console.error("Copy failed:", err);
        });
    });
  }
});

// Form Submission / Generate Number
form.addEventListener("submit", (e) => {
  e.preventDefault();
  generateRandomNumber();
});

function generateRandomNumber() {
  hideError();

  const min = parseFloat(minInput.value);
  const max = parseFloat(maxInput.value);
  const allowDecimals = decimalToggle.checked;
  const precision = parseInt(decimalPlacesInput.value) || 2;

  // Validation
  if (isNaN(min) || isNaN(max)) {
    showError("Please enter valid numeric values for Minimum and Maximum.");
    return;
  }

  if (min >= max) {
    showError("Minimum value must be strictly less than Maximum value.");
    return;
  }

  let randomNumber;

  if (allowDecimals) {
    // Generate float between min and max
    const rawVal = Math.random() * (max - min) + min;
    randomNumber = rawVal.toFixed(precision);
  } else {
    // Generate integer between min and max (inclusive)
    const minCeil = Math.ceil(min);
    const maxFloor = Math.floor(max);

    if (minCeil > maxFloor) {
      showError("No whole integers exist within this range.");
      return;
    }

    randomNumber =
      Math.floor(Math.random() * (maxFloor - minCeil + 1)) + minCeil;
  }

  // Display Result with visual animation
  displayResult(randomNumber);
}

function displayResult(val) {
  resultValue.textContent = val;

  // Animation effect
  resultValue.classList.remove("pop");
  void resultValue.offsetWidth; // Trigger reflow
  resultValue.classList.add("pop");
}

function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.remove("hidden");
}

function hideError() {
  errorMsg.textContent = "";
  errorMsg.classList.add("hidden");
}

// Copy to Clipboard Feature
copyBtn.addEventListener("click", () => {
  const textToCopy = resultValue.textContent.trim();

  if (textToCopy === "--") return;

  navigator.clipboard
    .writeText(textToCopy)
    .then(() => {
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "✓ Copied!";

      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1500);
    })
    .catch((err) => {
      console.error("Copy failed:", err);
    });
});
