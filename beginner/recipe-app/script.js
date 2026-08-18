// Initial Local Recipe Database (JSON structure)
const INITIAL_RECIPES = [
  {
    id: "local_1",
    title: "Classic Spaghetti Carbonara",
    mealType: "Supper",
    servings: 4,
    difficulty: "Intermediate",
    photo:
      "https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&w=800&q=80",
    ingredients: [
      "400g Spaghetti",
      "150g Guanciale or Pancetta (diced)",
      "4 Large Egg Yolks",
      "1 Whole Egg",
      "100g Pecorino Romano (grated)",
      "Freshly ground Black Pepper",
    ],
    steps: [
      "Bring a large pot of salted water to a boil and cook spaghetti until al dente.",
      "In a skillet, gently crisp the guanciale over medium heat until golden brown.",
      "In a bowl, whisk egg yolks, whole egg, grated Pecorino, and a generous pinch of black pepper.",
      "Drain pasta, reserving 1/2 cup of starchy pasta water.",
      "Combine hot pasta with guanciale off heat, then quickly stir in the egg mixture, adding pasta water to create a creamy sauce.",
    ],
  },
  {
    id: "local_2",
    title: "Avocado Toast with Poached Egg",
    mealType: "Breakfast",
    servings: 2,
    difficulty: "Beginner",
    photo:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",
    ingredients: [
      "2 slices Sourdough Bread",
      "1 Ripe Avocado",
      "2 Fresh Eggs",
      "1 tbsp Lemon Juice",
      "Red Pepper Flakes",
      "Salt & Black Pepper to taste",
    ],
    steps: [
      "Toast sourdough bread slices until golden brown.",
      "Mash avocado with lemon juice, salt, and black pepper in a small bowl.",
      "Poach eggs in simmering water with a splash of vinegar for 3-4 minutes.",
      "Spread mashed avocado evenly onto toasts and top with a poached egg and red pepper flakes.",
    ],
  },
  {
    id: "local_3",
    title: "Greek Yogurt Berry Bowl",
    mealType: "Snack",
    servings: 1,
    difficulty: "Beginner",
    photo:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
    ingredients: [
      "1 cup Plain Greek Yogurt",
      "1/2 cup Mixed Berries (Strawberries, Blueberries)",
      "2 tbsp Granola",
      "1 tbsp Honey or Maple Syrup",
      "1 tbsp Chia Seeds",
    ],
    steps: [
      "Scoop Greek yogurt into a serving bowl.",
      "Arrange fresh berries and crunchy granola on top.",
      "Drizzle with raw honey and sprinkle with chia seeds before serving.",
    ],
  },
];

// App State
let savedRecipes = [];
let searchResults = [];
let activeRecipe = null;
let currentTab = "saved"; // 'saved' or 'search'

// DOM Elements
const savedRecipeList = document.getElementById("savedRecipeList");
const searchRecipeList = document.getElementById("searchRecipeList");
const savedListContainer = document.getElementById("savedListContainer");
const searchResultsContainer = document.getElementById(
  "searchResultsContainer",
);
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const searchMessage = document.getElementById("searchMessage");

const tabSaved = document.getElementById("tabSaved");
const tabResults = document.getElementById("tabResults");
const savedCount = document.getElementById("savedCount");
const searchCount = document.getElementById("searchCount");

const recipeCard = document.getElementById("recipeCard");
const emptyState = document.getElementById("emptyState");
const recipeImage = document.getElementById("recipeImage");
const recipeTitle = document.getElementById("recipeTitle");
const badgeMealType = document.getElementById("badgeMealType");
const badgeDifficulty = document.getElementById("badgeDifficulty");
const badgeServings = document.getElementById("badgeServings");
const ingredientsList = document.getElementById("ingredientsList");
const instructionsList = document.getElementById("instructionsList");
const saveRecipeBtn = document.getElementById("saveRecipeBtn");
const savedBadge = document.getElementById("savedBadge");

// App Initialization
loadSavedRecipes();
setupEventListeners();

// Load first recipe by default
if (savedRecipes.length > 0) {
  displayRecipe(savedRecipes[0]);
}

// Load recipes from Local Storage or default JSON
function loadSavedRecipes() {
  const stored = localStorage.getItem("app_recipes");
  if (stored) {
    savedRecipes = JSON.parse(stored);
  } else {
    savedRecipes = [...INITIAL_RECIPES];
    localStorage.setItem("app_recipes", JSON.stringify(savedRecipes));
  }
  renderSavedList();
}

function setupEventListeners() {
  // Tabs
  tabSaved.addEventListener("click", () => switchTab("saved"));
  tabResults.addEventListener("click", () => switchTab("search"));

  // Search Action
  searchBtn.addEventListener("click", performSearch);
  searchInput.addEventListener("keyup", (e) => {
    if (e.key === "Enter") performSearch();
  });

  // Save Recipe Button
  saveRecipeBtn.addEventListener("click", saveActiveRecipe);
}

