// DOM Node Selectors
const loginForm = document.getElementById("loginForm");
const userIdInput = document.getElementById("userId");
const passwordInput = document.getElementById("password");
const btnCancel = document.getElementById("btnCancel");
const messageConsole = document.getElementById("messageConsole");

// --- Theme State Configuration Schemes ---
const STATE_THEMES = {
  DEFAULT: {
    bg: "#ffffff",
    border: "#cbd5e1",
    fontSize: "1rem",
    fontFamily: "'Segoe UI', sans-serif",
  },
  SPACE_WARNING: {
    bg: "#fef08a", // Light Yellow
    border: "#eab308", // Yellow Accent Border (Bonus Feature)
    fontSize: "1.15rem", // Enlarged Scale Variant (Bonus Feature)
    fontFamily: "'Courier New', monospace", // Typewriter layout (Bonus Feature)
  },
  MISMATCH_ERROR: {
    bg: "#fee2e2", // Light Red
    border: "#ef4444", // Crimson Accent Border (Bonus Feature)
    fontSize: "0.9rem", // Shrink Scale Variant (Bonus Feature)
    fontFamily: "Georgia, serif", // Serif typography styling (Bonus Feature)
  },
};

// --- Dynamic CSS Variables Mutator Loop ---
function applyInputStyleState(inputElement, styleState) {
  inputElement.style.setProperty("--input-bg", styleState.bg);
  inputElement.style.setProperty("--input-border", styleState.border);
  inputElement.style.setProperty("--input-font-size", styleState.fontSize);
  inputElement.style.setProperty("--input-font-family", styleState.fontFamily);
}

// --- Form Reset Processor Routing ---
function resetFormPipeline() {
  // Clear Input values text nodes
  userIdInput.value = "";
  passwordInput.value = "";

  // Clear message console stream logs
  messageConsole.textContent = "";
  messageConsole.className = "console-box hidden";

  // User Story Requirement: Reset background states explicitly back to original white layout default
  applyInputStyleState(userIdInput, STATE_THEMES.DEFAULT);
  applyInputStyleState(passwordInput, STATE_THEMES.DEFAULT);
}

// --- Main Authentication Pipeline ---
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const userIdVal = userIdInput.value;
  const passwordVal = passwordInput.value;

  let errorMessages = [];

  // Default flag configurations tracking states
  let userIdState = STATE_THEMES.DEFAULT;
  let passwordState = STATE_THEMES.DEFAULT;

  // 1. Check for blank states or inner space instances
  // Standard validation: contains spaces OR is completely empty
  const containsSpaces = (str) => str.includes(" ") || str === "";

  const userIdHasSpace = containsSpaces(userIdVal);
  const passwordHasSpace = containsSpaces(passwordVal);

  if (userIdHasSpace || passwordHasSpace) {
    errorMessages.push(
      "⚠️ Fields cannot contain spaces or be left completely empty.",
    );

    if (userIdHasSpace) userIdState = STATE_THEMES.SPACE_WARNING;
    if (passwordHasSpace) passwordState = STATE_THEMES.SPACE_WARNING;
  }

  // 2. Validate strict character credential matching limits if space constraints clear
  if (!userIdHasSpace && userIdVal !== "testuser") {
    errorMessages.push("❌ Invalid User ID credential entered.");
    userIdState = STATE_THEMES.MISMATCH_ERROR;
  }

  if (!passwordHasSpace && passwordVal !== "mypassword") {
    errorMessages.push("❌ Invalid Password credential entered.");
    passwordState = STATE_THEMES.MISMATCH_ERROR;
  }

  // --- Apply Calculated Style Variations to Elements ---
  applyInputStyleState(userIdInput, userIdState);
  applyInputStyleState(passwordInput, passwordState);

  // --- Render Console Log Summary Feedback Messages ---
  if (errorMessages.length > 0) {
    messageConsole.innerHTML = errorMessages.join("<br>");
    messageConsole.className = "console-box error";
  } else {
    // Credentials pass! Clear variables back to clean baseline defaults
    applyInputStyleState(userIdInput, STATE_THEMES.DEFAULT);
    applyInputStyleState(passwordInput, STATE_THEMES.DEFAULT);

    messageConsole.textContent =
      "🎉 Access Granted. Authentication token verified successfully!";
    messageConsole.className = "console-box success";
  }
});

// Attach execution callback to cancel button hook
btnCancel.addEventListener("click", resetFormPipeline);
