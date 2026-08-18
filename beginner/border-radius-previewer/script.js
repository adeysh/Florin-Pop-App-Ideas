const previewBox = document.getElementById("previewBox");
const cssOutput = document.getElementById("cssOutput");
const copyBtn = document.getElementById("copyBtn");

// Grab all range inputs
const inputs = document.querySelectorAll('input[type="range"]');

// Object mapping input IDs to their respective value span elements
const valueDisplays = {
  tlx: document.getElementById("tlx-val"),
  trx: document.getElementById("trx-val"),
  brx: document.getElementById("brx-val"),
  blx: document.getElementById("blx-val"),
  tly: document.getElementById("tly-val"),
  try: document.getElementById("try-val"),
  bry: document.getElementById("bry-val"),
  bly: document.getElementById("bly-val"),
};

// Function to calculate and apply the border radius
function updateBorderRadius() {
  // Get values from inputs
  const tlx = document.getElementById("tlx").value;
  const trx = document.getElementById("trx").value;
  const brx = document.getElementById("brx").value;
  const blx = document.getElementById("blx").value;

  const tly = document.getElementById("tly").value;
  const tryVal = document.getElementById("try").value;
  const bry = document.getElementById("bry").value;
  const bly = document.getElementById("bly").value;

  // Update the text spans next to sliders
  valueDisplays.tlx.textContent = `${tlx}%`;
  valueDisplays.trx.textContent = `${trx}%`;
  valueDisplays.brx.textContent = `${brx}%`;
  valueDisplays.blx.textContent = `${blx}%`;

  valueDisplays.tly.textContent = `${tly}%`;
  valueDisplays.try.textContent = `${tryVal}%`;
  valueDisplays.bry.textContent = `${bry}%`;
  valueDisplays.bly.textContent = `${bly}%`;

  // Construct the 8-value border-radius string
  const borderRadiusString = `${tlx}% ${trx}% ${brx}% ${blx}% / ${tly}% ${tryVal}% ${bry}% ${bly}%`;

  // Apply to the preview box
  previewBox.style.borderRadius = borderRadiusString;

  // Update the output text field
  cssOutput.value = `border-radius: ${borderRadiusString};`;
}

// Attach event listeners to all sliders
inputs.forEach((input) => {
  input.addEventListener("input", updateBorderRadius);
});

// Handle Copy to Clipboard
copyBtn.addEventListener("click", () => {
  // Select the text field
  cssOutput.select();
  cssOutput.setSelectionRange(0, 99999); // For mobile devices

  // Use the modern Clipboard API
  navigator.clipboard
    .writeText(cssOutput.value)
    .then(() => {
      // Temporarily change button text to show success
      const originalText = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = originalText;
      }, 1500);
    })
    .catch((err) => {
      console.error("Failed to copy: ", err);
    });
});

// Initialize the UI on first load
updateBorderRadius();
