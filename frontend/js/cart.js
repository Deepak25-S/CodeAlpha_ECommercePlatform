/**
 * Currency Formatter Utility for Indian Rupees (₹)
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

/**
 * Render and Manage Standalone Cart Page
 */
function renderCartPage() {
    const cart = JSON.parse(localStorage.getItem('apex_cart')) || [];
    const container = document.getElementById('cart-page-items');
    
    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = `
            <div style="background: #fff; padding: 2rem; border-radius: 8px; border: 1px solid #e2e8f0; text-align: center;">
                <h3>Your cart is empty</h3>
                <p style="color: #64748b; margin: 0.5rem 0 1.5rem;">Looks like you haven't added anything to your cart yet.</p>
                <a href="index.html" class="nav-btn primary-cart-btn" style="text-decoration: none; display: inline-block;">Browse Products</a>
            </div>
        `;
        updateCartSummary(0);
        return;
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item-row" style="display: flex; gap: 1rem; align-items: center; background: #fff; padding: 1rem; border: 1px solid #e2e8f0; border-radius: 8px; margin-bottom: 1rem;">
            <img src="${item.image}" alt="${item.name}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;">
            <div style="flex: 1;">
                <h4 style="margin-bottom: 0.25rem;">${item.name}</h4>
                <div style="color: #64748b; font-size: 0.9rem;">${formatCurrency(item.price)} each</div>
            </div>
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <button onclick="updateQuantity('${item.id}', -1)" style="padding: 0.2rem 0.6rem; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 4px; cursor: pointer;">-</button>
                <span style="font-weight: 600; min-width: 20px; text-align: center;">${item.quantity}</span>
                <button onclick="updateQuantity('${item.id}', 1)" style="padding: 0.2rem 0.6rem; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 4px; cursor: pointer;">+</button>
            </div>
            <div style="font-weight: 700; width: 100px; text-align: right;">
                ${formatCurrency(item.price * item.quantity)}
            </div>
            <button onclick="removeCartItem('${item.id}')" style="background: none; border: none; color: #ef4444; font-size: 1.2rem; cursor: pointer; margin-left: 0.5rem;">&times;</button>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    updateCartSummary(subtotal);
}

function updateQuantity(productId, change) {
    let cart = JSON.parse(localStorage.getItem('apex_cart')) || [];
    const item = cart.find(i => i.id === productId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== productId);
        }
    }
    
    localStorage.setItem('apex_cart', JSON.stringify(cart));
    renderCartPage();
}

function removeCartItem(productId) {
    let cart = JSON.parse(localStorage.getItem('apex_cart')) || [];
    cart = cart.filter(i => i.id !== productId);
    localStorage.setItem('apex_cart', JSON.stringify(cart));
    renderCartPage();
}

function updateCartSummary(subtotal) {
    const gst = subtotal * 0.18;
    const total = subtotal + gst;

    document.getElementById('summary-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('summary-gst').textContent = formatCurrency(gst);
    document.getElementById('summary-total').textContent = formatCurrency(subtotal > 0 ? total : 0);
}

document.addEventListener('DOMContentLoaded', renderCartPage);