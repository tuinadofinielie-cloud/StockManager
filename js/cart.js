let cart = JSON.parse(localStorage.getItem('cyberFitsCart')) || [];

function updateCartCount() {
    const cartElement = document.querySelector('.cart');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    if (cartElement) {
        cartElement.textContent = `🛒 (${totalItems})`;
    }
}

function saveCart() {
    localStorage.setItem('cyberFitsCart', JSON.stringify(cart));
}

function addToCart(product) {
    const existingProduct = cart.find(item => item.id === product.id);
    
    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    updateCartCount();
    renderCart(); // Force le rendu dès l'ajout
}

function getCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function renderCart() {
    const cartContainer = document.getElementById('cart-items');
    const totalContainer = document.getElementById('cart-total');
    
    if (!cartContainer) return;

    if (cart.length === 0) {
        cartContainer.innerHTML = `<p class="empty-msg">VOTRE PANIER EST VIDE_</p>`;
        if (totalContainer) totalContainer.textContent = "0 €";
        return;
    }

    cartContainer.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.title}">
            <div class="item-details">
                <h4>${item.title}</h4>
                <p class="item-price">${item.price} € x ${item.quantity}</p>
            </div>
            <button class="delete-item" onclick="removeFromCart('${item.id}')">✕</button>
        </div>
    `).join('');

    if (totalContainer) {
        totalContainer.textContent = `${getCartTotal().toFixed(2)} €`;
    }
}

// Gestion des événements
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderCart();

    const cartSidebar = document.getElementById('cart-sidebar');
    const openCartBtn = document.querySelector('.cart');
    const closeCartBtn = document.querySelector('.close-cart');

    // Ouvrir le panier
    if (openCartBtn && cartSidebar) {
        openCartBtn.addEventListener('click', () => {
            cartSidebar.classList.add('open');
        });
    }

    // Fermer le panier
    if (closeCartBtn && cartSidebar) {
        closeCartBtn.addEventListener('click', () => {
            cartSidebar.classList.remove('open');
        });
    }

    // Gestion de l'ajout au panier
    const addButtons = document.querySelectorAll('.add-btn');
    addButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            
            const product = {
                id: card.id,
                title: card.querySelector('h3').textContent,
                price: parseFloat(card.querySelector('.price').textContent),
                image: card.querySelector('img').getAttribute('src') // Récupère le chemin relatif
            };

            addToCart(product);

            // Petit effet feedback sur le bouton +
            const originalText = e.target.textContent;
            e.target.textContent = '✓';
            setTimeout(() => {
                e.target.textContent = originalText;
            }, 800);
        });
    });
});