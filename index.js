
const express = require("express");
const app = express();
const fs = require("fs");
const path = require("path");

const { PORT, API_KEY } = require("./config.js");

const DATA_DIR = path.resolve(
  __dirname,
  "frontend",
  "static",
  "data"
);

const RECIPES_FILE = path.join(DATA_DIR, "recipes.json");

app.use(
  "/static",
  express.static(path.resolve(__dirname, "frontend", "static"))
);

// Fetch recipes from Spoonacular API
async function fetchRecipes() {
  const url = new URL(
    "https://api.spoonacular.com/recipes/random"
  );

  url.searchParams.set("number", "50");
  url.searchParams.set("apiKey", API_KEY);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return await response.json();
}

// Save recipes into a JSON file
async function saveRecipes(data) {
  await fs.promises.mkdir(DATA_DIR, { recursive: true });

  await fs.promises.writeFile(
    RECIPES_FILE,
    JSON.stringify(data, null, 2),
    "utf8"
  );
}

// Read recipes from JSON file
async function readRecipes() {
  const data = await fs.promises.readFile(
    RECIPES_FILE,
    "utf8"
  );

  return JSON.parse(data);
}

////////////////////////////////////////////////////////////
// Create recipes data manually
////////////////////////////////////////////////////////////

app.get("/create-recipes-data", async (req, res) => {
  try {
    const data = await fetchRecipes();
    await saveRecipes(data);

    res.send("Recipes data created successfully!");
  } catch (error) {
    console.error("Error creating recipes:", error);
    res.status(500).send("Could not create recipes data.");
  }
});

////////////////////////////////////////////////////////////
// Get all recipes
////////////////////////////////////////////////////////////

app.get(["/recipes", "/recpies"], async (req, res) => {
  try {
    const result = await readRecipes();
    res.json(result.recipes || []);
  } catch (error) {
    console.error("Error reading recipes:", error);
    res.status(500).send("Could not read recipes.");
  }
});

////////////////////////////////////////////////////////////
// Get one recipe by ID
////////////////////////////////////////////////////////////

app.get(
  ["/recipes/:id", "/recpies/:id"],
  async (req, res) => {
    try {
      const result = await readRecipes();

      const item = result.recipes.find(
        (recipe) => String(recipe.id) === String(req.params.id)
      );

      if (!item) {
        return res.status(404).send("Recipe not found.");
      }

      res.json(item);
    } catch (error) {
      console.error("Error finding recipe:", error);
      res.status(500).send("Could not find recipe.");
    }
  }
);

////////////////////////////////////////////////////////////
// Initialize application data
////////////////////////////////////////////////////////////

let isInitialized = false;

async function initialize() {
  console.log("Initializing recipes data...");

  const data = await fetchRecipes();
  await saveRecipes(data);

  console.log("Recipes data initialized successfully!");
}

////////////////////////////////////////////////////////////
// Initialize on first request
////////////////////////////////////////////////////////////

app.use(async (req, res, next) => {
  if (!isInitialized && req.path !== "/create-recipes-data") {
    isInitialized = true;

    try {
      await initialize();
    } catch (error) {
      isInitialized = false;
      console.error("Initialization error:", error);
    }
  }

  next();
});

////////////////////////////////////////////////////////////
// React SPA frontend
////////////////////////////////////////////////////////////

app.get("/*", (req, res) => {
  console.log(req.url);

  res.sendFile(
    path.resolve(__dirname, "frontend", "index.html")
  );
});

////////////////////////////////////////////////////////////
// Start server
////////////////////////////////////////////////////////////

const serverPort = PORT || 4001;

app.listen(serverPort, () => {
  console.log(`Server running at http://localhost:${serverPort}`);
});
