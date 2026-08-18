// DOM Form Elements
const signupForm = document.getElementById("signupForm");
const submitBtn = document.getElementById("submitBtn");
const formSuccessAlert = document.getElementById("formSuccessAlert");

// Input Elements
const usernameInput = document.getElementById("username");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");

// Form Group Containers
const groupUsername = document.getElementById("group-username");
const groupEmail = document.getElementById("group-email");
const groupPassword = document.getElementById("group-password");

// Password Requirement List Items
const reqCapitals = document.getElementById("req-capitals");
const reqHyphens = document.getElementById("req-hyphens");
const reqSymbols = document.getElementById("req-symbols");
const reqLength = document.getElementById("req-length");

// REGEX DEFINITIONS

// Requirement 2: Username - letters only, no spaces
const regexUsername = /^[A-Za-z]+$/;

// Requirement 3: Gmail address only (...@gmail.com)
const regexGmail = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

// Requirement 1: Complex Password Sub-rules (Total length 13, 5 Capitals, 2 Hyphens, 6 Symbols)
// Non-alphanumeric, non-hyphen symbols helper regex
const isSpecialSymbol = (char) => /[^A-Za-z0-9-]/.test(char);

/**
 * Validates Username against regex rules
 */
function validateUsername() {
  const val = usernameInput.value.trim();
  const isValid = regexUsername.test(val);

  updateFieldStatus(groupUsername, isValid, val.length > 0);
  return isValid;
}

/**
 * Validates Gmail against regex rules
 */
function validateEmail() {
  const val = emailInput.value.trim();
  const isValid = regexGmail.test(val);

  updateFieldStatus(groupEmail, isValid, val.length > 0);
  return isValid;
}

/**
 * Validates Complex Password against detailed rules:
 * - Exactly 5 capital letters (A-Z)
 * - Exactly 2 hyphens (-)
 * - Exactly 6 symbols
 * - Exactly 13 total characters in any order
 */
function validatePassword() {
  const val = passwordInput.value;

  // Count capital letters (A-Z)
  const capitalsCount = (val.match(/[A-Z]/g) || []).length;

  // Count hyphens (-)
  const hyphensCount = (val.match(/-/g) || []).length;

  // Count special symbols (excluding A-Z, a-z, 0-9, and hyphen)
  const symbolsCount = (val.match(/[^A-Za-z0-9-]/g) || []).length;

  // Length check
  const isLengthValid = val.length === 13;
  const isCapitalsValid = capitalsCount === 5;
  const isHyphensValid = hyphensCount === 2;
  const isSymbolsValid = symbolsCount === 6;

  // Check if any forbidden characters exist (like lowercase letters or digits)
  const hasOnlyValidCharTypes =
    capitalsCount + hyphensCount + symbolsCount === val.length;

  // Update Checklist UI
  updateReqItem(
    reqCapitals,
    isCapitalsValid,
    `✓ Exactly 5 Capital Letters (${capitalsCount}/5)`,
  );
  updateReqItem(
    reqHyphens,
    isHyphensValid,
    `✓ Exactly 2 Hyphens (${hyphensCount}/2)`,
  );
  updateReqItem(
    reqSymbols,
    isSymbolsValid,
    `✓ Exactly 6 Special Symbols (${symbolsCount}/6)`,
  );
  updateReqItem(
    reqLength,
    isLengthValid,
    `✓ Total length of 13 characters (${val.length}/13)`,
  );

  const isPasswordValid =
    isLengthValid &&
    isCapitalsValid &&
    isHyphensValid &&
    isSymbolsValid &&
    hasOnlyValidCharTypes;

  updateFieldStatus(groupPassword, isPasswordValid, val.length > 0);
  return isPasswordValid;
}

/**
 * Updates requirement checklist item appearance
 */
function updateReqItem(element, isValid, text) {
  element.textContent = isValid ? text : text.replace("✓", "❌");
  element.className = isValid ? "valid" : "invalid";
}

/**
 * Visual helper to set field validity classes
 */
function updateFieldStatus(groupElement, isValid, hasValue) {
  if (!hasValue) {
    groupElement.classList.remove("valid", "invalid");
    return;
  }

  if (isValid) {
    groupElement.classList.add("valid");
    groupElement.classList.remove("invalid");
  } else {
    groupElement.classList.add("invalid");
    groupElement.classList.remove("valid");
  }
}

/**
 * Master validation checker for submit button enablement
 */
function checkOverallFormValidity() {
  const isUserValid = regexUsername.test(usernameInput.value.trim());
  const isEmailValid = regexGmail.test(emailInput.value.trim());

  // Check password rules
  const val = passwordInput.value;
  const capitalsCount = (val.match(/[A-Z]/g) || []).length;
  const hyphensCount = (val.match(/-/g) || []).length;
  const symbolsCount = (val.match(/[^A-Za-z0-9-]/g) || []).length;
  const isPassValid =
    val.length === 13 &&
    capitalsCount === 5 &&
    hyphensCount === 2 &&
    symbolsCount === 6 &&
    capitalsCount + hyphensCount + symbolsCount === val.length;

  const allValid = isUserValid && isEmailValid && isPassValid;

  // User Story: The submit button on the form will never be enabled/executed until all entries are validated
  submitBtn.disabled = !allValid;
}

// Input Listener Setup for Live Real-Time Validation
usernameInput.addEventListener("input", () => {
  validateUsername();
  checkOverallFormValidity();
});

emailInput.addEventListener("input", () => {
  validateEmail();
  checkOverallFormValidity();
});

passwordInput.addEventListener("input", () => {
  validatePassword();
  checkOverallFormValidity();
});

// Toggle Password Visibility
togglePasswordBtn.addEventListener("click", () => {
  const isPass = passwordInput.type === "password";
  passwordInput.type = isPass ? "text" : "password";
  togglePasswordBtn.textContent = isPass ? "🙈" : "👁️";
});

// Form Submission Handler
signupForm.addEventListener("submit", (e) => {
  e.preventDefault();

  // Final safety check
  if (submitBtn.disabled) return;

  // Display success notification
  formSuccessAlert.classList.remove("hidden");

  // Optional form reset after short delay
  setTimeout(() => {
    signupForm.reset();
    formSuccessAlert.classList.add("hidden");
    validateUsername();
    validateEmail();
    validatePassword();
    checkOverallFormValidity();
  }, 4000);
});
