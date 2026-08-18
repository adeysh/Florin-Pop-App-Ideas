// App State
let originalPlainText = "";
let encryptedCiphertext = "";
let lastDecryptedText = "";

// DOM Elements
const plainTextInput = document.getElementById("plainText");
const cipherKeyInput = document.getElementById("cipherKey");
const resultTextInput = document.getElementById("resultText");

const encryptBtn = document.getElementById("encryptBtn");
const decryptBtn = document.getElementById("decryptBtn");
const compareBtn = document.getElementById("compareBtn");
const statusBanner = document.getElementById("statusBanner");

/**
 * Pure Vigenère Cipher Implementation (No external libraries used)
 * Formula:
 * Encrypt: C_i = (P_i + K_j) mod 26
 * Decrypt: P_i = (C_i - K_j + 26) mod 26
 */
function vigenereCipher(text, key, isDecrypt = false) {
  if (!text || !key) return "";

  // Extract clean alphabetic key (convert to uppercase)
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (cleanKey.length === 0) return "";

  let result = "";
  let keyIdx = 0;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const code = char.charCodeAt(0);

    // Uppercase letters A-Z (65 - 90)
    if (code >= 65 && code <= 90) {
      const shift = cleanKey.charCodeAt(keyIdx % cleanKey.length) - 65;
      const actualShift = isDecrypt ? (26 - shift) % 26 : shift;
      const newChar = String.fromCharCode(
        ((code - 65 + actualShift) % 26) + 65,
      );
      result += newChar;
      keyIdx++;
    }
    // Lowercase letters a-z (97 - 122)
    else if (code >= 97 && code <= 122) {
      const shift = cleanKey.charCodeAt(keyIdx % cleanKey.length) - 65;
      const actualShift = isDecrypt ? (26 - shift) % 26 : shift;
      const newChar = String.fromCharCode(
        ((code - 97 + actualShift) % 26) + 97,
      );
      result += newChar;
      keyIdx++;
    }
    // Non-alphabetic characters remain untouched
    else {
      result += char;
    }
  }

  return result;
}

// Banner helper
function showStatus(message, type = "success") {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
}

function hideStatus() {
  statusBanner.classList.add("hidden");
  statusBanner.textContent = "";
}

// Action 1: Encrypt
function handleEncrypt() {
  hideStatus();
  const text = plainTextInput.value.trim();
  const key = cipherKeyInput.value.trim();

  if (!text) {
    showStatus("⚠️ Please enter a plain text message to encrypt.", "warning");
    return;
  }

  if (!key) {
    showStatus("⚠️ Please enter an encryption key.", "warning");
    return;
  }

  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, "");
  if (cleanKey.length === 0) {
    showStatus(
      "⚠️ Encryption key must contain at least one letter (A-Z).",
      "warning",
    );
    return;
  }

  // Perform Encryption
  originalPlainText = plainTextInput.value;
  encryptedCiphertext = vigenereCipher(originalPlainText, key, false);

  // Update UI
  resultTextInput.value = encryptedCiphertext;
  decryptBtn.disabled = false;
  compareBtn.disabled = true;

  showStatus(
    "🔒 Message encrypted successfully! Decrypt button is now enabled.",
    "success",
  );
}

// Action 2: Decrypt
function handleDecrypt() {
  hideStatus();
  const key = cipherKeyInput.value.trim();

  if (!key) {
    showStatus("⚠️ Key is required for decryption.", "warning");
    return;
  }

  // Decrypt using the current result (ciphertext)
  lastDecryptedText = vigenereCipher(encryptedCiphertext, key, true);

  // Display result
  resultTextInput.value = lastDecryptedText;
  compareBtn.disabled = false;

  showStatus(
    '🔓 Message decrypted! You can now click "Compare" to check against original text.',
    "success",
  );
}

// Action 3: Compare (Bonus Feature)
function handleCompare() {
  hideStatus();

  if (!originalPlainText && !lastDecryptedText) {
    showStatus("⚠️ Nothing to compare.", "warning");
    return;
  }

  if (originalPlainText === lastDecryptedText) {
    showStatus(
      "✅ SUCCESS: Original plain text matches the decrypted message perfectly!",
      "success",
    );
  } else {
    showStatus(
      "❌ MISMATCH ERROR: Decrypted text does NOT match original plain text! (Check if the key was modified)",
      "danger",
    );
  }
}

// Reset state when inputs are changed manually
plainTextInput.addEventListener("input", () => {
  decryptBtn.disabled = true;
  compareBtn.disabled = true;
  hideStatus();
});

cipherKeyInput.addEventListener("input", () => {
  hideStatus();
});

// Event Listeners
encryptBtn.addEventListener("click", handleEncrypt);
decryptBtn.addEventListener("click", handleDecrypt);
compareBtn.addEventListener("click", handleCompare);
