/**
 * Product Database Collection (Prices in INR ₹)
 */
const PRODUCT_DATA = [
    { id: "p1", name: "Noise-Canceling Headphones", category: "electronics", price: 14999.00, rating: 4.8, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500" },
    { id: "p2", name: "Mechanical Gaming Keyboard", category: "electronics", price: 6499.00, rating: 4.6, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500" },
    { id: "p3", name: "Minimalist Leather Watch", category: "accessories", price: 8999.00, rating: 4.7, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500" },
    { id: "p4", name: "Insulated Stainless Bottle", category: "home", price: 1499.00, rating: 4.4, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500" },
    { id: "p5", name: "Organic Cotton Pullover Hoodie", category: "fashion", price: 2999.00, rating: 4.5, image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500" },
    { id: "p6", name: "Ergonomic Desk Lamp", category: "home", price: 2499.00, rating: 4.2, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500" },
    { id: "p7", name: "Wireless Bluetooth Earbuds", category: "electronics", price: 4999.00, rating: 4.3, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500" },
    { id: "p8", name: "Classic Denim Jacket", category: "fashion", price: 3999.00, rating: 4.6, image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500" }
];

/**
 * Exchange Rates & Dynamic Currency Formatter Utility
 */
const exchangeRates = {
    INR: { rate: 1, symbol: '₹' },
    USD: { rate: 0.012, symbol: '$' },
    EUR: { rate: 0.011, symbol: '€' },
    GBP: { rate: 0.0095, symbol: '£' }
};

function formatCurrency(priceInINR) {
    const currentCurrency = localStorage.getItem('selectedCurrency') || 'INR';
    const { rate, symbol } = exchangeRates[currentCurrency] || exchangeRates.INR;
    
    const convertedPrice = (priceInINR * rate).toFixed(2);
    return `${symbol}${convertedPrice}`;
}

/**
 * Application State Manager
 */
class StoreState {
    constructor() {
        this.products = PRODUCT_DATA;
        this.cart = JSON.parse(localStorage.getItem('apex_cart')) || [];
        this.filters = {
            category: 'all',
            searchQuery: '',
            maxPrice: 50000,
            minRating: 0,
            sortBy: 'featured'
        };
    }

    addToCart(productId) {
        const item = this.cart.find(i => i.id === productId);
        if (item) {
            item.quantity += 1;
        } else {
            const product = this.products.find(p => p.id === productId);
            if (product) this.cart.push({ ...product, quantity: 1 });
        }
        this.saveCart();
    }

    removeFromCart(productId) {
        this.cart = this.cart.filter(item => item.id !== productId);
        this.saveCart();
    }

    saveCart() {
        localStorage.setItem('apex_cart', JSON.stringify(this.cart));
        window.dispatchEvent(new CustomEvent('cartUpdated'));
    }

    getFilteredProducts() {
        return this.products.filter(p => {
            const matchesCat = this.filters.category === 'all' || p.category === this.filters.category;
            const matchesSearch = p.name.toLowerCase().includes(this.filters.searchQuery.toLowerCase());
            const matchesPrice = p.price <= this.filters.maxPrice;
            const matchesRating = p.rating >= this.filters.minRating;
            return matchesCat && matchesSearch && matchesPrice && matchesRating;
        }).sort((a, b) => {
            if (this.filters.sortBy === 'price-low') return a.price - b.price;
            if (this.filters.sortBy === 'price-high') return b.price - a.price;
            if (this.filters.sortBy === 'rating') return b.rating - a.rating;
            return 0;
        });
    }

    getCartSummary() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const count = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        return { subtotal, count };
    }
}

const store = new StoreState();

/**
 * UI Render Functions
 */
function renderProducts() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const products = store.getFilteredProducts();
    if (products.length === 0) {
        grid.innerHTML = '<p class="no-results">No products match your criteria.</p>';
        return;
    }

    grid.innerHTML = products.map(p => `
    <div class="product-card" data-id="${p.id}">
        <img src="${p.image}" alt="${p.name}">
        <h3>${p.name}</h3>
        <div class="price">${formatCurrency(p.price)}</div>
        <button onclick="store.addToCart('${p.id}')" class="add-btn">Add to Cart</button>
        <button class="add-to-wishlist-btn" data-id="${p.id}">❤️ Wishlist</button>
    </div>
`).join('');
}

function updateCartUI() {
    const { subtotal, count } = store.getCartSummary();
    const cartCountEl = document.getElementById('cart-count');
    const drawerSubtotalEl = document.getElementById('drawer-subtotal');
    
    if (cartCountEl) cartCountEl.textContent = count;
    if (drawerSubtotalEl) drawerSubtotalEl.textContent = formatCurrency(subtotal);
    
    const drawerBody = document.getElementById('cart-drawer-body');
    if (!drawerBody) return;

    if (store.cart.length === 0) {
        drawerBody.innerHTML = '<p>Your cart is empty.</p>';
        return;
    }

    drawerBody.innerHTML = store.cart.map(item => `
        <div style="display:flex; justify-content:space-between; margin-bottom:1rem; border-bottom:1px solid #eee; padding-bottom:0.5rem;">
            <div>
                <strong>${item.name}</strong>
                <div>${formatCurrency(item.price)} x ${item.quantity}</div>
            </div>
            <button onclick="store.removeFromCart('${item.id}')" style="background:none; border:none; color:red; cursor:pointer;">&times;</button>
        </div>
    `).join('');
}

function removeFromWishlist(index) {
    let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
    wishlist.splice(index, 1);
    localStorage.setItem('wishlist', JSON.stringify(wishlist));
    window.location.reload();
}

/**
 * Consolidated DOM Initialization
 */
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();

    // Filters & Sorting
    document.getElementById('global-search')?.addEventListener('input', (e) => {
        store.filters.searchQuery = e.target.value;
        renderProducts();
    });

    document.getElementById('price-slider')?.addEventListener('input', (e) => {
        store.filters.maxPrice = parseFloat(e.target.value);
        const label = document.getElementById('price-max-label');
        if (label) label.textContent = formatCurrency(parseFloat(e.target.value));
        renderProducts();
    });

    document.querySelectorAll('.cat-item').forEach(item => {
        item.addEventListener('click', (e) => {
            document.querySelectorAll('.cat-item').forEach(el => el.classList.remove('active'));
            e.target.classList.add('active');
            store.filters.category = e.target.getAttribute('data-category');
            renderProducts();
        });
    });

    document.getElementById('sort-select')?.addEventListener('change', (e) => {
        store.filters.sortBy = e.target.value;
        renderProducts();
    });

    // Cart Drawer Controls
    const drawer = document.getElementById('cart-drawer');
    document.getElementById('cart-toggle-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        const cartModal = document.getElementById('cart-modal') || document.querySelector('.cart-modal');
        if (cartModal) cartModal.classList.toggle('active');
        if (drawer) drawer.classList.toggle('open');
    });
    document.getElementById('close-cart-btn')?.addEventListener('click', () => drawer?.classList.remove('open'));
    window.addEventListener('cartUpdated', updateCartUI);

    // Navigation & Account Status
    document.getElementById('user-account-btn')?.addEventListener('click', () => {
        window.location.href = 'account.html';
    });

    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const userEmail = localStorage.getItem('userEmail');
    const accountBtn = document.getElementById('user-account-btn');

    if (isLoggedIn === 'true' && accountBtn && userEmail) {
        accountBtn.innerText = `Account (${userEmail.split('@')[0]})`;
        accountBtn.addEventListener('click', (e) => {
            e.stopImmediatePropagation();
            if (confirm('Do you want to log out?')) {
                localStorage.removeItem('isLoggedIn');
                localStorage.removeItem('userEmail');
                window.location.reload();
            }
        }, true);
    }

    document.getElementById('wishlist-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        const wishlistItems = JSON.parse(localStorage.getItem('wishlist') || '[]');
        if (wishlistItems.length === 0) {
            alert('Your wishlist is currently empty!');
        } else {
            window.location.href = 'wishlist.html';
        }
    });

    // Checkout Handling
    const checkoutBtn = document.querySelector('.checkout-btn, #checkout-btn, .cart-modal button.primary-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const cart = store.cart.length > 0 ? store.cart : JSON.parse(localStorage.getItem('cart') || '[]');
            if (cart.length === 0) {
                alert('Your cart is empty! Add items before proceeding to checkout.');
                return;
            }
            window.location.href = './checkout.html';
        });
    }

    // Currency Selector Setup
    const currencySelector = document.getElementById('currency-select');
    if (currencySelector) {
        currencySelector.value = localStorage.getItem('selectedCurrency') || 'INR';
        currencySelector.addEventListener('change', (e) => {
            localStorage.setItem('selectedCurrency', e.target.value);
            location.reload(); 
        });
    }

    // Render Wishlist Page Container
    const wishlistContainer = document.getElementById('wishlist-container');
    if (wishlistContainer) {
        const wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        if (wishlist.length > 0) {
            wishlistContainer.innerHTML = wishlist.map((item, index) => `
                <div class="product-card" style="border: 1px solid #e2e8f0; padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                    <h3>${item.name || 'Product'}</h3>
                    <p>Price: ${formatCurrency(item.price || 0)}</p>
                    <button onclick="removeFromWishlist(${index})" style="background: #ef4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 4px; cursor: pointer;">Remove</button>
                </div>
            `).join('');
        }
    }
});

