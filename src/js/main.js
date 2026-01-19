
const areas = document.querySelectorAll(".area-filter-btn");
const categories = document.querySelectorAll(".category-card");
const gridBtn = document.getElementById("grid-view-btn");
const listBtn = document.getElementById("list-view-btn");
const recipegrid = document.getElementById("recipes-grid");
const backMeals = document.getElementById("back-to-meals-btn");
const recipeIngredients = document.getElementById("ingredients");
const recipeInstructions = document.getElementById("instructions");
const iframe = document.querySelector("iframe.absolute");
const logBtn = document.getElementById("log-meal-btn");
const links = document.querySelectorAll("a[data-target]");
const sections = document.querySelectorAll("section");
const loggedItems = document.getElementById("logged-items-list");
const productCategoryGrid = document.getElementById("product-categories");
const areascontainer = document.getElementById("areascontainer");
const searchInput = document.getElementById("search-input");
const recipeCount = document.getElementById("recipes-count");
const nutritionGrid = document.getElementById("nutrition-facts-container");
const clearfoodlogBtn = document.getElementById("clear-foodlog");
const loggedCount = document.getElementById("loggedcount");
const quicklogbtn = document.querySelector(".quick-log-btn");
const sideoverlay = document.getElementById("sidebar-overlay");
const sidebar = document.getElementById("sidebar");
const headerMenuBtn = document.getElementById("header-menu-btn");
const SidebarCloseBtn = document.getElementById("sidebar-close-btn");
const ingredientNumber=document.getElementById("ingredientNumber");
const foodLogDate = document.getElementById("foodlog-date"); 
const dateToday = new Date();

const formattedDate = dateToday.toLocaleDateString("en-US", {
  weekday: "long",
  month: "short",
  day: "numeric",
});
let currentMeal = null;
let CurrentNutrition = null;
let currmeals = [];
let servingNumber = 1;
let recipecard;
function getTodayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function updateAndRenderWeek(todayKey, todayCalories, itemcount) {
  const chart = document.getElementById("weekly-chart");
  chart.innerHTML = "";

  const savedCalories = JSON.parse(localStorage.getItem("calories")) || {};
  const items = JSON.parse(localStorage.getItem("itemcount")) || {};

  items[todayKey] = itemcount;
  savedCalories[todayKey] = todayCalories;
  localStorage.setItem("calories", JSON.stringify(savedCalories));
  localStorage.setItem("itemcount", JSON.stringify(items));

  const today = new Date();

  for (let i = -6; i <= 0; i++) {
    const d = new Date();
    d.setDate(today.getDate() + i);

    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const calories = savedCalories[key] || 0;
    const count = items[key] || 0;

    const dayDiv = document.createElement("div");
    dayDiv.className = "text-center";

    dayDiv.innerHTML = `
      <p class="text-xs text-gray-500 mb-1">${d.toLocaleDateString("en", { weekday: "short" })}</p>
      <p class="text-sm font-medium text-gray-900">${d.getDate()}</p>
      <div class="mt-2 text-gray-300">
        <p class="text-lg font-bold ${calories !== 0 ? "text-green-500":""}">${calories}</p>
        <p class="text-xs">kcal</p>
      </div>
      <p class="text-xs text-gray-400 mt-1 ${count !== 0 ? "text-green-500":""}">${count == 0 ? "" : items[key] + " items"}</p>
    `;

    chart.appendChild(dayDiv);
    if (d.toDateString() === today.toDateString()) {
      dayDiv.classList.add("bg-indigo-100");
    }
  }
}

function checkNewDay() {
  const today = getTodayKey();
  const lastDate = localStorage.getItem("lastLogDate");

  if (lastDate !== today) {
    console.log("Not same Date");
    localStorage.setItem("foodLog", JSON.stringify([]));
    localStorage.setItem("lastLogDate", today);
    clearfoodlogBtn.style.display = "none";
  } else {
    console.log("same day");
  }
}
checkNewDay();
let foodLog = [];

if (localStorage.getItem("foodLog")) {
  foodLog = JSON.parse(localStorage.getItem("foodLog"));
  displayfoodlog(foodLog);
  CheckNutritionfacts(foodLog);
}
if (foodLog.length == 0) {
  let catona = `<div class="space-y-2"><div class="text-center py-8 text-gray-500">
                  <i
                    class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"
                  ></i>
                  <p class="font-medium">No meals logged today</p>
                  <p class="text-sm">
                    Add meals from the Meals page or scan products
                  </p>
                </div>
                  </div>`;
  loggedItems.innerHTML = catona;
  CheckNutritionfacts(foodLog);
}

links.forEach((link) => {
  link.addEventListener("click", (e) => {
    e.preventDefault(); 
    links.forEach((link) => {
      link.classList.remove("bg-emerald-50", "text-emerald-700");
      link.classList.add("text-gray-600", "hover:bg-gray-50");
    });
    link.classList.add("bg-emerald-50", "text-emerald-700");
    link.classList.remove("text-gray-600", "hover:bg-gray-50");

    const targetIds = link.dataset.target.split(","); 
    if (
      targetIds.includes("all-recipes-section") &&
      targetIds.includes("search-filters-section") &&
      targetIds.includes("meal-categories-section")
    ) {
      const headerName = document.getElementById("headerName");
      headerName.textContent = "Meals & Recipes";
      const description = document.getElementById("headerDescription");
      description.textContent =
        "Discover delicious and nutritious recipes tailored for you";
    } else {
      const headerName = document.getElementById("headerName");
      headerName.textContent = "Foodlog";
      const description = document.getElementById("headerDescription");
      description.textContent = "Track your meals and track your nutrition";
    }

    sections.forEach((section) => {
      if (targetIds.includes(section.id)) {
        section.classList.remove("hidden");
      } else {
        section.classList.add("hidden"); 
      }
    });
  });
});
function displayAreas(areas) {
  for (let i = 0; i < areas.length; i++) {
    const btn = document.createElement("button");
    btn.textContent = areas[i].name;
    btn.id = areas[i].name;
    btn.className =
      "area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
    areascontainer.appendChild(btn);
  }
}
function displayCategories(categories) {
  let box = ``;
  for (let i = 0; i < categories.length; i++) {
    box += `<div
              class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
              data-category="${categories[i].name}"
            >
              <div class="flex items-center gap-2.5">
                <div
                  class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
                >
                  <i class="fa-solid fa-drumstick-bite"></i>
                </div>
                <div>
                  <h3 class="text-sm font-bold text-gray-900">${categories[i].name}</h3>
                </div>
              </div>
            </div>`;
  }
  document.getElementById("categories-grid").innerHTML = box;
  const categoriess = document.querySelectorAll(".category-card");
  categoriess.forEach((category) => {
    category.addEventListener("click", () => {
      getCategoryRecipes(category.getAttribute("data-category"));
    });
  });
}
async function getCategories() {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/categories`,
  );
  let data = await response.json();
  displayCategories(data.results);
}
async function getAreas() {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/areas`,
  );
  let data = await response.json();
  displayAreas(data.results);
}
async function searchRecipes(val) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/search?q=${val}&page=1&limit=25`,
  );
  let data = await response.json();
  if (data.results.length == 0) {
    recipeCount.textContent = `Showing 0 recipes for ${val}`;
    recipegrid.innerHTML = `<div class="flex flex-col items-center justify-center py-12 text-center">
    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
    </div>
    <p class="text-gray-500 text-lg">No recipes found</p>
    <p class="text-gray-400 text-sm mt-2">Try searching for something else</p>
