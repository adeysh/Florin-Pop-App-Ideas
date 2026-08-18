// 1. Convert GMT Offset (-12 to +12) to Bitmask
// Bit 0 = GMT +12, Bit 12 = GMT 0, Bit 24 = GMT -12
function getGmtMask(offset) {
  const bitPosition = 12 - offset;
  return 1 << bitPosition;
}

// 2. City Dataset mapped with Bit Masks
const CITIES = [
  { name: "Moscow", offset: 3, mask: getGmtMask(3) },
  { name: "Paris", offset: 2, mask: getGmtMask(2) },
  { name: "Berlin", offset: 2, mask: getGmtMask(2) },
  { name: "Brussels", offset: 2, mask: getGmtMask(2) },
  { name: "Amsterdam", offset: 2, mask: getGmtMask(2) },
  { name: "Rome", offset: 2, mask: getGmtMask(2) },
  { name: "London", offset: 1, mask: getGmtMask(1) },
  { name: "Dublin", offset: 1, mask: getGmtMask(1) },
  { name: "New York", offset: -4, mask: getGmtMask(-4) },
  { name: "Washington, DC", offset: -4, mask: getGmtMask(-4) },
  { name: "St. Louis", offset: -5, mask: getGmtMask(-5) },
  { name: "Los Angeles", offset: -7, mask: getGmtMask(-7) },
  { name: "Tokyo", offset: 9, mask: getGmtMask(9) },
  { name: "Beijing", offset: 8, mask: getGmtMask(8) },
  { name: "Ho Chi Minh City", offset: 7, mask: getGmtMask(7) },
  { name: "Mumbai", offset: 5, mask: getGmtMask(5) },
];

// DOM Elements
const cityListContainer = document.getElementById("city-list");
const searchForm = document.getElementById("search-form");
const gmtInput = document.getElementById("gmt-input");
const invertCheckbox = document.getElementById("invert-checkbox");
const resultsList = document.getElementById("results-list");
const summaryCount = document.getElementById("summary-count");

// Render City Checkboxes
function renderCityCheckboxes() {
  cityListContainer.innerHTML = CITIES.map((city, index) => {
    const formattedOffset =
      city.offset >= 0 ? `+${city.offset}` : `${city.offset}`;
    return `
      <div class="checkbox-item" id="city-item-${index}">
        <input type="checkbox" id="city-${index}" value="${city.name}" checked readOnly />
        <label for="city-${index}">${city.name}</label>
        <span class="timezone-label">GMT ${formattedOffset}</span>
      </div>
    `;
  }).join("");
}

// 3. Bitwise Evaluation Function
function searchCitiesByBitMask(searchOffset, invert = false) {
  const targetMask = getGmtMask(searchOffset);

  return CITIES.filter((city) => {
    // Perform bitwise AND to evaluate match
    const isMatch = (city.mask & targetMask) !== 0;

    // Invert condition if "NOT in GMT" option is enabled
    return invert ? !isMatch : isMatch;
  });
}

// Handle Form Submission
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const searchOffset = parseInt(gmtInput.value, 10);
  const isInverted = invertCheckbox.checked;

  if (isNaN(searchOffset) || searchOffset < -12 || searchOffset > 12) {
    alert("Please enter a valid GMT offset integer between -12 and +12.");
    return;
  }

  // Perform search
  const matchedCities = searchCitiesByBitMask(searchOffset, isInverted);

  // Update Summary Count
  summaryCount.textContent = `Count: ${matchedCities.length} city(ies) found`;

  // Render Results List
  if (matchedCities.length === 0) {
    resultsList.innerHTML = `<li class="empty-state">No matching cities found.</li>`;
  } else {
    resultsList.innerHTML = matchedCities
      .map((city) => {
        const formattedOffset =
          city.offset >= 0 ? `+${city.offset}` : `${city.offset}`;
        return `<li><strong>${city.name}</strong> (GMT ${formattedOffset})</li>`;
      })
      .join("");
  }

  // Highlight matching checkboxes in left list
  CITIES.forEach((city, index) => {
    const itemEl = document.getElementById(`city-item-${index}`);
    const isMatched = matchedCities.some((m) => m.name === city.name);

    if (isMatched) {
      itemEl.classList.add("highlight");
    } else {
      itemEl.classList.remove("highlight");
    }
  });
});

// Initialize on page load
renderCityCheckboxes();
