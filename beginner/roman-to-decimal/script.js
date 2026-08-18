// DOM Elements
const modeRomanToDecBtn = document.getElementById("modeRomanToDec");
const modeDecToRomanBtn = document.getElementById("modeDecToRoman");
const inputLabel = document.getElementById("inputLabel");
const primaryInput = document.getElementById("primaryInput");
const convertBtn = document.getElementById("convertBtn");
const errorMsg = document.getElementById("errorMsg");
const resultLabel = document.getElementById("resultLabel");
const resultValue = document.getElementById("resultValue");
const copyBtn = document.getElementById("copyBtn");

// State
let currentMode = "ROMAN_TO_DEC"; // 'ROMAN_TO_DEC' or 'DEC_TO_ROMAN'

// Lookup tables
const ROMAN_MAP = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

const DECIMAL_TO_ROMAN_MAP = [
  { val: 1000, sym: "M" },
  { val: 900, sym: "CM" },
  { val: 500, sym: "D" },
  { val: 400, sym: "CD" },
  { val: 100, sym: "C" },
  { val: 90, sym: "XC" },
  { val: 50, sym: "L" },
  { val: 40, sym: "XL" },
  { val: 10, sym: "X" },
  { val: 9, sym: "IX" },
  { val: 5, sym: "V" },
  { val: 4, sym: "IV" },
  { val: 1, sym: "I" },
];

// Event Listeners
modeRomanToDecBtn.addEventListener("click", () => switchMode("ROMAN_TO_DEC"));
modeDecToRomanBtn.addEventListener("click", () => switchMode("DEC_TO_ROMAN"));
primaryInput.addEventListener("input", handleLiveConversion);
convertBtn.addEventListener("click", handleLiveConversion);

// Mode Switcher
function switchMode(mode) {
  currentMode = mode;
  hideError();
  primaryInput.value = "";
  resultValue.textContent = "--";

  if (mode === "ROMAN_TO_DEC") {
    modeRomanToDecBtn.classList.add("active");
    modeDecToRomanBtn.classList.remove("active");
    inputLabel.textContent = "Enter Roman Numeral";
    primaryInput.placeholder = "e.g. MCMXCIV";
    primaryInput.type = "text";
    primaryInput.style.textTransform = "uppercase";
    resultLabel.textContent = "Decimal Equivalent";
  } else {
    modeDecToRomanBtn.classList.add("active");
    modeRomanToDecBtn.classList.remove("active");
    inputLabel.textContent = "Enter Decimal Number (1 - 3999)";
    primaryInput.placeholder = "e.g. 1994";
    primaryInput.type = "number";
    primaryInput.style.textTransform = "none";
    resultLabel.textContent = "Roman Numeral Equivalent";
  }
}

// Handler
function handleLiveConversion() {
  hideError();
  const rawValue = primaryInput.value.trim();

  if (!rawValue) {
    resultValue.textContent = "--";
    return;
  }

  if (currentMode === "ROMAN_TO_DEC") {
    convertRomanToDec(rawValue.toUpperCase());
  } else {
    convertDecToRoman(rawValue);
  }
}

// Roman to Decimal Converter Algorithm
function convertRomanToDec(str) {
  // Validate characters (only I, V, X, L, C, D, M allowed)
  if (!/^[IVXLCDM]+$/.test(str)) {
    showError(
      "Invalid character entered! Only I, V, X, L, C, D, and M are valid.",
    );
    resultValue.textContent = "--";
    return;
  }

  // Strict standard Roman Numeral validation regex
  const strictRomanRegex =
    /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
  if (!strictRomanRegex.test(str)) {
    showError(
      "Invalid Roman numeral structure (e.g. invalid repetition or ordering).",
    );
    resultValue.textContent = "--";
    return;
  }

  let total = 0;
  for (let i = 0; i < str.length; i++) {
    const currentVal = ROMAN_MAP[str[i]];
    const nextVal = ROMAN_MAP[str[i + 1]];

    if (nextVal && currentVal < nextVal) {
      total -= currentVal;
    } else {
      total += currentVal;
    }
  }

  resultValue.textContent = total;
}

// Decimal to Roman Converter Algorithm
function convertDecToRoman(val) {
  const num = parseInt(val, 10);

  if (isNaN(num) || num < 1 || num > 3999) {
    showError("Please enter a whole integer between 1 and 3999.");
    resultValue.textContent = "--";
    return;
  }

  let tempNum = num;
  let romanResult = "";

  for (const item of DECIMAL_TO_ROMAN_MAP) {
    while (tempNum >= item.val) {
      romanResult += item.sym;
      tempNum -= item.val;
    }
  }

  resultValue.textContent = romanResult;
}

// Error UI Helpers
function showError(message) {
  errorMsg.textContent = message;
  errorMsg.classList.remove("hidden");
}

function hideError() {
  errorMsg.textContent = "";
  errorMsg.classList.add("hidden");
}

// Copy to Clipboard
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
