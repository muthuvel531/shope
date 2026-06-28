document.addEventListener('DOMContentLoaded', () => {
    // Load summary
    const summaryItems = document.getElementById('checkoutSummaryItems');
    const checkoutSubtotal = document.getElementById('checkoutSubtotal');
    const checkoutTax = document.getElementById('checkoutTax');
    const checkoutTotal = document.getElementById('checkoutTotal');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    
    if (summaryItems) {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        
        if (cart.length === 0) {
            summaryItems.innerHTML = '<p>Your cart is empty.</p>';
            if (placeOrderBtn) placeOrderBtn.disabled = true;
            return;
        }
        
        let html = '';
        let subtotal = 0;
        
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            subtotal += itemTotal;
            html += `
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px; font-size: 0.9rem;">
                    <span>${item.name} <span style="color: var(--text-light)">x ${item.quantity}</span></span>
                    <span>$${itemTotal.toFixed(2)}</span>
                </div>
            `;
        });
        
        summaryItems.innerHTML = html;
        
        const tax = subtotal * 0.1;
        const total = subtotal + tax;
        
        if (checkoutSubtotal) checkoutSubtotal.textContent = `$${subtotal.toFixed(2)}`;
        if (checkoutTax) checkoutTax.textContent = `$${tax.toFixed(2)}`;
        if (checkoutTotal) checkoutTotal.textContent = `$${total.toFixed(2)}`;
    }
    
    // Form validation and order placement
    if (placeOrderBtn) {
        placeOrderBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Simple validation
            const form = document.getElementById('checkoutForm');
            if (form && form.checkValidity()) {
                // Clear cart
                localStorage.removeItem('cart');
                updateCartCount();
                
                // Show success
                alert('Order placed successfully! Thank you for shopping with us.');
                window.location.href = 'index.html';
            } else {
                if (form) form.reportValidity();
            }
        });
    }
});
