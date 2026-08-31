/**
 * Currency Formatter Utility for Indian Rupees (₹)
 */
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

document.addEventListener('DOMContentLoaded', () => {
    const cart = JSON.parse(localStorage.getItem('apex_cart')) || [];
    const checkoutList = document.getElementById('checkout-items-list');

    if (cart.length === 0) {
        if (checkoutList) {
            checkoutList.innerHTML = '<p>Your cart is empty.</p>';
        }
        return;
    }

    // Calculate totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const gst = subtotal * 0.18;
    const total = subtotal + gst;

    // Display Items in Checkout Summary
    if (checkoutList) {
        checkoutList.innerHTML = cart.map(item => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-size: 0.9rem;">
                <div>
                    <strong>${item.name}</strong> × ${item.quantity}
                </div>
                <div>${formatCurrency(item.price * item.quantity)}</div>
            </div>
        `).join('');
    }

    // Update Pricing Displays
    document.getElementById('checkout-subtotal').textContent = formatCurrency(subtotal);
    document.getElementById('checkout-gst').textContent = formatCurrency(gst);
    document.getElementById('checkout-total').textContent = formatCurrency(total);

    // Handle Form Submission
    const checkoutForm = document.getElementById('checkout-form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const firstName = document.getElementById('cust-first-name').value;
            alert(`Thank you, ${firstName}! Your order of ${formatCurrency(total)} has been successfully placed.`);
            
            // Clear cart & redirect
            localStorage.removeItem('apex_cart');
            window.location.href = 'index.html';
        });
    }
});
// Example checkout submit event
document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
    e.preventDefault();

    // Generate a random tracking ID
    const trackingId = 'TRK-' + Math.floor(100000 + Math.random() * 900000);
    
    // Retrieve current cart items from store or localStorage
    const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');

    const orderData = {
        trackingId: trackingId,
        date: new Date().toLocaleDateString(),
        status: 'In Transit 🚚',
        estimatedDelivery: '3-5 Business Days',
        items: cartItems
    };

    // Save to localStorage under 'orders'
    let orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push(orderData);
    localStorage.setItem('orders', JSON.stringify(orders));

    alert(`Order Placed Successfully! Your Tracking ID is: ${trackingId}`);
    
    // Clear cart and redirect
    localStorage.removeItem('cart');
    window.location.href = 'success.html';
});