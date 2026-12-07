
import AbstractView from "./AbstractView.js";

const DEFAULT_IMAGE = "/static/images/recipe-placeholder.png";

export default class extends AbstractView {

    constructor(params) {
        super(params);
        this.setTitle("Green Table | All Recipes");
    }

    async getHtml() {

        try {

            const response = await fetch("/recipes");

            if (!response.ok) {
                throw new Error("Unable to load recipes.");
            }

            const recipes = await response.json();

            // Check if a recipe has a valid explanation
            const hasExplanation = (recipe) => {
                const description = recipe.summary || recipe.description || "";

                const cleanDescription = description
                    .replace(/<[^>]*>/g, "")
                    .replace(/&nbsp;/g, " ")
                    .trim();

                return cleanDescription.length > 0;
            };

            // Check if a recipe has a valid image
            const hasImage = (recipe) => {
                const image = recipe.image?.trim();

                return (
                    image &&
                    image !== DEFAULT_IMAGE &&
                    !image.includes("placeholder")
                );
            };

            // Keep only recipes with both explanation and image
            const filteredRecipes = Array.isArray(recipes)
                ? recipes.filter(recipe =>
                    hasExplanation(recipe) && hasImage(recipe)
                )
                : [];

            if (filteredRecipes.length === 0) {
                return `
                    <div class="empty-state">
                        <i class="bi bi-egg-fried"></i>
                        <h2>No recipes found</h2>
                        <p>There are no complete recipes available right now.</p>
                    </div>
                `;
            }

            const cards = filteredRecipes.map(recipe => `
                <article class="recipe-card">

                    <div class="recipe-card-image">
                        <img
                            src="${recipe.image}"
                            alt="${recipe.title || "Recipe image"}"
                            loading="lazy"
                        >
                    </div>

                    <div class="recipe-card-body">

                        <h2>${recipe.title || "Untitled Recipe"}</h2>

                        <a
                            href="/recipe-single/${encodeURIComponent(recipe.id)}"
                            data-link
                            class="recipe-card-link"
                        >
                            View Recipe
                            <i class="bi bi-arrow-right"></i>
                        </a>

                    </div>

                </article>
            `).join("");

            return `
                <section>

                    <div class="page-heading">
                        <span class="eyebrow">Discover something delicious</span>

                        <h1 class="page-title">Explore Our Recipes</h1>

                        <p class="page-description">
                            Discover a collection of delicious recipes
                            selected to inspire your next meal.
                        </p>
                    </div>

                    <div class="recipe-grid">
                        ${cards}
                    </div>

                </section>
            `;

        } catch (error) {

            console.error(error);

            return `
                <div class="error-state">
                    <i class="bi bi-exclamation-circle"></i>
                    <h2>Something went wrong</h2>
                    <p>We couldn't load the recipes. Please try again.</p>
                    <button class="primary-btn" onclick="location.reload()">
                        Try Again
                    </button>
                </div>
            `;
        }
    }
}
