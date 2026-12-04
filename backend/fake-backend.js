
const FakeBackend = {

    storageKey: "seraBeautyProducts",

    // Get all products
    getProducts: function() {

        return JSON.parse(
            localStorage.getItem(this.storageKey)
        ) || [];

    },

    // Add a new product
    addProduct: function(product) {

        const products = this.getProducts();

        product.id = Date.now().toString();

        products.push(product);

        this.saveProducts(products);

        return product;

    },

    // Update an existing product
    updateProduct: function(id, updatedProduct) {

        const products = this.getProducts();

        const index = products.findIndex(
            product => product.id === id
        );

        if (index === -1) {
            return null;
        }

        products[index] = {
            ...products[index],
            ...updatedProduct,
            id: id
        };

        this.saveProducts(products);

        return products[index];

    },

    // Delete a product
    deleteProduct: function(id) {

        const products = this.getProducts();

        const updatedProducts = products.filter(
            product => product.id !== id
        );

        this.saveProducts(updatedProducts);

        return true;

    },

    // Get one product
    getProductById: function(id) {

        const products = this.getProducts();

        return products.find(
            product => product.id === id
        ) || null;

    },

    // Save products
    saveProducts: function(products) {

        localStorage.setItem(
            this.storageKey,
            JSON.stringify(products)
        );

    }

};
