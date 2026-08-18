// --- DOM Elements ---
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const langOverrideInput = document.getElementById("langOverride");
const usernameError = document.getElementById("usernameError");
const passwordError = document.getElementById("passwordError");
const alertMessage = document.getElementById("alertMessage");
const btnLogin = document.getElementById("btnLogin");
const btnLogout = document.getElementById("btnLogout");
const loginSpinner = document.getElementById("loginSpinner");
const geoDetailsPanel = document.getElementById("geoDetailsPanel");

// Geo Panel Elements
const geoIp = document.getElementById("geoIp");
const geoCityRegion = document.getElementById("geoCityRegion");
const geoCountry = document.getElementById("geoCountry");
const geoZip = document.getElementById("geoZip");
const geoCoords = document.getElementById("geoCoords");
const geoTimezone = document.getElementById("geoTimezone");

let activeUser = null;

/**
 * Decodes HTML Entities returned by the HelloSalut API (Constraint Requirement)
 * Example: "&#26085;&#26412;&#35486;" -> "こんにちは"
 * @param {string} html
 * @returns {string}
 */
function decodeHTMLEntities(html) {
  if (!html) return "";
  const textarea = document.createElement("textarea");
  textarea.innerHTML = html;
  return textarea.value;
}

/**
 * Fetches user IP and location details using IP-API
 * Fallback strategy used if CORS/HTTP restriction occurs
 */
async function fetchGeoLocation() {
  try {
    // Primary: IP-API JSON endpoint
    const response = await fetch("https://ipapi.co/json/");
    if (!response.ok) throw new Error("IP Geolocation service unavailable");
    const data = await response.json();

    return {
      ip: data.ip || "Unknown",
      city: data.city || "Unknown",
      region: data.region || "Unknown",
      country_name: data.country_name || "Unknown",
      country_code: data.country_code ? data.country_code.toLowerCase() : "en",
      postal: data.postal || "N/A",
      latitude: data.latitude || 0,
      longitude: data.longitude || 0,
      timezone: data.timezone || "UTC",
    };
  } catch (err) {
    console.warn(
      "Geolocation fetch failed, using fallback network parameters:",
      err,
    );
    return {
      ip: "127.0.0.1 (Local)",
      city: "Detected Locale",
      region: "Local Region",
      country_name: "United States",
      country_code: "en",
      postal: "00000",
      latitude: 0,
      longitude: 0,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    };
  }
}

/**
 * Fetches greeting from Fourtonfish HelloSalut API by IP or Language Code
 * @param {string} ip
 * @param {string} langCode
 * @returns {Promise<string>} Decoded Greeting
 */
async function fetchNativeGreeting(ip, langCode) {
  try {
    let url = "https://hellosalut.stefanbohacek.dev/";

    // Bonus requirement: Language code override
    if (langCode && langCode.trim() !== "") {
      url += `?lang=${encodeURIComponent(langCode.trim().toLowerCase())}`;
    } else if (ip && !ip.includes("Local")) {
      url += `?ip=${encodeURIComponent(ip)}`;
    }

    const response = await fetch(url);
    if (!response.ok) throw new Error("Greeting service unavailable");
    const data = await response.json();

    // Constraint Requirement: Decode HTML Entities
    const rawHello = data.hello || "Hello";
    return decodeHTMLEntities(rawHello);
  } catch (err) {
    console.warn("Greeting fetch failed, falling back to default:", err);
    return "Hello";
  }
}

/**
 * Displays alert banner with formatted styling
 */
function showAlert(message, type = "info") {
  alertMessage.textContent = message;
  alertMessage.className = `alert-banner alert-${type}`;
  alertMessage.classList.remove("hidden");
}

/**
 * Clears error states and input borders
 */
function clearValidationErrors() {
  usernameInput.classList.remove("input-error");
  passwordInput.classList.remove("input-error");
  usernameError.classList.add("hidden");
  passwordError.classList.add("hidden");
}

/**
 * Updates Geolocation DOM panel (Bonus Feature)
 */
function populateGeoPanel(geo) {
  geoIp.textContent = geo.ip;
  geoCityRegion.textContent = `${geo.city}, ${geo.region}`;
  geoCountry.textContent = geo.country_name;
  geoZip.textContent = geo.postal;
  geoCoords.textContent = `${geo.latitude}, ${geo.longitude}`;
  geoTimezone.textContent = geo.timezone;
  geoDetailsPanel.classList.remove("hidden");
}

/**
 * Handles Form Submission (Mock Login)
 */
loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearValidationErrors();
  alertMessage.classList.add("hidden");

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const langOverride = langOverrideInput.value.trim();

  let hasError = false;

  // Requirement: Highlight empty fields with red border
  if (!username) {
    usernameInput.classList.add("input-error");
    usernameError.classList.remove("hidden");
    hasError = true;
  }

  if (!password) {
    passwordInput.classList.add("input-error");
    passwordError.classList.remove("hidden");
    hasError = true;
  }

  if (hasError) {
    showAlert("Please fill in all required fields.", "error");
    return;
  }

  // Set Loading State
  btnLogin.disabled = true;
  loginSpinner.classList.remove("hidden");

  try {
    // 1. Fetch IP Geolocation
    const geo = await fetchGeoLocation();

    // 2. Fetch Native Greeting
    const greeting = await fetchNativeGreeting(geo.ip, langOverride);

    activeUser = username;

    // Requirement Format: <hello-in-native-language> <user-name> you have successfully logged in!
    const loginSuccessMsg = `${greeting} ${username} you have successfully logged in!`;
    showAlert(loginSuccessMsg, "success");

    // Populate Bonus Geolocation Details
    populateGeoPanel(geo);
  } catch (err) {
    showAlert("An error occurred during login. Please try again.", "error");
  } finally {
    btnLogin.disabled = false;
    loginSpinner.classList.add("hidden");
  }
});

/**
 * Handles Logout Action
 */
btnLogout.addEventListener("click", () => {
  clearValidationErrors();

  const loggedOutUsername = activeUser || usernameInput.value.trim();

  // Reset Form Fields
  usernameInput.value = "";
  passwordInput.value = "";
  langOverrideInput.value = "";
  activeUser = null;

  // Hide Geolocation Details
  geoDetailsPanel.classList.add("hidden");

  if (loggedOutUsername) {
    // Requirement Format: Have a great day <user-name>!
    showAlert(`Have a great day ${loggedOutUsername}!`, "info");
  } else {
    showAlert("You have logged out.", "info");
  }
});

// Remove red border as user types
[usernameInput, passwordInput].forEach((input) => {
  input.addEventListener("input", () => {
    input.classList.remove("input-error");
  });
});