</div>`;
  } else {
    recipeCount.textContent = `Showing ${data.results.length} recipes for ${val}`;
    displayRecipes(data.results);
  }
}

getAreas();
getCategories();
getAllRecipes();

async function getCategoryRecipes(category) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/filter?page=1&limit=25&category=${category}`,
  );
  let categoryMeal = await response.json();
  recipeCount.textContent = `Showing ${categoryMeal.results.length} ${category} recipes`;
  displayRecipes(categoryMeal.results);
  console.log(categoryMeal);
}
async function getAllRecipes() {
  let response = await fetch(
    "https://nutriplan-api.vercel.app/api/meals/filter?category=chicken&page=1&limit=25",
  );
  let Allareas = await response.json();
  recipeCount.textContent = `Showing ${Allareas.results.length} recipes`;
  displayRecipes(Allareas.results);
  console.log(Allareas);
}

async function getAreaRecipes(area) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/filter?page=1&limit=25&area=${area}`,
  );
  let areaMeal = await response.json();
  recipeCount.textContent = `Showing ${areaMeal.results.length} ${area} recipes`;
  displayRecipes(areaMeal.results);
  console.log(areaMeal);
}
areascontainer.addEventListener("click", (e) => {
  if (e.target.classList.contains("area-filter-btn")) {
    const buttons = areascontainer.querySelectorAll(".area-filter-btn");
    buttons.forEach((btn) => {
      btn.className =
        "area-filter-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
    });
    e.target.className =
      "area-filter-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all";
    if (e.target.id == "all") {
      getAllRecipes();
    } else {
      getAreaRecipes(e.target.id);
    }
  }
});

function displayRecipes(meals) {
  let box = ``;
  currmeals = meals;
  console.log(currmeals);

  if (gridBtn.classList.contains("active")) {
    recipegrid.classList.add("grid", "grid-cols-4", "gap-5");
    recipegrid.classList.remove("grid-cols-2", "gap-4");

    for (let i = 0; i < meals.length; i++) {
      box += `
        <div
              class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
             data-meal-id="${meals[i].id}"
            >
              <div class="relative h-48 overflow-hidden">
                <img
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src="${meals[i].thumbnail}"
                  alt="Teriyaki Chicken Casserole"
                  loading="lazy"
                />
                <div class="tags absolute bottom-3 left-3 flex gap-2" >
                  <span
                    class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
                  >
                    ${meals[i].category}
                  </span>
                  <span
                    class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
                  >
                    ${meals[i].area}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3
                  class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
                >
                  ${meals[i].name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                  ${meals[i].instructions[0]}
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                    ${meals[i].category}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                    ${meals[i].area}
                  </span>
                </div>
              </div>
            </div>`;
    }
  }
  if (listBtn.classList.contains("active")) {
    recipegrid.classList.remove("grid", "grid-cols-4", "gap-5");
    recipegrid.classList.add("grid", "grid-cols-2", "gap-4");
    for (let i = 0; i < meals.length; i++) {
      box += `<div class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group flex flex-row h-40" data-meal-id="${meals[i].id}">
            <div class="relative overflow-hidden w-48 h-full">
                <img class="w-full object-cover group-hover:scale-110 transition-transform duration-500 h-full" src="${meals[i].thumbnail}" alt="Air Fryer Egg Rolls" loading="lazy">
                <div class="absolute bottom-3 left-3 flex gap-2 hidden">
                    
                        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">
                            <i class="mr-1 text-emerald-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-tag" data-prefix="fas" data-icon="tag" role="img" viewBox="0 0 512 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M32.5 96l0 149.5c0 17 6.7 33.3 18.7 45.3l192 192c25 25 65.5 25 90.5 0L483.2 333.3c25-25 25-65.5 0-90.5l-192-192C279.2 38.7 263 32 246 32L96.5 32c-35.3 0-64 28.7-64 64zm112 16a32 32 0 1 1 0 64 32 32 0 1 1 0-64z"></path></svg></i>Side
                        </span>
                    
                    
                        <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-lg">
                            <i class="mr-1 text-blue-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-globe" data-prefix="fas" data-icon="globe" role="img" viewBox="0 0 512 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M351.9 280l-190.9 0c2.9 64.5 17.2 123.9 37.5 167.4 11.4 24.5 23.7 41.8 35.1 52.4 11.2 10.5 18.9 12.2 22.9 12.2s11.7-1.7 22.9-12.2c11.4-10.6 23.7-28 35.1-52.4 20.3-43.5 34.6-102.9 37.5-167.4zM160.9 232l190.9 0C349 167.5 334.7 108.1 314.4 64.6 303 40.2 290.7 22.8 279.3 12.2 268.1 1.7 260.4 0 256.4 0s-11.7 1.7-22.9 12.2c-11.4 10.6-23.7 28-35.1 52.4-20.3 43.5-34.6 102.9-37.5 167.4zm-48 0C116.4 146.4 138.5 66.9 170.8 14.7 78.7 47.3 10.9 131.2 1.5 232l111.4 0zM1.5 280c9.4 100.8 77.2 184.7 169.3 217.3-32.3-52.2-54.4-131.7-57.9-217.3L1.5 280zm398.4 0c-3.5 85.6-25.6 165.1-57.9 217.3 92.1-32.7 159.9-116.5 169.3-217.3l-111.4 0zm111.4-48C501.9 131.2 434.1 47.3 342 14.7 374.3 66.9 396.4 146.4 399.9 232l111.4 0z"></path></svg></i>Chinese
                        </span>
                    
                </div>
            </div>
            <div class="p-4">
                <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                    ${meals[i].name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                    ${meals[i].instructions[0]}
                </p>
                <div class="flex items-center justify-between text-xs">
                    <span class="font-semibold text-gray-900">
                        <i class="mr-1 text-emerald-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-utensils" data-prefix="fas" data-icon="utensils" role="img" viewBox="0 0 512 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M63.9 14.4C63.1 6.2 56.2 0 48 0s-15.1 6.2-16 14.3L17.9 149.7c-1.3 6-1.9 12.1-1.9 18.2 0 45.9 35.1 83.6 80 87.7L96 480c0 17.7 14.3 32 32 32s32-14.3 32-32l0-224.4c44.9-4.1 80-41.8 80-87.7 0-6.1-.6-12.2-1.9-18.2L223.9 14.3C223.1 6.2 216.2 0 208 0s-15.1 6.2-15.9 14.4L178.5 149.9c-.6 5.7-5.4 10.1-11.1 10.1-5.8 0-10.6-4.4-11.2-10.2L143.9 14.6C143.2 6.3 136.3 0 128 0s-15.2 6.3-15.9 14.6L99.8 149.8c-.5 5.8-5.4 10.2-11.2 10.2-5.8 0-10.6-4.4-11.1-10.1L63.9 14.4zM448 0C432 0 320 32 320 176l0 112c0 35.3 28.7 64 64 64l32 0 0 128c0 17.7 14.3 32 32 32s32-14.3 32-32l0-448c0-17.7-14.3-32-32-32z"></path></svg></i>
                        ${meals[i].category}
                    </span>
                    <span class="font-semibold text-gray-500">
                        <i class="mr-1 text-blue-500" data-fa-i2svg=""><svg class="svg-inline--fa fa-globe" data-prefix="fas" data-icon="globe" role="img" viewBox="0 0 512 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M351.9 280l-190.9 0c2.9 64.5 17.2 123.9 37.5 167.4 11.4 24.5 23.7 41.8 35.1 52.4 11.2 10.5 18.9 12.2 22.9 12.2s11.7-1.7 22.9-12.2c11.4-10.6 23.7-28 35.1-52.4 20.3-43.5 34.6-102.9 37.5-167.4zM160.9 232l190.9 0C349 167.5 334.7 108.1 314.4 64.6 303 40.2 290.7 22.8 279.3 12.2 268.1 1.7 260.4 0 256.4 0s-11.7 1.7-22.9 12.2c-11.4 10.6-23.7 28-35.1 52.4-20.3 43.5-34.6 102.9-37.5 167.4zm-48 0C116.4 146.4 138.5 66.9 170.8 14.7 78.7 47.3 10.9 131.2 1.5 232l111.4 0zM1.5 280c9.4 100.8 77.2 184.7 169.3 217.3-32.3-52.2-54.4-131.7-57.9-217.3L1.5 280zm398.4 0c-3.5 85.6-25.6 165.1-57.9 217.3 92.1-32.7 159.9-116.5 169.3-217.3l-111.4 0zm111.4-48C501.9 131.2 434.1 47.3 342 14.7 374.3 66.9 396.4 146.4 399.9 232l111.4 0z"></path></svg></i>
                        ${meals[i].area}
                    </span>
                </div>
            </div>
        </div>`;
    }
  }

  document.querySelector("#recipes-grid").innerHTML = box;
  recipecard = document.querySelectorAll(".recipe-card");
  recipecard.forEach((card) => {
    console.log(card);
    card.addEventListener("click", () => {
      document
        .getElementById("meal-categories-section")
        .classList.add("hidden");
      document.getElementById("all-recipes-section").classList.add("hidden");
      document.getElementById("search-filters-section").classList.add("hidden");
      document.getElementById("meal-details").classList.remove("hidden");
      getMealDetails(card.getAttribute("data-meal-id"));
    });
  });
}
/*async function getRecipeAnalyize(ingredients,name) {
  let loaderNutrition = document.getElementById("loader-nutrition"); // loader element
  try {
    // Show loader while waiting
    
   loaderNutrition.classList.remove("hidden");
   console.log("Loader element:", loaderNutrition);

    // Hardcoded recipe ingredients
    let recipeData = {
      recipeName: name,
      ingredients: ingredients,
    };
    console.log(recipeData);

    // Send POST request
    let response = await fetch(
      "https://nutriplan-api.vercel.app/api/nutrition/analyze",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "APyUnUONlLncrQSVesYcZGkG6D8KRrwX4Es2ueHc",
        },
        body: JSON.stringify(recipeData),
      },
    );

    let data = await response.json();

    CurrentNutrition = data.data;
    displayNutrition(CurrentNutrition);
    console.log("CurrentNutrition:", CurrentNutrition);
  } catch (error) {
    console.error("Error analyzing recipe:", error);
  } finally {
    loaderNutrition.classList.add("hidden");
  }
}*/
quicklogbtn.addEventListener("click", () => {
  const targetLink = Array.from(links).find(
    (link) =>
      link.dataset.target ===
      "meal-categories-section,all-recipes-section,search-filters-section",
  );

  if (targetLink) {
    targetLink.click(); 
  }
});
document.querySelector(".quick-scan-btn").addEventListener("click", () => {
  const targetLink = Array.from(links).find(
    (link) => link.dataset.target === "products-section",
  );

  if (targetLink) {
    targetLink.click();
  }
})



async function getRecipeAnalyize(ingredients, name) {
  const loaderNutrition = document.getElementById("loader-nutrition");
  console.log("Loader element:", loaderNutrition);

  try {
    document.getElementById("nutritioncontent").innerHTML = ``;
    if (loaderNutrition) {
      loaderNutrition.classList.remove("hidden");
    }

    const recipeData = {
      recipeName: name,
      ingredients: ingredients,
    };

    console.log("Sending:", recipeData);

    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/nutrition/analyze",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": "APyUnUONlLncrQSVesYcZGkG6D8KRrwX4Es2ueHc",
        },
        body: JSON.stringify(recipeData),
      },
    );

    const data = await response.json();

    CurrentNutrition = data.data;
    displayNutrition(CurrentNutrition);
  } catch (error) {
    CurrentNutrition = {
      servings: 0,
      perServing: {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
      },
      totals: { calories: 0 },
    };
    displayNutrition({
      servings: 0,
      perServing: {
        calories: 0,
        protein: 0,
        carbs: 0,
        fat: 0,
        fiber: 0,
        sugar: 0,
      },
      totals: { calories: 0 },
    });
  } finally {
    if (loaderNutrition) {
      loaderNutrition.classList.add("hidden");
    }
  }
}

function displayNutrition(nutrition) {
  const heroCal = document.getElementById("hero-calories");
  const heroServings = document.getElementById("hero-servings");
  heroServings.textContent = `${nutrition.servings} servings`;
  heroCal.textContent = `${nutrition.perServing.calories} cal/serving`;
  document.getElementById("nutritioncontent").innerHTML = ``;
  document.getElementById("nutritioncontent").innerHTML = `
  <p class="text-sm text-gray-500 mb-4">Per serving</p>

                  <div
                    class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl"
                  >
                    <p class="text-sm text-gray-600">Calories per serving</p>
                    <p
                      class="text-4xl font-bold text-emerald-600"
                      id="calories"
                    >
                      ${nutrition.perServing.calories}
                    </p>
                    <p class="text-xs text-gray-500 mt-1" id="total">${nutrition.totals.calories}</p>
                  </div>

                  <div class="space-y-4">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span class="text-gray-700">Protein</span>
                      </div>
                      <span class="font-bold text-gray-900">${nutrition.perServing.protein}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-emerald-500 h-2 rounded-full"
                        style="width: ${Math.min(nutrition.perServing.protein, 100)}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span class="text-gray-700">Carbs</span>
                      </div>
                      <span class="carb font-bold text-gray-900">${nutrition.perServing.carbs}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-blue-500 h-2 rounded-full"
                        style="width: ${Math.min(nutrition.perServing.carbs, 100)}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700">Fat</span>
                      </div>
                      <span class="fat font-bold text-gray-900">${nutrition.perServing.fat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-purple-500 h-2 rounded-full"
                        style="width: ${Math.min(nutrition.perServing.fat, 100)}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700">Fiber</span>
                      </div>
                      <span class="fiber font-bold text-gray-900">${nutrition.perServing.fiber}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-orange-500 h-2 rounded-full"
                        style="width: ${Math.min(nutrition.perServing.fiber, 100)}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700">Sugar</span>
                      </div>
                      <span class="fiber font-bold text-gray-900">${nutrition.perServing.sugar}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-pink-500 h-2 rounded-full"
                        style="width: ${Math.min(nutrition.perServing.sugar, 100)}%"
                      ></div>
                    </div>
                  </div>

                  `;
}
async function getMealDetails(id) {
  try {
    logBtn.style.display = "none";

    let response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/${id}`,
    );
    let meal = await response.json();

    currentMeal = meal.result;
    console.log("meal", meal.result);
    displayMealDetails(meal.result);
    let ingredientsArray = meal.result.ingredients.map(
      (item) => `${item.measure} ${item.ingredient}`,
    );
    console.log("ingredients", ingredientsArray);
    await getRecipeAnalyize(ingredientsArray, meal.result.name);
  } catch (error) {
    console.error(error);
  } finally {
    logBtn.style.display = "block";
  }
}

