// List of Florin Pop Beginner & Intermediate Projects
const projects = [
  // Tier 1: Beginner Projects
  { id: 1, name: "Bin2Dec", folder: "bin2dec", tier: "beginner" },
  {
    id: 2,
    name: "Border Radius Previewer",
    folder: "border-radius-previewer",
    tier: "beginner",
  },
  { id: 3, name: "Calculator", folder: "calculator", tier: "beginner" },
  {
    id: 4,
    name: "Christmas Lights",
    folder: "christmas-lights",
    tier: "beginner",
  },
  { id: 5, name: "Cause Effect App", folder: "cause-effect", tier: "beginner" },
  { id: 6, name: "Color Cycle", folder: "color-cycle", tier: "beginner" },
  {
    id: 7,
    name: "Countdown Timer",
    folder: "countdown-timer",
    tier: "beginner",
  },
  { id: 8, name: "CSV2JSON", folder: "csv2json", tier: "beginner" },
  {
    id: 9,
    name: "Dollars to Cents",
    folder: "dollars-to-cents",
    tier: "beginner",
  },
  {
    id: 10,
    name: "Dynamic CSS Variables",
    folder: "dynamic-css-variables",
    tier: "beginner",
  },
  { id: 11, name: "First DB App", folder: "first-db-app", tier: "beginner" },
  { id: 12, name: "Flip Image", folder: "flip-image", tier: "beginner" },
  { id: 13, name: "GitHub Status", folder: "github-status", tier: "beginner" },
  { id: 14, name: "Hello App", folder: "hello", tier: "beginner" },
  {
    id: 15,
    name: "IOT Mailbox Simulator",
    folder: "iot-mailbox",
    tier: "beginner",
  },
  {
    id: 16,
    name: "JS Input Validation",
    folder: "js-input-validation",
    tier: "beginner",
  },
  { id: 17, name: "JSON2CSV", folder: "json2csv", tier: "beginner" },
  {
    id: 18,
    name: "Key Event Code",
    folder: "key-event-code",
    tier: "beginner",
  },
  {
    id: 19,
    name: "Lorem Ipsum Generator",
    folder: "lorem-ipsum-generator",
    tier: "beginner",
  },
  { id: 20, name: "Notes App", folder: "notes-app", tier: "beginner" },
  {
    id: 21,
    name: "Pearson Regression",
    folder: "pearson-regression",
    tier: "beginner",
  },
  {
    id: 22,
    name: "Pomodoro Clock",
    folder: "pomodoro-clock",
    tier: "beginner",
  },
  {
    id: 23,
    name: "Product Landing Page",
    folder: "product-landing-page",
    tier: "beginner",
  },
  { id: 24, name: "Quiz App", folder: "quiz-app", tier: "beginner" },
  { id: 25, name: "Recipe App", folder: "recipe-app", tier: "beginner" },
  {
    id: 26,
    name: "Random Meal Generator",
    folder: "random-meal-generator",
    tier: "beginner",
  },
  {
    id: 27,
    name: "Random Number Generator",
    folder: "random-number-generator",
    tier: "beginner",
  },
  {
    id: 28,
    name: "Roman to Decimal",
    folder: "roman-to-decimal",
    tier: "beginner",
  },
  { id: 29, name: "Slider Design", folder: "slider-design", tier: "beginner" },
  { id: 30, name: "Stop Watch", folder: "stop-watch", tier: "beginner" },
  { id: 31, name: "True Or False", folder: "true-or-false", tier: "beginner" },
  {
    id: 32,
    name: "Vigenere Cipher",
    folder: "vigenere-cipher",
    tier: "beginner",
  },
  { id: 33, name: "Wind Chill", folder: "wind-chill", tier: "beginner" },
  {
    id: 34,
    name: "Word Frequency",
    folder: "word-frequency",
    tier: "beginner",
  },
  { id: 35, name: "Weather App", folder: "weather-app", tier: "beginner" },

  // Tier 2: Intermediate Projects
  { id: 36, name: "Bit Masks", folder: "bit-masks", tier: "intermediate" },
  {
    id: 37,
    name: "Book Finder App",
    folder: "book-finder-app",
    tier: "intermediate",
  },
];

const grid = document.getElementById("projectsGrid");
const searchInput = document.getElementById("searchInput");

function renderProjects(items) {
  grid.innerHTML = "";
  if (items.length === 0) {
    grid.innerHTML =
      '<div class="no-results">No matching projects found.</div>';
    return;
  }

  items.forEach((p) => {
    const card = document.createElement("a");
    card.className = "project-card";
    // Dynamic folder path based on the tier
    card.href = `./${p.tier}/${p.folder}/index.html`;

    card.innerHTML = `
          <div>
            <div class="card-top">
              <span class="project-number">#${String(p.id).padStart(2, "0")}</span>
              <span class="badge ${p.tier}">${p.tier}</span>
            </div>
            <div class="project-title">${p.name}</div>
          </div>
          <div class="card-footer">
            <span>Launch App</span>
            <i class="bi bi-arrow-right"></i>
          </div>
        `;
    grid.appendChild(card);
  });
}

// Initial Render
renderProjects(projects);

// Search Filter by Name, Folder, or Tier
searchInput.addEventListener("input", (e) => {
  const term = e.target.value.toLowerCase();
  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(term) ||
      p.folder.toLowerCase().includes(term) ||
      p.tier.toLowerCase().includes(term),
  );
  renderProjects(filtered);
});
