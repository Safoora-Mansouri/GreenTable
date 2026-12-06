import AbstractView from "./AbstractView.js";

export default class extends AbstractView {
    constructor(params) {
        super(params);
        this.setTitle("Green Table | Home");
    }

    async getHtml() {
        return `
            <section class="hero">

                <div class="hero-content">
                    <span class="eyebrow">
                        <i class="bi bi-stars"></i> Welcome to Green Table
                    </span>

                    <h1>
                        Eat well.<br>
                        Live <span>beautifully.</span>
                    </h1>

                    <p>
                        Discover delicious recipes, explore fresh ingredients
                        and find inspiration for healthier everyday meals.
                        Good food makes every day better.
                    </p>

                    <a href="/recipes-list" data-link class="primary-btn">
                        Explore Recipes
                        <i class="bi bi-arrow-right"></i>
                    </a>
                </div>

                <div class="hero-image">
                    <img
                        src="https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1000"
                        alt="A fresh and healthy meal with colorful vegetables"
                    >

                    <div class="hero-note">
                        <i class="bi bi-heart-fill"></i>
                        Fresh food, better living
                    </div>
                </div>

            </section>

            <section class="page-heading">
                <span class="eyebrow">Our philosophy</span>
                <h2 class="page-title">Food is more than nutrition.</h2>

                <p class="page-description">
                    Healthy eating is about enjoying a variety of fresh,
                    nutritious ingredients. Discover new flavors, explore
                    balanced meals and make cooking an enjoyable part of
                    your daily life.
                </p>
            </section>

            <div class="recipe-grid">

                <article class="recipe-card">
                    <div class="recipe-card-body">
                        <span class="eyebrow">01 / Fresh</span>
                        <h2>Fresh Ingredients</h2>
                        <p class="page-description">
                            Explore colorful fruits and vegetables
                            and discover the beauty of fresh food.
                        </p>
                    </div>
                </article>

                <article class="recipe-card">
                    <div class="recipe-card-body">
                        <span class="eyebrow">02 / Healthy</span>
                        <h2>Healthy Choices</h2>
                        <p class="page-description">
                            Find inspiration for balanced meals
                            and everyday healthy eating.
                        </p>
                    </div>
                </article>

                <article class="recipe-card">
                    <div class="recipe-card-body">
                        <span class="eyebrow">03 / Creative</span>
                        <h2>Cooking Inspiration</h2>
                        <p class="page-description">
                            Discover recipes and enjoy trying
                            something new in your kitchen.
                        </p>
                    </div>
                </article>

            </div>
        `;
    }
}