function displayMealDetails(meal) {
  let box = ``;
  ingredientNumber.textContent = `${meal.ingredients.length} items`;
  box += `
    <div class="relative h-80 md:h-96">
              <img
                src="${meal.thumbnail}"
                alt="Teriyaki Chicken Casserole"
                class="w-full h-full object-cover"
              />
              <div
                class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
              ></div>
              <div class="absolute bottom-0 left-0 right-0 p-8">
                <div class="flex items-center gap-3 mb-3">
                  <span
                    class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full"
                    >${meal.category}</span
                  >
                  <span
                    class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full"
                    >${meal.area}</span
                  >
                  
                  >
                </div>
                <h1 class="text-3xl md:text-4xl font-bold text-white mb-2">
                  ${meal.name}
                </h1>
                <div class="flex items-center gap-6 text-white/90">
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-clock"></i>
                    <span>30 min</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-utensils"></i>
                    <span id="hero-servings">4 servings</span>
                  </span>
                  <span class="flex items-center gap-2">
                    <i class="fa-solid fa-fire"></i>
                    <span id="hero-calories">485 cal/serving</span>
                  </span>
                </div>
              </div>
            </div>`;
  document.querySelector("#recipe-info").innerHTML = box;
  box = ``;
  for (let i = 0; i < meal.ingredients.length; i++) {
    box += `<div
                    class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
                    />
                    <span class="text-gray-700">
                      <span class="font-medium text-gray-900">${meal.ingredients[i].measure}</span> ${meal.ingredients[i].ingredient}
                      sauce
                    </span>
                  </div>`;
  }
  recipeIngredients.innerHTML = box;

  box = ``;
  for (let i = 0; i < meal.instructions.length; i++) {
    box += ` <div
                    class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div
                      class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0"
                    >
                      ${i + 1}
                    </div>
                    <p class="text-gray-700 leading-relaxed pt-2">
                      ${meal.instructions[i]}
                    </p>
                  </div> `;
  }
  recipeInstructions.innerHTML = box;
  box = ``;

  let videos = toEmbedUrl(meal.youtube);
  iframe.src = `https://www.youtube.com/embed/${videos}`;
}
function toEmbedUrl(youtubeUrl) {
  if (!youtubeUrl) return "";
  const videoId = youtubeUrl.split("v=")[1]?.split("&")[0];
  return videoId;
}
logBtn.addEventListener("click", () => {
  let box = ``;
  document.getElementById("log-meal-modal").classList.remove("hidden");
  document.querySelector(".image").src = currentMeal.thumbnail;
  document.querySelector(".name").textContent = currentMeal.name;
  document.getElementById("modal-calories").textContent =
    `${CurrentNutrition.perServing.calories}`;
  document.getElementById("modal-protein").textContent =
    `${CurrentNutrition.perServing.protein} g`;
  document.getElementById("modal-carbs").textContent =
    `${CurrentNutrition.perServing.carbs} g`;
  document.getElementById("modal-fat").textContent =
    `${CurrentNutrition.perServing.fat} g`;
});
headerMenuBtn.addEventListener("click", () => {
  sidebar.classList.add("open");
  sideoverlay.classList.add("active");
})
SidebarCloseBtn.addEventListener("click", () => {
  sidebar.classList.remove("open");
  sideoverlay.classList.remove("active");
})

