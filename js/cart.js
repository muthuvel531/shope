document.addEventListener('DOMContentLoaded', () => {
    // Add to cart functionality
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const id = button.getAttribute('data-id');
            const name = button.getAttribute('data-name');
            const price = parseFloat(button.getAttribute('data-price'));
            const img = button.getAttribute('data-img');
            
            addToCart({id, name, price, img, quantity: 1});
            
            // Show toast or animation
            showToast(`${name} added to cart!`);
        });
    });

    // Cart Page Specific Logic
    const cartTableBody = document.getElementById('cartTableBody');
    if (cartTableBody) {
        renderCart();
    }
});

function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    const existingProductIndex = cart.findIndex(item => item.id === product.id);
    
    if (existingProductIndex > -1) {
        cart[existingProductIndex].quantity += 1;
    } else {
        cart.push(product);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

function updateQuantity(id, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    const index = cart.findIndex(item => item.id === id);
    
    if (index > -1) {
        cart[index].quantity += change;
        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        renderCart();
        updateCartCount();
    }
}

function removeFromCart(id) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('cart', JSON.stringify(cart));
    renderCart();
    updateCartCount();
}

function renderCart() {
    const cartTableBody = document.getElementById('cartTableBody');
    const cartTotalElement = document.getElementById('cartTotal');
    const cartSubtotalElement = document.getElementById('cartSubtotal');
    const cartTaxElement = document.getElementById('cartTax');
    
    if (!cartTableBody) return;
    
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        cartTableBody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Your cart is empty.</td></tr>';
        if (cartSubtotalElement) cartSubtotalElement.textContent = '$0.00';
        if (cartTaxElement) cartTaxElement.textContent = '$0.00';
        if (cartTotalElement) cartTotalElement.textContent = '$0.00';
        return;
    }
    
    let html = '';
    let subtotal = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        html += `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <img src="${item.img}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: var(--radius);">
                        <span>${item.name}</span>
                    </div>
                </td>
                <td>$${item.price.toFixed(2)}</td>
                <td>
                    <div class="quantity-control">
                        <button onclick="updateQuantity('${item.id}', -1)" class="qty-btn">-</button>
                        <input type="number" value="${item.quantity}" readonly style="width: 40px; text-align: center; border: 1px solid var(--border-color);">
                        <button onclick="updateQuantity('${item.id}', 1)" class="qty-btn">+</button>
                    </div>
                </td>
                <td>$${itemTotal.toFixed(2)}</td>
                <td>
                    <button onclick="removeFromCart('${item.id}')" class="remove-btn" title="Remove Item"><i class="fa-solid fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
    
    cartTableBody.innerHTML = html;
    
    const tax = subtotal * 0.1; // 10% tax for example
    const total = subtotal + tax;
    
    if (cartSubtotalElement) cartSubtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    if (cartTaxElement) cartTaxElement.textContent = `$${tax.toFixed(2)}`;
    if (cartTotalElement) cartTotalElement.textContent = `$${total.toFixed(2)}`;
}

function showToast(message) {
    // Simple toast implementation
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.style.position = 'fixed';
    toast.style.bottom = '30px';
    toast.style.left = '50%';
    toast.style.transform = 'translateX(-50%)';
    toast.style.backgroundColor = 'var(--primary-color)';
    toast.style.color = 'white';
    toast.style.padding = '10px 20px';
    toast.style.borderRadius = 'var(--radius)';
    toast.style.boxShadow = 'var(--shadow-md)';
    toast.style.zIndex = '9999';
    toast.style.transition = 'opacity 0.3s ease';
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