function switchTab(tab) {
  currentTab = tab;
  if (tab === "saved") {
    tabSaved.classList.add("active");
    tabResults.classList.remove("active");
    savedListContainer.classList.remove("hidden");
    searchResultsContainer.classList.add("hidden");
  } else {
    tabResults.classList.add("active");
    tabSaved.classList.remove("active");
    searchResultsContainer.classList.remove("hidden");
    savedListContainer.classList.add("hidden");
  }
}

// Render My Recipes List
function renderSavedList() {
  savedCount.textContent = savedRecipes.length;
  savedRecipeList.innerHTML = "";

  savedRecipes.forEach((recipe) => {
    const li = document.createElement("li");
    li.className = `recipe-item ${activeRecipe && activeRecipe.id === recipe.id ? "active" : ""}`;
    li.innerHTML = `
      <span class="recipe-item-title">${recipe.title}</span>
      <span class="recipe-item-tag">${recipe.mealType}</span>
    `;
    li.addEventListener("click", () => displayRecipe(recipe));
    savedRecipeList.appendChild(li);
  });
}

// Perform Live API Search (TheMealDB API)
async function performSearch() {
  const query = searchInput.value.trim();
  if (!query) return;

  switchTab("search");
  searchMessage.className = "info-message";
  searchMessage.textContent = "🔍 Searching recipes...";
  searchRecipeList.innerHTML = "";

  try {
    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`,
    );
    const data = await response.json();

    if (!data.meals) {
      searchMessage.className = "info-message warning-msg";
      searchMessage.textContent = `⚠️ No matching recipes found for "${query}". Try another term!`;
      searchCount.textContent = "0";
      searchResults = [];
      return;
    }

    searchMessage.textContent = "";
    searchResults = data.meals.map(formatMealDBRecipe);
    searchCount.textContent = searchResults.length;
    renderSearchList();

    // Display first search result immediately
    if (searchResults.length > 0) {
      displayRecipe(searchResults[0]);
    }
  } catch (error) {
    searchMessage.className = "info-message warning-msg";
    searchMessage.textContent =
      "❌ Failed to fetch recipes. Please check your connection.";
  }
}

// Format API response into unified recipe structure
function formatMealDBRecipe(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ingredients.push(`${measure ? measure.trim() + " " : ""}${ing.trim()}`);
    }
  }

  // Split steps by sentence / newline
  const steps = meal.strInstructions
    ? meal.strInstructions.split("\r\n").filter((s) => s.trim().length > 3)
    : ["Follow standard cooking procedure."];

  return {
    id: `mealdb_${meal.idMeal}`,
    title: meal.strMeal,
    mealType: meal.strCategory || "Supper",
    servings: 4, // Default estimation
    difficulty: "Intermediate",
    photo: meal.strMealThumb,
    ingredients: ingredients,
    steps: steps,
  };
}

// Render Search Results List
function renderSearchList() {
  searchRecipeList.innerHTML = "";
  searchResults.forEach((recipe) => {
    const li = document.createElement("li");
    li.className = `recipe-item ${activeRecipe && activeRecipe.id === recipe.id ? "active" : ""}`;
    li.innerHTML = `
      <span class="recipe-item-title">${recipe.title}</span>
      <span class="recipe-item-tag">${recipe.mealType}</span>
    `;
    li.addEventListener("click", () => displayRecipe(recipe));
    searchRecipeList.appendChild(li);
  });
}

// Display Recipe Card
function displayRecipe(recipe) {
  activeRecipe = recipe;
  emptyState.classList.add("hidden");
  recipeCard.classList.remove("hidden");

  // Fill Header & Hero
  recipeTitle.textContent = recipe.title;
  recipeImage.src =
    recipe.photo || "https://via.placeholder.com/800x400?text=No+Photo";
  recipeImage.alt = recipe.title;

  badgeMealType.textContent = recipe.mealType;
  badgeDifficulty.textContent = recipe.difficulty;
  badgeServings.textContent = `👥 Serves ${recipe.servings}`;

  // Fill Ingredients
  ingredientsList.innerHTML = recipe.ingredients
    .map((ing) => `<li>${ing}</li>`)
    .join("");

  // Fill Steps
  instructionsList.innerHTML = recipe.steps
    .map((step) => `<li>${step}</li>`)
    .join("");

  // Check if saved
  const isAlreadySaved = savedRecipes.some(
    (r) => r.id === recipe.id || r.title === recipe.title,
  );
  if (isAlreadySaved) {
    saveRecipeBtn.classList.add("hidden");
    savedBadge.classList.remove("hidden");
  } else {
    saveRecipeBtn.classList.remove("hidden");
    savedBadge.classList.add("hidden");
  }

  // Refresh active selection highlights
  renderSavedList();
  if (searchResults.length > 0) renderSearchList();
}

// Save Recipe to Local Database
function saveActiveRecipe() {
  if (!activeRecipe) return;

  const exists = savedRecipes.some(
    (r) => r.id === activeRecipe.id || r.title === activeRecipe.title,
  );
  if (!exists) {
    savedRecipes.push(activeRecipe);
    localStorage.setItem("app_recipes", JSON.stringify(savedRecipes));
    renderSavedList();
    displayRecipe(activeRecipe);
  }
}
