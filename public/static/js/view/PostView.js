import AbstractView from "./AbstractView.js";
// Default image
const defaultImage = "/images/default.jpg";
export default class extends AbstractView {

    constructor(params) {
        super(params);
        this.params = params;
        this.setTitle("Green Table | Recipe Details");
    }

    async getHtml() {

        try {

            const response = await fetch("/recipes/" + encodeURIComponent(this.params.id));

            if (response.status === 404) {
                return `
                    <div class="empty-state">
                        <h2>Recipe not found</h2>
                        <a href="/recipes-list" data-link class="primary-btn">
                            Back to Recipes
                        </a>
                    </div>
                `;
            }

            if (!response.ok) {
                throw new Error("Unable to load recipe.");
            }

            const recipe = await response.json();

            const summary = (recipe.summary || "No description available.")
                .replace(/<[^>]*>/g, " ")
                .replace(/\s+/g, " ")
                .trim();

            return `
                <section class="detail-container">

                    <span class="eyebrow">
                        <i class="bi bi-journal-richtext"></i>
                        Recipe Details
                    </span>

                    <img
                        class="detail-image"
                        src="${recipe.image || "defaultImage"}"
                        alt="${recipe.title || "Recipe image"}"
                    >

                    <h1 class="detail-title">
                        ${recipe.title || "Untitled Recipe"}
                    </h1>

                    <p class="detail-summary">
                        ${summary}
                    </p>

                    <div class="detail-source">
                        Recipe information provided by Spoonacular.
                    </div>

                    <a href="/recipes-list" data-link class="back-link">
                        <i class="bi bi-arrow-left"></i>
                        Back to All Recipes
                    </a>

                </section>
            `;

        } catch (error) {

            console.error(error);

            return `
                <div class="error-state">
                    <h2>Unable to load recipe</h2>
                    <p>Please try again later.</p>
                    <a href="/recipes-list" data-link class="primary-btn">
                        Back to Recipes
                    </a>
                </div>
            `;
        }
    }
}