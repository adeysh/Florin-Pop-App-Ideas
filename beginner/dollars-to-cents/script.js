// DOM element bindings
const centsForm = document.getElementById("centsForm");
const dollarInput = document.getElementById("dollarInput");
const errorConsole = document.getElementById("errorConsole");
const totalCentsDisplay = document.getElementById("totalCents");
const quartersCountDisplay = document.getElementById("quartersCount");
const dimesCountDisplay = document.getElementById("dimesCount");
const nickelsCountDisplay = document.getElementById("nickelsCount");
const penniesCountDisplay = document.getElementById("penniesCount");

centsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  clearErrors();

  let rawInput = dollarInput.value.trim();

  // 1. Sanitize: Remove any accidental '$' signs or commas
  rawInput = rawInput.replace(/[$,]/g, "");

  // 2. Validate empty input
  if (rawInput === "") {
    showError("Please enter a dollar amount to convert.");
    return;
  }

  // 3. Regex validation: Check for valid integers or floats (e.g., 2, 2.50, .58)
  const currencyRegex = /^\d+(\.\d+)?$/;
  if (!currencyRegex.test(rawInput)) {
    showError(
      "Invalid amount. Please enter a positive number (digits and a single decimal point only).",
    );
    return;
  }

  const dollarValue = parseFloat(rawInput);

  // 4. Boundary Protection: Prevent overflows or extreme inputs
  if (dollarValue > 100000) {
    showError(
      "To prevent calculations from overflowing the cash drawer, please enter an amount of $100,000 or less.",
    );
    return;
  }

  // 5. CRITICAL: Floating-point precision error filtering
  // Multiply by 100, then round immediately to bypass JavaScript IEEE-754 precision issues.
  // e.g. 0.29 * 100 === 28.999999999999996 -> Math.round() corrects this to exactly 29.
  const totalCents = Math.round(dollarValue * 100);

  // 6. Output Total Cents (User Story Requirement)
  totalCentsDisplay.textContent = totalCents.toLocaleString();

  // 7. Optimal Greedy Coin Change Algorithm (Bonus Feature)
  calculateOptimalCoins(totalCents);
});

function calculateOptimalCoins(cents) {
  let remainingCents = cents;

  // Deduct quarters (25 cents)
  const quarters = Math.floor(remainingCents / 25);
  remainingCents %= 25;

  // Deduct dimes (10 cents)
  const dimes = Math.floor(remainingCents / 10);
  remainingCents %= 10;

  // Deduct nickels (5 cents)
  const nickels = Math.floor(remainingCents / 5);
  remainingCents %= 5;

  // Remaining must be pennies (1 cent)
  const pennies = remainingCents;

  // Bind values with an increment animation (UX touch)
  animateCount(quartersCountDisplay, quarters);
  animateCount(dimesCountDisplay, dimes);
  animateCount(nickelsCountDisplay, nickels);
  animateCount(penniesCountDisplay, pennies);
}

// --- UI Presentation Utilities ---
function showError(msg) {
  errorConsole.textContent = `⚠️ ${msg}`;
  errorConsole.classList.remove("hidden");
}

function clearErrors() {
  errorConsole.textContent = "";
  errorConsole.classList.add("hidden");
}

// Animates the count rolling upwards quickly to improve feedback loop aesthetics
function animateCount(element, targetValue) {
  let current = 0;
  const duration = 200; // total animation time in ms
  const stepTime = Math.max(Math.floor(duration / (targetValue + 1)), 15);

  clearInterval(element.animInterval);

  if (targetValue === 0) {
    element.textContent = "0";
    return;
  }

  element.animInterval = setInterval(() => {
    current++;
    element.textContent = current;
    if (current >= targetValue) {
      element.textContent = targetValue;
      clearInterval(element.animInterval);
    }
  }, stepTime);
}
