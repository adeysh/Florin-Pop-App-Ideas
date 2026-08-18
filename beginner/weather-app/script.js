// Embedded SVG Data URIs for Day & Night Header Backgrounds
const DAY_IMG_DATA =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="250" viewBox="0 0 600 250"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%2338bdf8"/><stop offset="100%" stop-color="%230284c7"/></linearGradient></defs><rect width="600" height="250" fill="url(%23g)"/><circle cx="480" cy="70" r="45" fill="%23fbbf24" opacity="0.9"/><circle cx="480" cy="70" r="60" fill="%23fde047" opacity="0.25"/><path d="M50 200 Q120 120 220 200 T390 200 T600 200 L600 250 L0 250 Z" fill="%230e7490" opacity="0.5"/><path d="M-20 220 Q80 150 180 220 T360 220 T580 220 L600 250 L0 250 Z" fill="%23155e75" opacity="0.7"/></svg>';

const NIGHT_IMG_DATA =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="250" viewBox="0 0 600 250"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="%230f172a"/><stop offset="100%" stop-color="%231e1b4b"/></linearGradient></defs><rect width="600" height="250" fill="url(%23g)"/><circle cx="480" cy="70" r="35" fill="%23f1f5f9"/><circle cx="500" cy="60" r="30" fill="%230f172a"/><circle cx="100" cy="50" r="1.5" fill="%23fff" opacity="0.8"/><circle cx="220" cy="80" r="1.2" fill="%23fff" opacity="0.6"/><circle cx="350" cy="40" r="1.8" fill="%23fff" opacity="0.9"/><circle cx="280" cy="110" r="1" fill="%23fff" opacity="0.7"/><path d="M50 210 Q130 140 230 210 T410 210 T600 210 L600 250 L0 250 Z" fill="%231e293b" opacity="0.6"/></svg>';

// WMO Weather Interpretation Codes Lookup
const WMO_WEATHER_CODES = {
  0: {
    text: "Clear sky",
    dayIcon: "bi-sun-fill",
    nightIcon: "bi-moon-stars-fill",
  },
  1: {
    text: "Mainly clear",
    dayIcon: "bi-sun-fill",
    nightIcon: "bi-moon-stars-fill",
  },
  2: {
    text: "Partly cloudy",
    dayIcon: "bi-cloud-sun-fill",
    nightIcon: "bi-cloud-moon-fill",
  },
  3: { text: "Overcast", dayIcon: "bi-cloud-fill", nightIcon: "bi-cloud-fill" },
  45: {
    text: "Foggy",
    dayIcon: "bi-cloud-fog-fill",
    nightIcon: "bi-cloud-fog-fill",
  },
  48: {
    text: "Depositing rime fog",
    dayIcon: "bi-cloud-fog2-fill",
    nightIcon: "bi-cloud-fog2-fill",
  },
  51: {
    text: "Light drizzle",
    dayIcon: "bi-cloud-drizzle-fill",
    nightIcon: "bi-cloud-drizzle-fill",
  },
  53: {
    text: "Moderate drizzle",
    dayIcon: "bi-cloud-drizzle-fill",
    nightIcon: "bi-cloud-drizzle-fill",
  },
  55: {
    text: "Dense drizzle",
    dayIcon: "bi-cloud-drizzle-fill",
    nightIcon: "bi-cloud-drizzle-fill",
  },
  61: {
    text: "Slight rain",
    dayIcon: "bi-cloud-rain-fill",
    nightIcon: "bi-cloud-rain-fill",
  },
  63: {
    text: "Moderate rain",
    dayIcon: "bi-cloud-rain-fill",
    nightIcon: "bi-cloud-rain-fill",
  },
  65: {
    text: "Heavy rain",
    dayIcon: "bi-cloud-rain-heavy-fill",
    nightIcon: "bi-cloud-rain-heavy-fill",
  },
  71: {
    text: "Slight snow",
    dayIcon: "bi-cloud-snow-fill",
    nightIcon: "bi-cloud-snow-fill",
  },
  73: {
    text: "Moderate snow",
    dayIcon: "bi-cloud-snow-fill",
    nightIcon: "bi-cloud-snow-fill",
  },
  75: {
    text: "Heavy snow",
    dayIcon: "bi-cloud-snow-fill",
    nightIcon: "bi-cloud-snow-fill",
  },
  80: {
    text: "Slight rain showers",
    dayIcon: "bi-cloud-rain-heavy-fill",
    nightIcon: "bi-cloud-rain-heavy-fill",
  },
  81: {
    text: "Moderate rain showers",
    dayIcon: "bi-cloud-rain-heavy-fill",
    nightIcon: "bi-cloud-rain-heavy-fill",
  },
  82: {
    text: "Violent rain showers",
    dayIcon: "bi-cloud-rain-heavy-fill",
    nightIcon: "bi-cloud-rain-heavy-fill",
  },
  95: {
    text: "Thunderstorm",
    dayIcon: "bi-cloud-lightning-fill",
    nightIcon: "bi-cloud-lightning-fill",
  },
  96: {
    text: "Thunderstorm with hail",
    dayIcon: "bi-cloud-lightning-rain-fill",
    nightIcon: "bi-cloud-lightning-rain-fill",
  },
};