document.getElementById("cancel-log-meal").addEventListener("click", () => {
  document.getElementById("log-meal-modal").classList.add("hidden");
});
document.getElementById("increase-servings").addEventListener("click", () => {
  if (servingNumber == 10) {
    return;
  }
  servingNumber = servingNumber + 0.5;

  document.getElementById("meal-servings").value = servingNumber;
});
document.getElementById("decrease-servings").addEventListener("click", () => {
  if (servingNumber <= 1) return;
  servingNumber -= 0.5;
  document.getElementById("meal-servings").value = servingNumber;
});
document.getElementById("confirm-log-meal").addEventListener("click", () => {
  let recipe = {
    image: currentMeal.thumbnail,
    name: currentMeal.name,
    serving: servingNumber,
    type: "Recipe",
    calories: CurrentNutrition.perServing.calories,
    protein: CurrentNutrition.perServing.protein,
    carbs: CurrentNutrition.perServing.carbs,
    fat: CurrentNutrition.perServing.fat,
    time: new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }),
  };
  foodLog.push(recipe);
  localStorage.setItem("foodLog", JSON.stringify(foodLog));
  displayfoodlog(foodLog);
  CheckNutritionfacts(foodLog);
  document.getElementById("log-meal-modal").classList.add("hidden");
  alert("Meal logged successfully!");
});

