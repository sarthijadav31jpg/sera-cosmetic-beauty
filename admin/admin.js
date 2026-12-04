const STORAGE_KEY = "seraBeautyProducts";

const productForm = document.getElementById("productForm");
const productList = document.getElementById("productList");

const productId = document.getElementById("productId");
const productName = document.getElementById("productName");
const productPrice = document.getElementById("productPrice");
const productCategory = document.getElementById("productCategory");
const productImage = document.getElementById("productImage");
const imagePreview = document.getElementById("imagePreview");
const productStatus = document.getElementById("productStatus");

const saveButton = document.getElementById("saveButton");
const cancelButton = document.getElementById("cancelButton");

let selectedImage = "";

// LOCAL STORAGE
function getProducts() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

function saveProducts(products) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// IMAGE FILE CHOOSE
productImage.addEventListener("change", function () {
    const file = this.files[0];

    if (!file) {
        selectedImage = "";
        imagePreview.hidden = true;
        return;
    }

    if (!file.type.startsWith("image/")) {
        alert("Please choose an image file.");
        this.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        selectedImage = reader.result;
        imagePreview.src = selectedImage;
        imagePreview.hidden = false;
    };

    reader.readAsDataURL(file);
});

// DISPLAY PRODUCTS
function displayProducts() {
    const products = getProducts();

    productList.innerHTML = "";
    document.getElementById("totalProducts").textContent = products.length;

    if (products.length === 0) {
        productList.innerHTML = "<p>No products added yet.</p>";
        return;
    }

    products.forEach(function (product) {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image || "";
        image.alt = product.name;
        image.style.width = "150px";
        image.style.height = "150px";
        image.style.objectFit = "contain";

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "Price: ₹" + product.price;

        const category = document.createElement("p");
        category.textContent = "Category: " + product.category;

        const status = document.createElement("p");
        status.textContent = "Status: " + (product.status || "Active");

        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.textContent = "Edit";
        editButton.onclick = function () {
            editProduct(product.id);
        };

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = function () {
            deleteProduct(product.id);
        };

        actions.append(editButton, deleteButton);
        card.append(image, name, price, category, status, actions);
        productList.appendChild(card);
    });
}

// ADD OR UPDATE
productForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const products = getProducts();
    const id = productId.value || Date.now().toString();

    const oldProduct = products.find(function (item) {
        return item.id === id;
    });

    const imageToSave = selectedImage || (oldProduct ? oldProduct.image : "");

    if (!imageToSave) {
        alert("Please choose a product image.");
        return;
    }

    const product = {
        id: id,
        name: productName.value.trim(),
        price: Number(productPrice.value),
        category: productCategory.value,
        image: imageToSave,
        status: productStatus.value
    };

    const existingIndex = products.findIndex(function (item) {
        return item.id === id;
    });

    if (existingIndex !== -1) {
        products[existingIndex] = product;
    } else {
        products.push(product);
    }

    saveProducts(products);
    productForm.reset();
    resetForm();
    displayProducts();

    alert("Product saved successfully!");
});

// EDIT
function editProduct(id) {
    const product = getProducts().find(function (item) {
        return item.id === id;
    });

    if (!product) return;

    productId.value = product.id;
    productName.value = product.name;
    productPrice.value = product.price;
    productCategory.value = product.category;
    productStatus.value = product.status || "Active";

    // File input ko programmatically fill nahi kar sakte.
    selectedImage = product.image || "";

    if (selectedImage) {
        imagePreview.src = selectedImage;
        imagePreview.hidden = false;
    } else {
        imagePreview.hidden = true;
    }

    document.getElementById("formTitle").textContent = "Update Product";
    saveButton.textContent = "Update Product";
    cancelButton.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

// DELETE
function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    const products = getProducts().filter(function (item) {
        return item.id !== id;
    });

    saveProducts(products);
    displayProducts();
}

// RESET
function resetForm() {
    productId.value = "";
    selectedImage = "";
    productImage.value = "";
    imagePreview.src = "";
    imagePreview.hidden = true;

    document.getElementById("formTitle").textContent = "Add New Product";
    saveButton.textContent = "Add Product";
    cancelButton.hidden = true;
}

// CANCEL EDIT
cancelButton.addEventListener("click", function () {
    productForm.reset();
    resetForm();
});

// INITIAL LOAD
displayProducts();