// Import views
import aboutFood from "./view/aboutFood.js";
import Posts from "./view/Posts.js";
import PostView from "./view/PostView.js";
import VeganRecipes from "./view/VeganRecipes.js";
import lignesDeCommande from "./view/lignesDeCommande.js";

// Routes
const routes = [
    { path: "/", view: aboutFood },
    { path: "/recipes-list", view: Posts },
    { path: "/recipe-single/:id", view: PostView },
    { path: "/recipe-vegan", view: VeganRecipes },
    { path: "/lignes-de-commande", view: lignesDeCommande }
];

// Convert route path to Regex
const pathToRegex = (path) =>
    new RegExp(
        "^" + path.replace(/\//g, "\\/").replace(/:\w+/g, "([^/]+)") + "$"
    );

// Get route parameters
const getParams = (match, route) => {

    const values = match.slice(1);

    const keys = Array.from(
        route.path.matchAll(/:(\w+)/g)
    ).map(result => result[1]);

    return Object.fromEntries(
        keys.map((key, index) => [
            key,
            decodeURIComponent(values[index])
        ])
    );
};

// Update active navigation link
const updateNavigation = () => {

    const currentPath = location.pathname;

    document.querySelectorAll(".main-nav .nav-link").forEach(link => {

        const linkPath = new URL(link.href).pathname;

        const isActive =
            currentPath === linkPath ||
            (
                currentPath.startsWith("/recipe-single/") &&
                linkPath === "/recipes-list"
            );

        if (isActive) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });
};

// Close mobile menu
const closeMenu = () => {

    const menu = document.querySelector("#main-nav");
    const toggle = document.querySelector("#menu-toggle");

    menu?.classList.remove("open");
    toggle?.setAttribute("aria-expanded", "false");

    if (toggle) {
        toggle.innerHTML = '<i class="bi bi-list"></i>';
        toggle.setAttribute("aria-label", "Open navigation menu");
    }
};

// Main Router
const router = async () => {

    const app = document.querySelector("#app");

    const potentialMatch = routes
        .map(route => ({
            route,
            result: location.pathname.match(pathToRegex(route.path))
        }))
        .find(match => match.result !== null);

    if (!potentialMatch) {

        document.title = "Green Table | Page Not Found";

        app.innerHTML = `
            <div class="empty-state">
                <i class="bi bi-search"></i>
                <h2>Page not found</h2>
                <p>The page you're looking for doesn't exist.</p>
                <a href="/" data-link class="primary-btn">
                    Back Home
                </a>
            </div>
        `;

        updateNavigation();
        closeMenu();
        return;
    }

    const { route, result } = potentialMatch;

    const params = getParams(result, route);

    const view = new route.view(params);

    app.innerHTML = `
        <div class="loading-state">
            <i class="bi bi-arrow-repeat"></i>
            <p>Loading...</p>
        </div>
    `;

    try {

        app.innerHTML = await view.getHtml();

    } catch (error) {

        console.error(error);

        app.innerHTML = `
            <div class="error-state">
                <h2>Something went wrong</h2>
                <p>Please try again later.</p>
            </div>
        `;
    }

    updateNavigation();
    closeMenu();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
};

// Navigation
const navigateTo = (url) => {

    history.pushState(null, "", url);

    router();
};

// Handle browser back and forward
window.addEventListener("popstate", router);

// Handle clicks
document.addEventListener("click", (event) => {

    // Mobile menu
    const toggle = event.target.closest("#menu-toggle");

    if (toggle) {

        const menu = document.querySelector("#main-nav");

        const isOpen = menu.classList.toggle("open");

        toggle.setAttribute("aria-expanded", String(isOpen));

        toggle.innerHTML = isOpen
            ? '<i class="bi bi-x-lg"></i>'
            : '<i class="bi bi-list"></i>';

        toggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        return;
    }

    // SPA links
    const link = event.target.closest("a[data-link]");

    if (!link) return;

    if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
    ) return;

    if (link.target === "_blank") return;

    const url = new URL(link.href);

    if (url.origin !== location.origin) return;

    event.preventDefault();

    navigateTo(url.pathname + url.search + url.hash);
});

// Start application
document.addEventListener("DOMContentLoaded", router);