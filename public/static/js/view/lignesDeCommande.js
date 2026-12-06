import AbstractView from "./AbstractView.js";

export default class extends AbstractView {

    constructor(params) {
        super(params);
        this.setTitle("Green Table | Project Overview");
    }

    async getHtml() {

        return `
            <section>

                <div class="page-heading">
                    <span class="eyebrow">Behind the project</span>
                    <h1 class="page-title">Project Overview</h1>

                    <p class="page-description">
                        A Single Page Application built with JavaScript,
                        Express and the Spoonacular REST API.
                    </p>
                </div>

                <div class="overview-card">
                    <h2>About This Project</h2>

                    <p>
                        Green Table is a recipe discovery application
                        developed as a Single Page Application.
                        It allows users to explore recipes, discover
                        vegan meals and view individual recipe details.
                    </p>
                </div>

                <div class="overview-card">
                    <h2>Key Features</h2>

                    <ul class="overview-list">
                        <li>Single Page Application architecture</li>
                        <li>Client-side routing with JavaScript</li>
                        <li>Express.js backend</li>
                        <li>REST API integration with Spoonacular</li>
                        <li>Recipe caching on the server</li>
                        <li>Dynamic recipe details</li>
                        <li>Vegan recipe filtering</li>
                        <li>Responsive user interface</li>
                    </ul>
                </div>

                <div class="overview-card">
                    <h2>Technologies</h2>

                    <p>
                        JavaScript ES6+, HTML5, CSS3, Bootstrap Icons,
                        Node.js, Express.js, REST API and Vercel.
                    </p>
                </div>

                <div class="overview-card">
                    <h2>Development Commands</h2>

                    <code class="command">npm install</code>
                    <code class="command">npm start</code>
                    <code class="command">node index.js</code>
                </div>

                <div class="overview-card">
                    <h2>Source Code</h2>

                    <p>
                        Explore the source code on GitHub:
                    </p>

                    <a
                        href="https://github.com/Safoora-Mansouri/Rec"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="recipe-card-link"
                    >
                        GitHub Repository
                        <i class="bi bi-box-arrow-up-right"></i>
                    </a>
                </div>

            </section>
        `;
    }
}