
const express = require("express");
const path = require("path");
const { API_KEY } = require("./config.js");

const app = express();

const PUBLIC_DIR = path.join(__dirname, "public");

// Serve frontend
app.use(express.static(PUBLIC_DIR));

// Temporary cache
let recipesCache = null;
let cacheTime = 0;

async function fetchRecipes() {
  const url = new URL(
    "https://api.spoonacular.com/recipes/random"
  );

  url.searchParams.set("number", "50");
  url.searchParams.set("apiKey", API_KEY);

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Spoonacular API Error: ${response.status}`);
  }

  return await response.json();
}

async function getRecipes(forceRefresh = false) {
  const now = Date.now();

  // Cache for 10 minutes
  if (
    !forceRefresh &&
    recipesCache &&
    now - cacheTime < 10 * 60 * 1000
  ) {
    return recipesCache;
  }

  recipesCache = await fetchRecipes();
  cacheTime = now;

  return recipesCache;
}

// Refresh recipes
app.get("/create-recipes-data", async (req, res) => {
  try {
    const data = await getRecipes(true);
    res.json({ message: "Recipes refreshed!", count: data.recipes.length });
  } catch (error) {
    console.error(error);
    res.status(500).send("Could not fetch recipes.");
  }
});

// Get all recipes
app.get(["/recipes", "/recpies"], async (req, res) => {
  try {
    const data = await getRecipes();
    res.json(data.recipes || []);
  } catch (error) {
    console.error(error);
    res.status(500).send("Could not get recipes.");
  }
});

// Get one recipe
app.get(
  ["/recipes/:id", "/recpies/:id"],
  async (req, res) => {
    try {
      const data = await getRecipes();

      const recipe = data.recipes.find(
        item => String(item.id) === String(req.params.id)
      );

      if (!recipe) {
        return res.status(404).send("Recipe not found.");
      }

      res.json(recipe);
    } catch (error) {
      console.error(error);
      res.status(500).send("Could not find recipe.");
    }
  }
);

// // Frontend fallback
// app.get("/*", (req, res) => {
//   res.sendFile(path.join(PUBLIC_DIR, "index.html"));
// });

// // Export Express app for Vercel
// module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 4001;

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

module.exports = app;