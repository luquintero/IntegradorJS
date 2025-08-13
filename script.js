// Elementos del DOM
const productList = document.getElementById('productList');
const cartButton = document.getElementById('cartButton');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const categoryFilter = document.getElementById('categoryFilter');
const checkoutButton = document.getElementById('checkout');

let products = [];
let cart = [];

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    setupEventListeners();
    loadCartFromStorage();
});

// Event listeners principales
function setupEventListeners() {
    cartButton.addEventListener('click', toggleCart);
    closeCart.addEventListener('click', toggleCart);
    categoryFilter.addEventListener('change', filterProducts);
    checkoutButton.addEventListener('click', checkout);
    
    // Cerrar carrito al hacer click fuera
    cartSidebar.addEventListener('click', function(e) {
        if (e.target === cartSidebar) {
            toggleCart();
        }
    });

    // Delegación de eventos para agregar productos al carrito
    productList.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            const productId = Number(e.target.dataset.id);
            addToCart(productId);
        }
    });
}

// Cargar productos
async function loadProducts() {
    try {
        const response = await fetch('https://fakestoreapi.com/products');
        products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error al cargar productos:', error);
    }
}

// Mostrar productos
function displayProducts(productsToShow) {
    productList.innerHTML = '';
    
    productsToShow.forEach(product => {
        const productCard = createProductCard(product);
        productList.appendChild(productCard);
    });
}

// Crear tarjeta de producto
function createProductCard(product) {
    const productDiv = document.createElement('div');
    productDiv.className = 'product'; 
    productDiv.innerHTML = `
        <img src="${product.image}" alt="${product.title}" class="product-img" loading="lazy">
        <h3>${product.title}</h3>
        <p class="product-price">$${product.price.toFixed(2)}</p>
        <button class="add-to-cart" data-id="${product.id}">
            Agregar al Carrito
        </button>
    `;
    return productDiv;
}

// Agregar al carrito
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    updateCart();
    saveCartToStorage();
    showAddToCartAnimation();
}

// Remover producto
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    saveCartToStorage();
}

// Actualizar cantidad
function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        updateCart();
        saveCartToStorage();
    }
}

// Actualizar carrito
function updateCart() {
    updateCartCount();
    updateCartItems();
    updateCartTotal();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function updateCartItems() {
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Tu carrito está vacío</p>';
        return;
    }
    
    cart.forEach(item => {
        const cartItem = createCartItem(item);
        cartItems.appendChild(cartItem);
    });
}

// Crear item del carrito
function createCartItem(item) {
    const cartItemDiv = document.createElement('div');
    cartItemDiv.className = 'cart-item';
    cartItemDiv.innerHTML = `
        <img src="${item.image}" alt="${item.title}" class="cart-item-img">
        <div class="cart-item-info">
            <h4>${item.title}</h4>
            <p class="cart-item-price">$${item.price.toFixed(2)}</p>
            <div class="quantity-controls">
                <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
            </div>
        </div>
        <button class="remove-item" data-id="${item.id}">×</button>
    `;

    const decreaseBtn = cartItemDiv.querySelector('.decrease-btn');
    decreaseBtn.addEventListener('click', () => updateQuantity(item.id, item.quantity - 1));

    const increaseBtn = cartItemDiv.querySelector('.increase-btn');
    increaseBtn.addEventListener('click', () => updateQuantity(item.id, item.quantity + 1));

    const removeBtn = cartItemDiv.querySelector('.remove-item');
    removeBtn.addEventListener('click', () => removeFromCart(item.id));

    return cartItemDiv;
}

// Total del carrito
function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toFixed(2);
}

// Toggle carrito
function toggleCart() {
    cartSidebar.classList.toggle('open');
}

// Filtrar por categoría
function filterProducts() {
    const selectedCategory = categoryFilter.value;
    
    if (selectedCategory === '') {
        displayProducts(products);
    } else {
        const filteredProducts = products.filter(product => 
            product.category === selectedCategory
        );
        displayProducts(filteredProducts);
    }
}

// Guardar en localStorage
function saveCartToStorage() {
    localStorage.setItem('vibraStoreCart', JSON.stringify(cart));
}

function loadCartFromStorage() {
    const savedCart = localStorage.getItem('vibraStoreCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCart();
    }
}

// Animación producto agregado
function showAddToCartAnimation() {
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.textContent = '¡Producto agregado al carrito!';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 2000);
}

// Finalizar compra
function checkout() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    
    if (confirm(`¿Confirmar compra de ${itemCount} productos por $${total.toFixed(2)}?`)) {
        alert('¡Compra realizada con éxito! Gracias por tu compra.');
        cart = [];
        updateCart();
        saveCartToStorage();
        toggleCart();
    }
}

// Menú hamburguesa 
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('nav ul');
const body = document.body;
hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
    body.classList.toggle('menu-open');
});

document.querySelectorAll('nav ul li a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        hamburger.classList.remove('active');
        body.classList.remove('menu-open');
    });
});

// Validar formulario
document.getElementById("contactForm").addEventListener("submit", function(e) {
    e.preventDefault(); 

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();
    const formMessage = document.getElementById("formMessage");

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || !email || !message) {
        formMessage.textContent = "Por favor, completa todos los campos.";
        formMessage.style.color = "red";
        return;
    }
    
    if (!emailRegex.test(email)) {
        formMessage.textContent = "Por favor, ingresa un email válido.";
        formMessage.style.color = "red";
        return;
    }

    formMessage.textContent = "¡Formulario enviado correctamente!";
    formMessage.style.color = "green";
    setTimeout(() => {
        formMessage.textContent="";
    }, 1000);

    document.getElementById("contactForm").reset();
});