backMeals.addEventListener("click", () => {
  document.getElementById("meal-categories-section").classList.remove("hidden");
  document.getElementById("all-recipes-section").classList.remove("hidden");
  document.getElementById("search-filters-section").classList.remove("hidden");
  document.getElementById("meal-details").classList.add("hidden");
});

function toggleView(isList) {
  if (isList) {
    listBtn.classList.add("active");
    gridBtn.classList.remove("active");
    gridBtn.classList.remove("bg-white", "rounded-md", "shadow-sm");
    listBtn.classList.add("bg-white", "rounded-md", "shadow-sm");
  } else {
    gridBtn.classList.add("active");
    listBtn.classList.remove("active");
    gridBtn.classList.add("bg-white", "rounded-md", "shadow-sm");
    listBtn.classList.remove("bg-white", "rounded-md", "shadow-sm");
  }
  displayRecipes(currmeals);
}
gridBtn.addEventListener("click", () => toggleView(false));
listBtn.addEventListener("click", () => toggleView(true));
function CheckNutritionfacts(foodLog) {
  let Protein = 0;
  let carbs = 0;
  let fat = 0;
  let calories = 0;
  for (let i = 0; i < foodLog.length; i++) {
    Protein += foodLog[i].protein;
    carbs += foodLog[i].carbs;
    fat += foodLog[i].fat;
    calories += foodLog[i].calories;
  }
  if (Protein > 65) {
    document.getElementById("totalprotein").classList.add("text-red-500");
    document.getElementById("proteinbar").classList.add("bg-red-500");
  } else {
    document.getElementById("totalprotein").classList.remove("text-red-500");
    document.getElementById("proteinbar").classList.remove("bg-red-500");
  }
  if (carbs >= 250) {
    document.getElementById("totalcarbs").classList.add("text-red-500");
    document.getElementById("carbsbar").classList.add("bg-red-500");
  } else {
    document.getElementById("totalcarbs").classList.remove("text-red-500");
    document.getElementById("carbsbar").classList.remove("bg-red-500");
  }
  if (fat > 65) {
    document.getElementById("totalfats").classList.add("text-red-500");
    document.getElementById("fatbar").classList.add("bg-red-500");
  } else {
    document.getElementById("totalfats").classList.remove("text-red-500");
    document.getElementById("fatbar").classList.remove("bg-red-500");
  }
  if (calories > 2000) {
    document.getElementById("totalcal").classList.add("text-red-500");
    document.getElementById("calbar").classList.add("bg-red-500");
  } else {
    document.getElementById("totalcal").classList.remove("text-red-500");
    document.getElementById("calbar").classList.remove("bg-red-500");
  }
  document.getElementById("totalfats").textContent = `${fat}/65g`;
  document.getElementById("totalcarbs").innerHTML = `${carbs}/250g`;
  document.getElementById("totalprotein").innerHTML = `${Protein}/65g`;
  document.getElementById("totalcal").innerHTML = `${calories}/2000kcal`;
  document.getElementById("calbar").style.width =
    `${Math.min((calories / 2000) * 100, 100)}%`;
  document.getElementById("fatbar").style.width =
    `${Math.min((fat / 65) * 100, 100)}%`;
  document.getElementById("carbsbar").style.width =
    `${Math.min((carbs / 250) * 100, 100)}%`;
  document.getElementById("proteinbar").style.width =
    `${Math.min((Protein / 65) * 100, 100)}%`;
  updateAndRenderWeek(getTodayKey(), calories, foodLog.length);
}
function displayfoodlog(foodLog) {
  let box = ``;
  console.log(foodLog);
  foodLogDate.textContent = formattedDate;
  loggedCount.textContent = `Logged Items (${foodLog.length})`;
  if (foodLog.length == 0) {
    clearfoodlogBtn.style.display = "none";
    console.log("empty");
    box = `<div class="space-y-2"><div class="text-center py-8 text-gray-500">
                  <i
                    class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"
                  ></i>
                  <p class="font-medium">No meals logged today</p>
                  <p class="text-sm">
                    Add meals from the Meals page or scan products
                  </p>
                </div>
                  </div>`;
    loggedItems.innerHTML = box;
    return;
  }

  clearfoodlogBtn.style.display = "block";

  box += `<div class="space-y-3 max-h-96 overflow-y-auto">
                `;
  for (let i = 0; i < foodLog.length; i++) {
    if (foodLog[i].type == "Recipe") {
      box += `
           
                    <div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
                        <div class="flex items-center gap-4">
                            <img src="${foodLog[i].image}" alt="15-minute chicken &amp; halloumi burgers" class="w-14 h-14 rounded-xl object-cover">
                            <div>
                                <p class="font-semibold text-gray-900">${foodLog[i].name}</p>
                                <p class="text-sm text-gray-500">
                                    ${servingNumber} serving
                                    <span class="mx-1">•</span>
                                    <span class="text-emerald-600">${foodLog[i].type}</span>
                                </p>
                                <p class="text-xs text-gray-400 mt-1">${foodLog[i].time}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-4">
                            <div class="text-right">
                                <p class="text-lg font-bold text-emerald-600">${foodLog[i].calories}</p>
                                <p class="text-xs text-gray-500">kcal</p>
                            </div>
                            <div class="hidden md:flex gap-2 text-xs text-gray-500">
                                <span class="px-2 py-1 bg-blue-50 rounded">${foodLog[i].protein}g P</span>
                                <span class="px-2 py-1 bg-amber-50 rounded">${foodLog[i].carbs}g C</span>
                                <span class="px-2 py-1 bg-purple-50 rounded">${foodLog[i].fat}g F</span>
                            </div>
                            <button class="remove-foodlog-item text-gray-400 hover:text-red-500 transition-all p-2" data-index="${i}">
                                <i data-fa-i2svg=""><svg class="svg-inline--fa fa-trash-can" data-prefix="fas" data-icon="trash-can" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z"></path></svg></i>
                            </button>
                        </div>
                    </div>`;
    }
    if (foodLog[i].type == "Product") {
      box += `<div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
                        <div class="flex items-center gap-4">
                            <div class="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <i class="text-blue-600 text-xl" data-fa-i2svg=""><svg class="svg-inline--fa fa-box" data-prefix="fas" data-icon="box" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M369.4 128l-34.3-48-222.1 0-34.3 48 290.7 0zM0 148.5c0-13.3 4.2-26.3 11.9-37.2L60.9 42.8C72.9 26 92.3 16 112.9 16l222.1 0c20.7 0 40.1 10 52.1 26.8l48.9 68.5c7.8 10.9 11.9 23.9 11.9 37.2L448 416c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 148.5z"></path></svg></i>
                                </div>
                            <div>
                                <p class="font-semibold text-gray-900">${foodLog[i].brand}</p>
                                <p class="text-sm text-gray-500">
                                    ${foodLog[i].name}
                                    <span class="mx-1">•</span>
                                    <span class="text-blue-600">Product</span>
                                </p>
                                <p class="text-xs text-gray-400 mt-1">${foodLog[i].time}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-4">
                            <div class="text-right">
                                <p class="text-lg font-bold text-emerald-600">${foodLog[i].calories}</p>
                                <p class="text-xs text-gray-500">kcal</p>
                            </div>
                            <div class="hidden md:flex gap-2 text-xs text-gray-500">
                                <span class="px-2 py-1 bg-blue-50 rounded">${foodLog[i].protein}g P</span>
                                <span class="px-2 py-1 bg-amber-50 rounded">${foodLog[i].carbs}g C</span>
                                <span class="px-2 py-1 bg-purple-50 rounded">${foodLog[i].fat}g F</span>
                            </div>
                            <button class="remove-foodlog-item text-gray-400 hover:text-red-500 transition-all p-2" data-index="${i}">
                                <i data-fa-i2svg=""><svg class="svg-inline--fa fa-trash-can" data-prefix="fas" data-icon="trash-can" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z"></path></svg></i>
                            </button>
                        </div>
                    </div>`;
    }
  }
  box += `</div>`;

  loggedItems.innerHTML = box;
  const removeButtons = document.querySelectorAll(".remove-foodlog-item");
  removeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const index = parseInt(btn.dataset.index);
      foodLog.splice(index, 1);
      localStorage.setItem("foodLog", JSON.stringify(foodLog));
      displayfoodlog(foodLog);
      CheckNutritionfacts(foodLog);
    });
  });
}

