'use strict';

const cart = getCartItems();

document.addEventListener("DOMContentLoaded", () => {
    setupNavbarCart();
    initializeBuyNowButtons();
    initializeMenuSearchAndFavorites();
});

// NavBar Scroll Toggle 
window.addEventListener("scroll", () => {
    var header = document.querySelector(".nav-main");
    header.classList.toggle("active", window.scrollY > 20);
});

// HumBurger Menu 
const mainMenu = document.querySelector(".nav-ul");
const openMenu = document.querySelector(".openMenu");
const closeMenu = document.querySelector(".closeMenu");
const menu_items = document.querySelectorAll(".nav-ul li a");

menu_items.forEach((item) => {
    if (window.innerWidth < 800) {
        item.addEventListener("click", close);
    }
});

openMenu.addEventListener("click", show);
closeMenu.addEventListener("click", close);

function show()
{
    mainMenu.style.display = "flex";
    mainMenu.style.top = "0";
}

function close()
{
    mainMenu.style.top = "-100vh";
}

// Alert message for Menu Items
function show_alert(){
    alert("No Feature Added!!!");
}

function setupNavbarCart() {
    const nav = document.querySelector(".nav-main");
    if (!nav) return;

    injectStylesheet("https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css", "bootstrap-core-css");
    injectStylesheet("https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css", "bootstrap-icons");
    injectScript("https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js", "bootstrap-bundle-js");

    if (!document.querySelector(".order-history-link")) {
        const historyLink = document.createElement("a");
        historyLink.className = "order-history-link";
        historyLink.href = "order-history.html";
        historyLink.innerHTML = `<i class="bi bi-receipt-cutoff"></i>`;
        historyLink.setAttribute("aria-label", "Order history");
        historyLink.setAttribute("title", "Order History");
        nav.appendChild(historyLink);
    }

    if (!document.querySelector(".cart-trigger")) {
        const cartBtn = document.createElement("button");
        cartBtn.type = "button";
        cartBtn.className = "cart-trigger";
        cartBtn.setAttribute("data-bs-toggle", "offcanvas");
        cartBtn.setAttribute("data-bs-target", "#cartOffcanvas");
        cartBtn.setAttribute("aria-controls", "cartOffcanvas");
        cartBtn.setAttribute("aria-label", "Open cart");
        cartBtn.innerHTML = `
            <i class="bi bi-bag-fill"></i>
            <span class="cart-badge cart-count-badge">0</span>
        `;
        nav.appendChild(cartBtn);
    }

    if (!document.getElementById("cartOffcanvas")) {
        const offcanvas = document.createElement("div");
        offcanvas.className = "offcanvas offcanvas-end cart-offcanvas";
        offcanvas.tabIndex = -1;
        offcanvas.id = "cartOffcanvas";
        offcanvas.setAttribute("aria-labelledby", "cartOffcanvasLabel");
        offcanvas.innerHTML = `
            <div class="offcanvas-header">
                <h5 class="offcanvas-title" id="cartOffcanvasLabel">Your Cart</h5>
                <button type="button" class="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
            </div>
            <div class="offcanvas-body">
                <div id="cartMiniList" class="mb-3"></div>
                <div class="d-flex justify-content-between border-top pt-3">
                    <strong>Subtotal</strong>
                    <strong id="cartSubtotal">Rs. 0.00</strong>
                </div>
                <a href="review-order.html" class="cart-confirm-btn">Confirm Order</a>
            </div>
        `;
        document.body.appendChild(offcanvas);
    }

    const cartMiniList = document.getElementById("cartMiniList");
    if (cartMiniList) {
        cartMiniList.addEventListener("click", handleCartActions);
    }

    renderCartBadgeAndDrawer();
    window.addEventListener("storage", renderCartBadgeAndDrawer);
    window.addEventListener("cart:updated", renderCartBadgeAndDrawer);
}

function injectStylesheet(href, id) {
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

function injectScript(src, id) {
    if (document.getElementById(id)) return;
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.defer = true;
    document.body.appendChild(script);
}

function renderCartBadgeAndDrawer() {
    const cartItems = getCartItems();
    const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
    const badges = document.querySelectorAll(".cart-count-badge");
    badges.forEach((badge) => {
        badge.textContent = String(totalCount);
    });

    const list = document.getElementById("cartMiniList");
    const subtotalEl = document.getElementById("cartSubtotal");
    if (!list) return;

    if (!cartItems.length) {
        list.innerHTML = `<p class="text-secondary mb-0">Your cart is empty.</p>`;
        if (subtotalEl) subtotalEl.textContent = "Rs. 0.00";
        return;
    }

    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.qty), 0);
    if (subtotalEl) subtotalEl.textContent = `Rs. ${subtotal.toFixed(2)}`;

    list.innerHTML = cartItems.map((item) => `
        <div class="cart-mini-item">
            <div class="cart-mini-left">
                <img src="${item.image || './assets/images/food-menu-3.png'}" alt="${item.name}" class="cart-mini-image">
                <div>
                    <p class="cart-mini-title">${item.name}</p>
                    <div class="cart-mini-controls">
                        <button type="button" class="cart-mini-btn" data-action="decrease" data-name="${escapeHtml(item.name)}">-</button>
                        <span class="cart-mini-meta">Qty: ${item.qty}</span>
                        <button type="button" class="cart-mini-btn" data-action="increase" data-name="${escapeHtml(item.name)}">+</button>
                        <button type="button" class="cart-remove-btn" data-action="remove" data-name="${escapeHtml(item.name)}" title="Remove item">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
            <strong>Rs. ${(item.price * item.qty).toFixed(2)}</strong>
        </div>
    `).join("");
}

