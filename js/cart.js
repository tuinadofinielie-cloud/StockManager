let cart = JSON.parse(localStorage.getItem('cyberFitsCart')) || [];
let customProducts = JSON.parse(localStorage.getItem('cyberFitsCustomProducts')) || [];

// Initialisation des stocks fictifs
let stocks = JSON.parse(localStorage.getItem('cyberFitsStocks')) || {
    'Streetwear': 25,
    'Goth': 15,
    'Techwear': 10
};

function saveCart() { localStorage.setItem('cyberFitsCart', JSON.stringify(cart)); }
function saveStocks() { localStorage.setItem('cyberFitsStocks', JSON.stringify(stocks)); }

// Assigne une catégorie déterministe basée sur l'ID du produit
function getCategory(id) {
    const cats = ['Streetwear', 'Goth', 'Techwear'];
    const num = parseInt(id.replace(/\D/g, '')) || 0;
    return cats[num % 3];
}

function updateCartCount() {
    const cartElement = document.querySelector('.cart');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    if (cartElement) cartElement.textContent = `🛒 (${totalItems})`;
}

function renderStocks() {
    const container = document.getElementById('stock-items');
    if (!container) return;
    
    const total = Object.values(stocks).reduce((a, b) => a + b, 0);
    
    container.innerHTML = `
        <div class="stock-row stock-total">
            <span>TOTAL GLOBAL</span><span>${total}</span>
        </div>
        ${Object.entries(stocks).map(([cat, qty]) => `
            <div class="stock-row ${qty <= 0 ? 'stock-empty' : ''}">
                <span>${cat}</span><span>${qty > 0 ? qty : 'RUPTURE ⚠️'}</span>
            </div>
        `).join('')}
    `;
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
                <p class="item-price">${item.price} € x ${item.quantity} <span style="font-size:0.7em; color:#666;">(${item.category})</span></p>
            </div>
            <button class="delete-item" onclick="removeFromCart('${item.id}')">✕</button>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (totalContainer) totalContainer.textContent = `${total.toFixed(2)} €`;
}

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id);
    const currentQty = existing ? existing.quantity : 0;

    // Vérification du stock avant ajout
    if (currentQty + 1 > stocks[product.category]) {
        alert(`Stock insuffisant en catégorie [${product.category}].`);
        return;
    }

    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    
    saveCart();
    updateCartCount();
    renderCart();
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderCart();
}

function renderCustomProducts() {
    const catalog = document.getElementById('catalog');
    if (!catalog) return;

    customProducts.forEach(prod => {
        if (!document.getElementById(prod.id)) {
            const newCard = document.createElement('div');
            newCard.className = 'product-card beanie-grid';
            newCard.id = prod.id;
            newCard.innerHTML = `
                <div class="img-container">
                    <img src="${prod.image}" alt="${prod.title}">
                    <button class="add-btn">+</button>
                </div>
                <div class="product-info">
                    <h3>${prod.title}</h3>
                    <span class="price">${prod.price} €</span>
                </div>
            `;
            catalog.prepend(newCard);
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderCustomProducts();
    updateCartCount();
    renderCart();
    renderStocks();

    // UI Panier & Stocks
    const cartSidebar = document.getElementById('cart-sidebar');
    const stockSidebar = document.getElementById('stock-sidebar');
    
    document.querySelector('.cart')?.addEventListener('click', () => cartSidebar.classList.add('open'));
    document.querySelector('.close-cart')?.addEventListener('click', () => cartSidebar.classList.remove('open'));
    
    document.getElementById('nav-stocks')?.addEventListener('click', (e) => {
        e.preventDefault();
        stockSidebar.classList.add('open');
    });
    document.querySelector('.close-stock')?.addEventListener('click', () => stockSidebar.classList.remove('open'));

    // Ajout produit au panier
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-btn')) {
            const card = e.target.closest('.product-card');
            const product = {
                id: card.id,
                title: card.querySelector('h3').textContent,
                price: parseFloat(card.querySelector('.price').textContent),
                image: card.querySelector('img').getAttribute('src'),
                category: getCategory(card.id) // Récupération de la catégorie
            };

            const originalText = e.target.textContent;
            addToCart(product);
            e.target.textContent = '✓';
            setTimeout(() => e.target.textContent = originalText, 800);
        }
    });

    // Validation de commande (Décrémentation)
    document.querySelector('.checkout-btn')?.addEventListener('click', () => {
        if (cart.length === 0) return alert("LE PANIER EST VIDE_");

        cart.forEach(item => {
            stocks[item.category] -= item.quantity;
            if (stocks[item.category] <= 0) {
                alert(`⚠️ NOTIFICATION : Rupture de stock atteinte pour la catégorie [${item.category}] !`);
                stocks[item.category] = 0; // Blocage à 0
            }
        });

        saveStocks();
        cart = [];
        saveCart();
        renderCart();
        updateCartCount();
        renderStocks();
        alert("COMMANDE VALIDÉE_ Les stocks ont été mis à jour.");
    });

    // Formulaire d'ajout
    document.getElementById('add-product-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const title = document.getElementById('prod-title').value;
        const price = document.getElementById('prod-price').value;
        const file = document.getElementById('prod-img').files[0];

        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const newProduct = {
                    id: `product-${Date.now()}`,
                    title: title,
                    price: parseFloat(price),
                    image: event.target.result
                };
                customProducts.push(newProduct);
                localStorage.setItem('cyberFitsCustomProducts', JSON.stringify(customProducts));
                
                // Ajout d'un stock fictif pour les nouveaux produits
                stocks['Techwear'] += 5; 
                saveStocks();

                renderCustomProducts();
                renderStocks();
                e.target.reset();
            };
            reader.readAsDataURL(file);
        }
    });
    const searchInput = document.getElementById('search-input');
const filterCategory = document.getElementById('filter-category');
const sortPrice = document.getElementById('sort-price');

function filterAndSortProducts() {
    const catalog = document.getElementById('catalog');
    const products = Array.from(catalog.querySelectorAll('.product-card'));
    
    const query = searchInput.value.toLowerCase().trim();
    const selectedCategory = filterCategory.value;
    const currentSort = sortPrice.value;

    products.forEach(product => {
        const title = product.querySelector('h3').textContent.toLowerCase();
        const productCat = getCategory(product.id); // Utilise ta fonction existante
        
        const matchesSearch = title.includes(query);
        const matchesCategory = selectedCategory === 'all' || productCat === selectedCategory;

        if (matchesSearch && matchesCategory) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });

    // Gestion du tri par prix (uniquement sur les éléments visibles)
    if (currentSort !== 'default') {
        products.sort((a, b) => {
            const priceA = parseFloat(a.querySelector('.price').textContent);
            const priceB = parseFloat(b.querySelector('.price').textContent);
            return currentSort === 'asc' ? priceA - priceB : priceB - priceA;
        });

        // Réordonne les éléments dans le DOM
        products.forEach(product => catalog.appendChild(product));
    }
}

// Écouteurs d'événements pour un filtrage instantané
searchInput?.addEventListener('input', filterAndSortProducts);
filterCategory?.addEventListener('change', filterAndSortProducts);
sortPrice?.addEventListener('change', filterAndSortProducts);
});