/**
 * Global Delegated Wishlist Button Handler
 */
document.addEventListener('click', (e) => {
    const btn = e.target.closest('button, a, .btn');
    if (!btn || btn.id === 'wishlist-btn' || btn.closest('.header-actions')) return;

    const isWishlistBtn = 
        btn.classList.contains('add-to-wishlist-btn') || 
        btn.id.includes('wishlist') || 
        btn.innerText.toLowerCase().includes('wishlist');

    if (isWishlistBtn) {
        e.preventDefault();
        const card = btn.closest('.product-card, .product-item, div[data-id]') || btn.parentElement;
        const productId = btn.dataset.id || card?.dataset.id;
        
        let product = store.products.find(p => p.id === productId);

        if (!product) {
            product = {
                id: productId || Date.now().toString(),
                name: card?.querySelector('h1, h2, h3, h4, .product-title, .title')?.innerText.trim() || 'Item',
                price: card?.querySelector('.price, .product-price, p')?.innerText.replace(/[^0-9.]/g, '') || '0'
            };
        }

        let wishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
        const exists = wishlist.some(item => item.id === product.id || (item.name === product.name && product.name !== 'Item'));

        if (!exists) {
            wishlist.push(product);
            localStorage.setItem('wishlist', JSON.stringify(wishlist));
            alert(`${product.name} added to wishlist!`);
        } else {
            alert('Item is already in your wishlist!');
        }
    }
});