function getCartItems() {
    try {
        const raw = localStorage.getItem("kosCartItems");
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((item) => item && item.qty > 0);
    } catch (error) {
        return [];
    }
}

function initializeBuyNowButtons() {
    const buyNowButtons = document.querySelectorAll("#menu .Items .btn");
    if (!buyNowButtons.length) return;

    buyNowButtons.forEach((button) => {
        button.removeAttribute("onclick");
        button.addEventListener("click", (event) => {
            event.preventDefault();
            const card = button.closest(".Items");
            if (!card) return;

            const dishNameEl = card.querySelector(".Dish");
            const priceEl = card.querySelector(".price-tag");
            const imageEl = card.querySelector("img");
            if (!dishNameEl || !priceEl) return;

            const itemName = dishNameEl.textContent.trim();
            const itemPrice = extractPrice(priceEl.textContent);
            const itemImage = imageEl ? imageEl.getAttribute("src") : "";
            if (!itemName || itemPrice <= 0) return;

            addItemToCartWithImage(itemName, itemPrice, itemImage);
        });
    });
}

function extractPrice(priceText) {
    const matched = priceText.match(/(\d+(\.\d+)?)/);
    return matched ? Number(matched[1]) : 0;
}

function addItemToCart(name, price) {
    const existing = cart.find((item) => item.name === name);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ name, price, qty: 1 });
    }

    persistCart();
}

function addItemToCartWithImage(name, price, image) {
    const existing = cart.find((item) => item.name === name);
    if (existing) {
        existing.qty += 1;
        if (!existing.image && image) existing.image = image;
    } else {
        cart.push({ name, price, qty: 1, image: image || "" });
    }
    persistCart();
}

function persistCart() {
    localStorage.setItem("kosCartItems", JSON.stringify(cart));
    window.dispatchEvent(new Event("cart:updated"));
}

function handleCartActions(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const action = button.dataset.action;
    const itemName = button.dataset.name;
    const targetItem = cart.find((item) => item.name === itemName);
    if (!targetItem) return;

    if (action === "increase") {
        targetItem.qty += 1;
    } else if (action === "decrease") {
        targetItem.qty = Math.max(0, targetItem.qty - 1);
    } else if (action === "remove") {
        targetItem.qty = 0;
    }

    const filtered = cart.filter((item) => item.qty > 0);
    cart.length = 0;
    cart.push(...filtered);
    persistCart();
}

function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function initializeMenuSearchAndFavorites() {
    const menuCards = [...document.querySelectorAll("#menu .allitems .Items")];
    if (!menuCards.length) return;

    const searchInput = document.getElementById("menuSearchInput");
    const favoritesOnlyToggle = document.getElementById("favoritesOnlyToggle");
    const noResults = document.getElementById("menuNoResults");
    const favorites = getFavoriteItems();

    menuCards.forEach((card) => {
        const dishNameEl = card.querySelector(".Dish");
        if (!dishNameEl) return;
        const itemName = dishNameEl.textContent.trim();

        if (!card.querySelector(".fav-btn")) {
            const favBtn = document.createElement("button");
            favBtn.type = "button";
            favBtn.className = "fav-btn";
            favBtn.setAttribute("aria-label", "Toggle favorite");
            favBtn.innerHTML = `<i class="bi bi-heart"></i>`;
            card.appendChild(favBtn);
        }

        const favBtn = card.querySelector(".fav-btn");
        const favIcon = favBtn.querySelector("i");
        const isFav = favorites.has(itemName);
        favBtn.classList.toggle("active", isFav);
        favIcon.className = isFav ? "bi bi-heart-fill" : "bi bi-heart";

        favBtn.addEventListener("click", () => {
            const wasFavorite = favorites.has(itemName);
            if (wasFavorite) {
                favorites.delete(itemName);
            } else {
                favorites.add(itemName);
            }
            const nowFavorite = !wasFavorite;
            favBtn.classList.toggle("active", nowFavorite);
            favIcon.className = nowFavorite ? "bi bi-heart-fill" : "bi bi-heart";
            localStorage.setItem("kosFavoriteItems", JSON.stringify([...favorites]));
            applyMenuFilters();
        });
    });

    function applyMenuFilters() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        const favoritesOnly = favoritesOnlyToggle ? favoritesOnlyToggle.checked : false;
        let visibleCount = 0;

        menuCards.forEach((card) => {
            const dishName = card.querySelector(".Dish")?.textContent.toLowerCase() || "";
            const itemName = card.querySelector(".Dish")?.textContent.trim() || "";
            const matchesSearch = dishName.includes(query);
            const matchesFavoriteFilter = !favoritesOnly || favorites.has(itemName);
            const showCard = matchesSearch && matchesFavoriteFilter;
            card.style.display = showCard ? "" : "none";
            if (showCard) visibleCount += 1;
        });

        if (noResults) {
            noResults.style.display = visibleCount ? "none" : "block";
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", applyMenuFilters);
    }
    if (favoritesOnlyToggle) {
        favoritesOnlyToggle.addEventListener("change", applyMenuFilters);
    }

    applyMenuFilters();
}

function getFavoriteItems() {
    try {
        const raw = localStorage.getItem("kosFavoriteItems");
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return new Set();
        return new Set(parsed);
    } catch (error) {
        return new Set();
    }
}
