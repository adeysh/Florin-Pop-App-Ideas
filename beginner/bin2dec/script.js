const binaryInput = document.getElementById("binaryInput");
const convertBtn = document.getElementById("convertBtn");
const decimalOutput = document.getElementById("decimalOutput");
const errorMessage = document.getElementById("errorMessage");

// Listen for button click or the "Enter" key
convertBtn.addEventListener("click", processConversion);
binaryInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    processConversion();
  }
});

function processConversion() {
  const binaryStr = binaryInput.value.trim();

  // Reset previous UI states
  errorMessage.classList.add("hidden");
  errorMessage.textContent = "";
  decimalOutput.value = "";

  // Validation: Check if empty
  if (binaryStr === "") {
    showError("Please enter a binary number.");
    return;
  }

  // Validation: Check if it contains anything other than 0 or 1
  // Using a Regular Expression to test for strictly 0s and 1s
  const isValidBinary = /^[01]+$/.test(binaryStr);

  if (!isValidBinary) {
    showError("Invalid input! Please enter ONLY 0s and 1s.");
    return;
  }

  // Conversion Logic (Strictly no arrays used, relying on Math.pow)
  let decimalResult = 0;
  const length = binaryStr.length;

  for (let i = 0; i < length; i++) {
    // Get the character at the current index and convert to a number
    const digit = Number(binaryStr.charAt(i));

    // Calculate the power of 2 for this position
    // The leftmost digit has the highest power (length - 1 - index)
    const power = length - 1 - i;

    // Calculate using a single mathematical function (Math.pow)
    decimalResult += digit * Math.pow(2, power);
  }

  // Output the result
  decimalOutput.value = decimalResult;
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove("hidden");
}
