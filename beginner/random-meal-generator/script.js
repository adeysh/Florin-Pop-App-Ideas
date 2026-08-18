// DOM Elements
const getMealBtn = document.getElementById("getMealBtn");
const mealContainer = document.getElementById("mealContainer");
const loading = document.getElementById("loading");
const emptyState = document.getElementById("emptyState");

const mealImg = document.getElementById("mealImg");
const mealTitle = document.getElementById("mealTitle");
const mealCategory = document.getElementById("mealCategory");
const mealArea = document.getElementById("mealArea");
const mealTags = document.getElementById("mealTags");
const ingredientsList = document.getElementById("ingredientsList");
const instructionsText = document.getElementById("instructionsText");
const videoContainer = document.getElementById("videoContainer");
const mealVideo = document.getElementById("mealVideo");

// API Endpoint
const RANDOM_MEAL_API = "https://www.themealdb.com/api/json/v1/1/random.php";

// Event Listener
getMealBtn.addEventListener("click", fetchRandomMeal);

// Fetch Random Meal Function
async function fetchRandomMeal() {
  // Update UI States
  emptyState.classList.add("hidden");
  mealContainer.classList.add("hidden");
  loading.classList.remove("hidden");

  try {
    const response = await fetch(RANDOM_MEAL_API);
    const data = await response.json();

    if (data.meals && data.meals.length > 0) {
      renderMealCard(data.meals[0]);
    } else {
      alert("Could not fetch a meal. Please try again!");
    }
  } catch (error) {
    console.error("Error fetching random meal:", error);
    alert("An error occurred while communicating with the API.");
  } finally {
    loading.classList.add("hidden");
  }
}

// Render Meal Data into UI
function renderMealCard(meal) {
  // Title & Image
  mealTitle.textContent = meal.strMeal;
  mealImg.src = meal.strMealThumb;
  mealImg.alt = meal.strMeal;

  // Badges
  mealCategory.textContent = `🏷️ ${meal.strCategory || "General"}`;
  mealArea.textContent = `🌍 ${meal.strArea || "International"}`;

  if (meal.strTags) {
    mealTags.textContent = `📌 ${meal.strTags.split(",").join(", ")}`;
    mealTags.classList.remove("hidden");
  } else {
    mealTags.classList.add("hidden");
  }

  // Parse Ingredients & Measures (up to 20 potential pairs in TheMealDB API)
  ingredientsList.innerHTML = "";
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && ingredient.trim() !== "") {
      const li = document.createElement("li");
      const measureText =
        measure && measure.trim() !== ""
          ? `<strong>${measure.trim()}</strong> `
          : "";
      li.innerHTML = `• ${measureText}${ingredient.trim()}`;
      ingredientsList.appendChild(li);
    }
  }

  // Instructions
  instructionsText.innerHTML = `<p>${meal.strInstructions}</p>`;

  // Bonus Feature: YouTube Video Embedding
  if (meal.strYoutube && meal.strYoutube.trim() !== "") {
    // Transform YouTube URL (https://www.youtube.com/watch?v=XXXX) to Embed URL (https://www.youtube.com/embed/XXXX)
    const videoId = meal.strYoutube.slice(meal.strYoutube.indexOf("v=") + 2);
    mealVideo.src = `https://www.youtube.com/embed/${videoId}`;
    videoContainer.classList.remove("hidden");
  } else {
    mealVideo.src = "";
    videoContainer.classList.add("hidden");
  }

  // Display filled card
  mealContainer.classList.remove("hidden");
}