// DOM Elements
const cityForm = document.getElementById("cityForm");
const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");
const statusBanner = document.getElementById("statusBanner");

const dayNightImg = document.getElementById("dayNightImg");
const weatherIcon = document.getElementById("weatherIcon");
const cityNameEl = document.getElementById("cityName");
const weatherConditionEl = document.getElementById("weatherCondition");
const tempValueEl = document.getElementById("tempValue");
const timeOfDayEl = document.getElementById("timeOfDay");
const lastUpdatedEl = document.getElementById("lastUpdated");

// Status Banner Helpers
function showBanner(message, type = "error") {
  statusBanner.textContent = message;
  statusBanner.className = `status-banner ${type}`;
}

function clearBanner() {
  statusBanner.textContent = "";
  statusBanner.className = "status-banner hidden";
}

/**
 * Step 1: Open-Meteo Free Geocoding API to resolve City Coordinates
 */
async function getCityCoordinates(cityName) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`;

  const response = await fetch(geoUrl);
  if (!response.ok) {
    throw new Error(`Geocoding server error (${response.status})`);
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${cityName}" not found.`);
  }

  const location = data.results[0];
  return {
    name: location.name,
    country: location.country || "",
    latitude: location.latitude,
    longitude: location.longitude,
  };
}

/**
 * Step 2: Open-Meteo Free Weather API to get Current Conditions
 */
async function getWeatherForecast(lat, lon) {
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,is_day,weather_code`;

  const response = await fetch(weatherUrl);
  if (!response.ok) {
    throw new Error(`Weather server error (${response.status})`);
  }

  const data = await response.json();
  return data.current;
}

/**
 * Combine City Search & Weather Fetching
 */
async function updateCityWeather(city) {
  clearBanner();
  showBanner(`Searching weather for "${city}"...`, "info");

  try {
    const cityData = await getCityCoordinates(city);
    const weatherData = await getWeatherForecast(
      cityData.latitude,
      cityData.longitude,
    );

    clearBanner();
    return { cityData, weatherData };
  } catch (err) {
    showBanner(err.message || "Error fetching weather data.", "error");
    throw err;
  }
}

/**
 * Update UI DOM elements
 */
function updateUI(data) {
  const { cityData, weatherData } = data;
  const isDay = weatherData.is_day === 1;

  // City Name & Country
  const locationLabel = cityData.country
    ? `${cityData.name}, ${cityData.country}`
    : cityData.name;
  cityNameEl.textContent = locationLabel;

  // Temperature
  tempValueEl.textContent = Math.round(weatherData.temperature_2m);

  // WMO Code Translation
  const codeInfo = WMO_WEATHER_CODES[weatherData.weather_code] || {
    text: "Unknown conditions",
    dayIcon: "bi-question-circle-fill",
    nightIcon: "bi-question-circle-fill",
  };

  weatherConditionEl.textContent = codeInfo.text;

  // Dynamic Weather Icon
  const iconClass = isDay ? codeInfo.dayIcon : codeInfo.nightIcon;
  weatherIcon.className = `bi ${iconClass}`;

  // Day vs Night Visual Banner
  if (isDay) {
    dayNightImg.src = DAY_IMG_DATA;
    timeOfDayEl.textContent = "Daytime";
  } else {
    dayNightImg.src = NIGHT_IMG_DATA;
    timeOfDayEl.textContent = "Nighttime";
  }

  // Timestamp
  const now = new Date();
  lastUpdatedEl.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Display Card
  weatherCard.classList.remove("hidden");
}

/**
 * Event Listener for Form Submission
 */
cityForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const city = cityInput.value.trim();
  if (!city) return;

  try {
    const data = await updateCityWeather(city);
    updateUI(data);

    // Bonus feature: Store last city in localStorage
    localStorage.setItem("last_searched_city", city);
    cityInput.value = "";
  } catch (err) {
    console.error(err);
  }
});

/**
 * Bonus Feature: On load, fetch weather for saved city from localStorage
 */
window.addEventListener("DOMContentLoaded", async () => {
  const savedCity = localStorage.getItem("last_searched_city");
  if (savedCity) {
    try {
      const data = await updateCityWeather(savedCity);
      updateUI(data);
    } catch (err) {
      console.warn("Could not auto-load saved city:", err);
    }
  }
});
