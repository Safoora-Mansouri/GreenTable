
import AbstractView from "./AbstractView.js";

const DEFAULT_IMAGE = "/images/default.jpg";

export default class extends AbstractView {

    constructor(params) {
        super(params);
        this.params = params;
        this.setTitle("Green Table | Recipe Details");
    }

    escapeHtml(value = "") {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    cleanText(value = "") {
        return String(value)
            .replace(/<[^>]*>/g, " ")
            .replace(/&nbsp;/g, " ")
            .replace(/&amp;/g, "&")
            .replace(/&quot;/g, '"')
            .replace(/&#039;/g, "'")
            .replace(/\s+/g, " ")
            .trim();
    }

    getShortDescription(value = "") {
        const text = this.cleanText(value);

        if (!text) return "Discover this delicious recipe.";

        const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];

        return sentences.slice(0, 3).join(" ").trim();
    }

    // Extract nutrition information from the recipe summary
    getNutrition(summary = "") {
        const text = this.cleanText(summary);

        const extract = (pattern) => {
            const match = text.match(pattern);
            return match ? Number(match[1]) : null;
        };

        return {
            calories: extract(/(\d+(?:\.\d+)?)\s*calories?/i),

            protein: extract(
                /(\d+(?:\.\d+)?)\s*g\s*of\s*protein/i
            ),

            fat: extract(
                /(\d+(?:\.\d+)?)\s*g\s*of\s*fat/i
            ),

            carbs: extract(
                /(\d+(?:\.\d+)?)\s*g\s*of\s*(?:total\s*)?(?:carbohydrates|carbs)/i
            )
        };
    }

    getIngredients(recipe) {
        return (recipe.extendedIngredients || [])
            .map(item => ({
                name: this.cleanText(
                    item.nameClean || item.name || item.original || ""
                ),
                amount: this.cleanText(
                    item.amount
                        ? `${item.amount} ${item.unit || ""}`
                        : ""
                )
            }))
            .filter(item => item.name);
    }

    getInstructions(recipe) {
        const analyzed = recipe.analyzedInstructions || [];

        const junkPattern =
            /this is seriously|if you are looking for more|check out the|facebook group|pin this for later|join over|subscribers|sign up to receive|free .*ebook|don't wait|success!|error submitting|first name|email address|powered by|convertkit|when on social media|when blog|subscribe/i;

        const cleanStep = (value = "") => {
            let text = this.cleanText(value);

            const junkPosition = text.search(junkPattern);

            if (junkPosition !== -1) {
                text = text.substring(0, junkPosition).trim();
            }

            return text;
        };

        const steps = [];

        for (const section of analyzed) {
            for (const step of (section.steps || [])) {
                const originalText = this.cleanText(step.step);

                if (junkPattern.test(originalText)) {
                    const validPart = cleanStep(originalText);

                    if (validPart.length > 10) {
                        steps.push(validPart);
                    }

                    return steps;
                }

                const text = cleanStep(originalText);

                if (text.length > 10) {
                    steps.push(text);
                }
            }
        }

        if (steps.length) {
            return steps;
        }

        const rawInstructions = this.cleanText(
            recipe.instructions || ""
        );

        const fallback = cleanStep(rawInstructions);

        return fallback.length > 10 ? [fallback] : [];
    }

    async getHtml() {
        try {
            const response = await fetch(
                "/recipes/" + encodeURIComponent(this.params.id)
            );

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

            const title = this.escapeHtml(
                recipe.title || "Untitled Recipe"
            );

            const image = recipe.image || DEFAULT_IMAGE;

            const rawSummary = recipe.summary || recipe.description || "";

            const summary = this.escapeHtml(
                this.getShortDescription(rawSummary)
            );

            const nutrition = this.getNutrition(rawSummary);

            const ingredients = this.getIngredients(recipe);
            const instructions = this.getInstructions(recipe);

            const time = Number(recipe.readyInMinutes);
            const servings = recipe.servings;

            const formatNutrition = (value, unit = "") => {
                return value !== null
                    ? `${this.escapeHtml(value)}${unit}`
                    : "N/A";
            };

            return `
                <section class="detail-container">

                    <div class="detail-header">
                    

                        <h1 class="detail-title">${title}</h1>

                        <p class="detail-summary">${summary}</p>
                    </div>

                    <div class="detail-image-wrapper">
                        <img
                            class="detail-image"
                            src="${this.escapeHtml(image)}"
                            alt="${title}"
                            onerror="this.onerror=null;this.src='${DEFAULT_IMAGE}'"
                        >
                    </div>

             <!-- Recipe information: 3 cards in one container -->
<div class="detail-info-grid">

    <!-- Card 1: Preparation time -->
    <div class="detail-info-item">
        <i class="bi bi-clock"></i>
        <div>
            <span>Ready in</span>
            <strong>${time > 0 ? `${time} min` : "N/A"}</strong>
        </div>
    </div>

    <!-- Card 2: Servings -->
    <div class="detail-info-item">
        <i class="bi bi-people"></i>
        <div>
            <span>Servings</span>
            <strong>${servings || "N/A"}</strong>
        </div>
    </div>

    <!-- Card 3: Nutrition -->
    <div class="detail-info-item nutrition-card">

        <i class="bi bi-heart-pulse"></i>

        <div class="nutrition-content">

            <span class="nutrition-title">Nutrition per serving</span>

            <div class="nutrition-values">

                ${nutrition.calories !== null ? `
                    <span class="nutrition-value calories">
                        <strong>${formatNutrition(nutrition.calories, " kcal")}</strong>
                        <small>Calories</small>
                    </span>
                ` : ""}

                ${nutrition.protein !== null ? `
                    <span class="nutrition-value">
                        <strong>${formatNutrition(nutrition.protein, " g")}</strong>
                        <small>Protein</small>
                    </span>
                ` : ""}

                ${nutrition.carbs !== null ? `
                    <span class="nutrition-value">
                        <strong>${formatNutrition(nutrition.carbs, " g")}</strong>
                        <small>Carbs</small>
                    </span>
                ` : ""}

                ${nutrition.fat !== null ? `
                    <span class="nutrition-value">
                        <strong>${formatNutrition(nutrition.fat, " g")}</strong>
                        <small>Fat</small>
                    </span>
                ` : ""}

            </div>
        </div>
    </div>

</div>
                    

                    <div class="detail-content-grid">

                        <div class="detail-section">
                            <div class="detail-section-heading">
                                <i class="bi bi-basket2"></i>
                                <h2>Ingredients</h2>
                                <span class="detail-count">
                                    ${ingredients.length} items
                                </span>
                            </div>

                            ${ingredients.length ? `
                                <ul class="detail-ingredients">
                                    ${ingredients.map(item => `
                                        <li>
                                            <span class="ingredient-name">
                                                ${this.escapeHtml(item.name)}
                                            </span>
                                            <span class="ingredient-amount">
                                                ${this.escapeHtml(item.amount)}
                                            </span>
                                        </li>
                                    `).join("")}
                                </ul>
                            ` : `
                                <p class="detail-empty">
                                    Ingredients are not available.
                                </p>
                            `}
                        </div>

                        <div class="detail-section">
                            <div class="detail-section-heading">
                                <i class="bi bi-list-ol"></i>
                                <h2>Preparation</h2>
                            </div>

                            ${instructions.length ? `
                                <ol class="detail-instructions">
                                    ${instructions.map(step => `
                                        <li>${this.escapeHtml(step)}</li>
                                    `).join("")}
                                </ol>
                            ` : `
                                <p class="detail-empty">
                                    Instructions are not available.
                                </p>
                            `}
                        </div>

                    </div>

                    ${(recipe.diets || []).length || (recipe.dishTypes || []).length ? `
                        <div class="detail-diet-section">
                            <h2>
                                <i class="bi bi-heart"></i>
                                Recipe Information
                            </h2>

                            <div class="detail-tags">
                                ${(recipe.diets || []).map(diet => `
                                    <span class="detail-tag">
                                        ${this.escapeHtml(diet)}
                                    </span>
                                `).join("")}

                                ${(recipe.dishTypes || []).map(type => `
                                    <span class="detail-tag">
                                        ${this.escapeHtml(type)}
                                    </span>
                                `).join("")}
                            </div>
                        </div>
                    ` : ""}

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
