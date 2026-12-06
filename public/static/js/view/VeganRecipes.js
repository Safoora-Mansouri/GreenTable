import AbstractView from "./AbstractView.js";
// Default image
const defaultImage = "/images/default.jpg";
export default class extends AbstractView {

    constructor(params) {
        super(params);
        this.setTitle("Green Table | Vegan Recipes");
    }

    async getHtml() {

        try {

            const response = await fetch("/recipes");

            if (!response.ok) {
                throw new Error("Unable to load recipes.");
            }

            const recipes = await response.json();

            const veganRecipes = recipes.filter(
                recipe => recipe.vegan === true
            );

            if (veganRecipes.length === 0) {
                return `
                    <div class="empty-state">
                        <i class="bi bi-leaf"></i>
                        <h2>No vegan recipes found</h2>
                        <p>Try again when new recipes become available.</p>
                    </div>
                `;
            }

            const cards = veganRecipes.map(recipe => `
                <article class="recipe-card">

                    <div class="recipe-card-image">
                        <img
                            src="${recipe.image || "defaultImage"}"
                            alt="${recipe.title || "Vegan recipe"}"
                            loading="lazy"
                        >
                    </div>

                    <div class="recipe-card-body">

                        <span class="eyebrow">
                            <i class="bi bi-leaf-fill"></i> Plant based
                        </span>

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
                        <span class="eyebrow">Fresh & plant based</span>

                        <h1 class="page-title">Vegan Recipes</h1>

                        <p class="page-description">
                            Explore plant-based dishes and discover
                            delicious ideas for your next meal.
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
                    <h2>Unable to load vegan recipes</h2>
                    <p>Please try again later.</p>
                </div>
            `;
        }
    }
}