clearfoodlogBtn.addEventListener("click", () => {
  localStorage.setItem("foodLog", JSON.stringify([]));
  foodLog = [];
  displayfoodlog(foodLog);
  CheckNutritionfacts(foodLog);
});

async function getProductCateories() {
  let response = await fetch(
    "https://nutriplan-api.vercel.app/api/products/categories",
  );
  let categories = await response.json();
  console.log(categories.results);
  displayProductCategories(categories.results);
}
function displayProductCategories(categories) {
  let box = ``;
  for (let i = 0; i < 5; i++) {
    box += `<button
                class="product-category-btn px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium whitespace-nowrap hover:bg-emerald-200 transition-all"
              data-category="${categories[i].name}">
                ${categories[i].name}
              </button>`;
  }
  productCategoryGrid.innerHTML = box;

  const productCategoryBtns = document.querySelectorAll(
    ".product-category-btn",
  );
  productCategoryBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-category");
      getCategoryProducts(category);
    });
  });
}

getProductCateories();

async function getCategoryProducts(category) {
  //let loader = document.getElementById("loader");

  try {
    //loader.classList.remove("hidden");

    let response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/category/${category}`,
    );

    let products = await response.json();
    console.log(products.results);
    displayProducts(products.results);
  } catch (error) {
    console.error("Error fetching products:", error);
  }
}
//todo make the other ifs
function displayProducts(products) {
  let box = ``;
  for (let i = 0; i < products.length; i++) {
    box += `<div
                class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
                data-barcode="${products[i].barcode}"
              >
                <div
                  class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden"
                >
                  <img
                    class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                    src="${products[i].image}"
                    alt="Product Name"
                    loading="lazy"
                  />
`;
    if (products[i].nutritionGrade == "a") {
      box += `
                  
                  <div
                    class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>`;
    }
    if (products[i].nutritionGrade == "e") {
      box += `
                  
                  <div
                    class="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>`;
    }
    if (products[i].nutritionGrade == "b") {
      box += `
                  
                  <div
                    class="absolute top-2 left-2 bg-lime-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>`;
    }
    if (products[i].nutritionGrade == "c") {
      box += `
                  
                  <div
                    class="absolute top-2 left-2 bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>`;
    }
    if (products[i].nutritionGrade == "d") {
      box += `
                  
                  <div
                    class="absolute top-2 left-2 bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>`;
    }
    if (products[i].nutritionGrade == "unknown") {
      box += `
                  
                  <div
                    class="absolute top-2 left-2 bg-gray-400 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>`;
    }
    if (products[i].nutritionGrade == "a") {
      box += `
                  
                  <div
                    class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
                  >
                    Nutri-Score ${products[i].nutritionGrade}
                  </div>`;
    }
    if (products[i].novaGroup == "1") {
      box += `     <div
                    class="absolute top-2 right-2 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center bg-green-500"
                    title="NOVA ${products[i].novaGroup}"
                  >
                    ${products[i].novaGroup}
                  </div>`;
    }
    if (products[i].novaGroup == "4") {
      box += `     <div
                    class="absolute top-2 right-2 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center  bg-red-500"
                    title="NOVA ${products[i].novaGroup}"
                  >
                    ${products[i].novaGroup}
                  </div>`;
    }
    if (products[i].novaGroup == "3") {
      box += `     <div
                    class="absolute top-2 right-2 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center bg-orange-500"
                    title="NOVA ${products[i].novaGroup}"
                  >
                    ${products[i].novaGroup}
                  </div>`;
    }
    if (products[i].novaGroup == "2") {
      box += `     <div
                    class="absolute top-2 right-2 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center bg-lime-500"
                    title="NOVA ${products[i].novaGroup}"
                  >
                    ${products[i].novaGroup}
                  </div>`;
    }
    if (!products[i].novaGroup) {
      box += `     <div
                    class="absolute top-2 right-2 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center bg-lime-500 hidden"
                    title="NOVA ${products[i].novaGroup}"
                  >
                    ${products[i].novaGroup}
                  </div>`;
    }

    box += `     </div>

                <div class="p-4">
                  <p
                    class="text-xs text-emerald-600 font-semibold mb-1 truncate"
                  >
                    ${products[i].brand}
                  </p>
                  <h3
                    class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors"
                  >
                    ${products[i].name}
                  </h3>

                  <div
                    class="flex items-center gap-3 text-xs text-gray-500 mb-3"
                  >
                    <span
                      ><i class="fa-solid fa-weight-scale mr-1"></i>250g</span
                    >
                    <span
                      ><i class="fa-solid fa-fire mr-1"></i>${products[i].nutrients.calories} kcal/100g</span
                    >
                  </div>

                 
                  <div class="grid grid-cols-4 gap-1 text-center">
                    <div class="bg-emerald-50 rounded p-1.5">
                      <p class="text-xs font-bold text-emerald-700">${products[i].nutrients.protein}g</p>
                      <p class="text-[10px] text-gray-500">Protein</p>
                    </div>
                    <div class="bg-blue-50 rounded p-1.5">
                      <p class="text-xs font-bold text-blue-700">${products[i].nutrients.carbs}g</p>
                      <p class="text-[10px] text-gray-500">Carbs</p>
                    </div>
                    <div class="bg-purple-50 rounded p-1.5">
                      <p class="text-xs font-bold text-purple-700">${products[i].nutrients.fat}g</p>
                      <p class="text-[10px] text-gray-500">Fat</p>
                    </div>
                    <div class="bg-orange-50 rounded p-1.5">
                      <p class="text-xs font-bold text-orange-700">${products[i].nutrients.sugar}g</p>
                      <p class="text-[10px] text-gray-500">Sugar</p>
                    </div>
                  </div>
                </div>
              </div>`;
  }
  document.querySelector("#products-grid").innerHTML = box;
  const productCards = document.querySelectorAll(".product-card");
  productCards.forEach((card) => {
    card.addEventListener("click", () => {
      document
        .querySelector("#product-detail-modal")
        .classList.remove("hidden");
      displayProductInfo(card.getAttribute("data-barcode"));
    });
  });
}
async function displayProductInfo(barcode) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`,
  );
  let product = await response.json();
  displayProductModal(product.result);
  console.log(product.result);
}
function displayProductModal(product) {
  let modal = document.querySelector("#product-detail-modal");
  modal.classList.remove("hidden");
  modal.innerHTML = "";
  modal.innerHTML = `
            <div class="bg-white rounded-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                
        <div class="p-6">
            <!-- Header -->
            <div class="flex items-start gap-6 mb-6">
                <div class="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                    
                        <img src="${product.image}" alt="CRISTALINE Eau De Source 0.5L" class="w-full h-full object-contain">
                    
                </div>
                <div class="flex-1">
                    <p class="text-sm text-emerald-600 font-semibold mb-1">${product.brand}</p>
                    <h2 class="text-2xl font-bold text-gray-900 mb-2">${product.name}</h2>
                    
                    
                    <div class="flex items-center gap-3">
                        
                            <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: #03814120">
                                <span class="w-8 h-8 rounded flex items-center justify-center text-white font-bold" style="background-color: #038141">
                                    ${product.nutritionGrade}
                                </span>
                                <div>
                                    <p class="text-xs font-bold" style="color: #038141">Nutri-Score</p>
                                    <p class="text-[10px] text-gray-600" id="score"></p>
                                </div>
                            </div>
                        
                        
                        
                            <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg ${product.novaGroup ? "" : "hidden"}" style="background-color: #03814120">
                                <span class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold" style="background-color: #038141">
                                    ${product.novaGroup}
                                </span>
                                <div>
                                    <p class="text-xs font-bold" style="color: #038141">NOVA</p>
                                    <p class="text-[10px] text-gray-600" id="rating"></p>
                                </div>
                            </div>
                        
                    </div>
                </div>
                <button class="close-product-modal text-gray-400 hover:text-gray-600">
                    <i class="text-2xl" data-fa-i2svg=""><svg class="svg-inline--fa fa-xmark" data-prefix="fas" data-icon="xmark" role="img" viewBox="0 0 384 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"></path></svg></i>
                </button>
            </div>
            
            <!-- Nutrition Facts -->
            <div class="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 mb-6 border border-emerald-200">
                <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i class="text-emerald-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-chart-pie" data-prefix="fas" data-icon="chart-pie" role="img" viewBox="0 0 576 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M512.4 240l-176 0c-17.7 0-32-14.3-32-32l0-176c0-17.7 14.4-32.2 31.9-29.9 107 14.2 191.8 99 206 206 2.3 17.5-12.2 31.9-29.9 31.9zM222.6 37.2c18.1-3.8 33.8 11 33.8 29.5l0 197.3c0 5.6 2 11 5.5 15.3L394 438.7c11.7 14.1 9.2 35.4-6.9 44.1-34.1 18.6-73.2 29.2-114.7 29.2-132.5 0-240-107.5-240-240 0-115.5 81.5-211.9 190.2-234.8zM477.8 288l64 0c18.5 0 33.3 15.7 29.5 33.8-10.2 48.4-35 91.4-69.6 124.2-12.3 11.7-31.6 9.2-42.4-3.9L374.9 340.4c-17.3-20.9-2.4-52.4 24.6-52.4l78.2 0z"></path></svg></i>
                    Nutrition Facts <span class="text-sm font-normal text-gray-500">(per 100g)</span>
                </h3>
                
                <div class="text-center mb-4 pb-4 border-b border-emerald-200">
                    <p class="text-4xl font-bold text-gray-900">${product.nutrients.calories}</p>
                    <p class="text-sm text-gray-500">Calories</p>
                </div>
                
                <div class="grid grid-cols-4 gap-4">
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-emerald-500 h-2 rounded-full" style="width: ${product.nutrients.protein}%"></div>
                        </div>
                        <p class="text-lg font-bold text-emerald-600">${product.nutrients.protein}g</p>
                        <p class="text-xs text-gray-500">Protein</p>
                    </div>
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-blue-500 h-2 rounded-full" style="width:${product.nutrients.carbs}%"></div>
                        </div>
                        <p class="text-lg font-bold text-blue-600">${product.nutrients.carbs}g</p>
                        <p class="text-xs text-gray-500">Carbs</p>
                    </div>
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-purple-500 h-2 rounded-full" style="width: ${product.nutrients.fat}%"></div>
                        </div>
                        <p class="text-lg font-bold text-purple-600">${product.nutrients.fat}g</p>
                        <p class="text-xs text-gray-500">Fat</p>
                    </div>
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-orange-500 h-2 rounded-full" style="width: ${product.nutrients.sugar}%"></div>
                        </div>
                        <p class="text-lg font-bold text-orange-600">${product.nutrients.sugar}g</p>
                        <p class="text-xs text-gray-500">Sugar</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-emerald-200">
                    <div class="text-center">
                        <p class="text-sm font-semibold text-gray-900">${product.nutrients.fat}g</p>
                        <p class="text-xs text-gray-500">Saturated Fat</p>
                    </div>
                    <div class="text-center">
                        <p class="text-sm font-semibold text-gray-900">${product.nutrients.fiber}g</p>
                        <p class="text-xs text-gray-500">Fiber</p>
                    </div>
                    <div class="text-center">
                        <p class="text-sm font-semibold text-gray-900">${product.nutrients.sodium}g</p>
                        <p class="text-xs text-gray-500">Salt</p>
                    </div>
                </div>
            </div>
            
            <!-- Additional Info -->
            
                
            
            
            
            
            <!-- Actions -->
            <div class="flex gap-3">
                <button class="add-product-to-log flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all" data-barcode="3268840001008">
                    <i class="mr-2" data-fa-i2svg=""><svg class="svg-inline--fa fa-plus" data-prefix="fas" data-icon="plus" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z"></path></svg></i>Log This Food
                </button>
                <button class="close-product-modal flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">
                    Close
                </button>
            </div>
        </div>
    
            </div>
        `;
  if (product.nutritionGrade == "a"){
    document.getElementById("score").textContent = "Excellent";}
  else if (product.nutritionGrade == "b"){
    document.getElementById("score").textContent = "Good";
  }
  else if (product.nutritionGrade == "c"){
    document.getElementById("score").textContent = "Average";
  }
  else if (product.nutritionGrade == "d"){
    document.getElementById("score").textContent = "Poor";
  }
  else if (product.nutritionGrade == "e"){
    document.getElementById("score").textContent = "Bad";
  }
  if(product.novaGroup == "1"){
    document.getElementById("rating").textContent = "unProsseced";
  }
  else if(product.novaGroup == "2"){
    document.getElementById("rating").textContent = "mediumProseced";
  }
  else if(product.novaGroup == "3"){
    document.getElementById("rating").textContent = "processed";
  }
  else if(product.novaGroup == "4"){
    document.getElementById("rating").textContent = "ultraProseced";
  }
  modal.querySelectorAll(".close-product-modal").forEach((btn) => {
    btn.addEventListener("click", () => {
      modal.classList.add("hidden");
      modal.innerHTML = "";
    });
  });
  document
    .querySelector(".add-product-to-log")
    .addEventListener("click", () => {
      let Product = {
        name: product.name,
        brand: product.brand,
        protein: product.nutrients.protein,
        carbs: product.nutrients.carbs,
        fat: product.nutrients.fat,
        sugar: product.nutrients.sugar,
        fiber: product.nutrients.fiber,
        sodium: product.nutrients.sodium,
        calories: product.nutrients.calories,
        type: "Product",
        time: new Date().toLocaleTimeString([], {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }),
      };
      foodLog.push(Product);
      localStorage.setItem("foodLog", JSON.stringify(foodLog));
      CheckNutritionfacts(foodLog);

      modal.classList.add("hidden");
      modal.innerHTML = "";
      displayfoodlog(foodLog);
    });
}
async function searchbyBarcode(barcode) {
  try {
    let response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${barcode}`,
    );
    let data = await response.json();

    if (data.error === "Product not found") {
      alert("not found");
    } else {
      console.log("Product found:", data.result);
      let Product = [];
      Product.push(data.result);
      displayProducts(Product);
    }
  } catch (err) {
    console.error("Fetch error:", err);
  }
}
async function searchProducts(productName) {
  let response = await fetch(
    `https://nutriplan-api.vercel.app/api/products/search?q=${productName}&page=1&limit=24`,
  );
  let data = await response.json();
  displayProducts(data.results);
}
document.getElementById("lookup-barcode-btn").addEventListener("click", () => {
  let barcode = document.getElementById("barcode-input").value;
  searchbyBarcode(barcode);
});
document.getElementById("search-product-btn").addEventListener("click", () => {
  let productName = document.getElementById("product-search-input").value;
  searchProducts(productName);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    let recipeName = searchInput.value;
    searchRecipes(recipeName);
  }
});
