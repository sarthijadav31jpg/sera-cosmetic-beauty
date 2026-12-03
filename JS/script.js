
/* ==========================================
   SERA BEAUTY - HEADER, NAVBAR AND FOOTER
   ========================================== */

// LOAD WEBSITE COMPONENTS

const websiteRoot = new URL("../", document.currentScript.src);

const componentFallbacks = {
    header: `
        <header class="header">
            <h1>SERA BEAUTY</h1>
            <p>Your Beauty, Our Passion</p>
            <p>~By Sarthi Jadhav</p>
        </header>
    `,
    navbar: `
        <nav class="navbar">
            <a href="${new URL("index.html", websiteRoot).href}">Home</a>
            <a href="${new URL("Pages/products.html", websiteRoot).href}">Beauty Products</a>
            <a href="${new URL("makeup.html", websiteRoot).href}">Makeup</a>
            <a href="${new URL("skincare.html", websiteRoot).href}">Skincare</a>
            <a href="${new URL("contact.html", websiteRoot).href}">Contact</a>
        </nav>
    `,
    footer: `
        <footer class="footer">
            <h2>SERA BEAUTY</h2>
            <p>Make every day a beautiful day.</p>
            <p>&copy;2026 SERA BEAUTY. All Rights Reserved.</p>
        </footer>
    `
};

function loadComponent(file, elementId) {
    const element = document.getElementById(elementId);

    if (!element) {
        console.error("Element not found: " + elementId);
        return;
    }

    element.innerHTML = componentFallbacks[elementId];

    fetch(new URL(file, websiteRoot))
        .then(response => {

            if (!response.ok) {
                throw new Error("File not found: " + file);
            }

            return response.text();
        })
        .then(data => {

            element.innerHTML = data;

            if (elementId === "navbar") {
                element.querySelectorAll('a[href^="/"]').forEach(link => {
                    link.href = new URL(link.getAttribute("href").slice(1), websiteRoot);
                });
            }

        })
        .catch(error => {
            console.warn("Using built-in fallback for component:", file, error);
        });
}


// LOAD HEADER, NAVBAR AND FOOTER

function loadWebsiteComponents() {

    loadComponent("components/header.html", "header");

    loadComponent("components/navbar.html", "navbar");

    loadComponent("components/footer.html", "footer");

}


// Wait until HTML is ready

if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", loadWebsiteComponents);

} else {

    loadWebsiteComponents();

}


/* ==========================================
   LIPSTICK SHADE SELECTION
   ========================================== */

let selectedShade = "";

function selectShade(shade) {

    selectedShade = shade;

    document.getElementById("shade").innerHTML =
        "Selected Shade: " + shade;

}

function addToCart() {

    if (selectedShade === "") {

        alert("Please select a shade first!");

    } else {

        alert("Lipstick added to cart! Shade: " + selectedShade);

    }

}


/* ==========================================
   SERA BEAUTY LIPSTICK COLLECTION
   ========================================== */

const lipstickProducts = {

    Nude: [
        { name: "Nude Rose", image: "nude1.jpg", price: 499 },
        { name: "Warm Beige", image: "nude2.jpg", price: 499 },
        { name: "Mocha Nude", image: "nude3.jpg", price: 549 },
        { name: "Soft Nude", image: "nude4.jpg", price: 549 }
    ],

    Pink: [
        { name: "Baby Pink", image: "pink1.jpg", price: 499 },
        { name: "Rose Pink", image: "pink2.jpg", price: 499 },
        { name: "Dusty Pink", image: "pink3.jpg", price: 549 },
        { name: "Soft Pink", image: "pink4.jpg", price: 549 }
    ],

    Red: [
        { name: "Classic Red", image: "red1.jpg", price: 499 },
        { name: "Cherry Red", image: "red2.jpg", price: 499 },
        { name: "Ruby Red", image: "red3.jpg", price: 549 },
        { name: "Wine Red", image: "red4.jpg", price: 549 }
    ],

    Brown: [
        { name: "Chocolate Brown", image: "brown1.jpg", price: 499 },
        { name: "Coffee Brown", image: "brown2.jpg", price: 499 },
        { name: "Cocoa Brown", image: "brown3.jpg", price: 549 },
        { name: "Mocha Brown", image: "brown4.jpg", price: 549 }
    ]

};


let currentColour = "Nude";

let currentIndex = 0;

let totalCart = 0;


/* ==========================================
   SHOW COLLECTION
   ========================================== */

function showCollection(colour) {

    currentColour = colour;

    currentIndex = 0;

    document.getElementById("collection-title").innerText =
        colour + " Collection";

    showProduct();

}


/* ==========================================
   SHOW PRODUCT
   ========================================== */

function showProduct() {

    let product = lipstickProducts[currentColour][currentIndex];

    document.getElementById("product-details").innerHTML = `

        <img src="../image/${product.image}"
             alt="${product.name}">

        <h3>${product.name}</h3>

        <p>Price: ₹${product.price}</p>

        <p>Shade ${currentIndex + 1} of 4</p>

        <button onclick="addLipstickToCart()">
            Add to Cart
        </button>

    `;

}


/* ==========================================
   NEXT SHADE
   ========================================== */

function nextShade() {

    currentIndex++;

    if (currentIndex >= 4) {

        currentIndex = 0;

    }

    showProduct();

}


/* ==========================================
   PREVIOUS SHADE
   ========================================== */

function previousShade() {

    currentIndex--;

    if (currentIndex < 0) {

        currentIndex = 3;

    }

    showProduct();

}


/* ==========================================
   ADD TO CART
   ========================================== */

function addLipstickToCart() {

    totalCart++;

    document.getElementById("cart-count").innerText =
        totalCart;

    alert("Lipstick added to cart!");

}
