// API Base URL
const API_URL = 'http://localhost:5001/api';

// State Management
let currentUser = null;
let cartItems = [];
let selectedProduct = null;
let products = [];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    initializeAIBot();
    checkAuthStatus();
});

// Load Products from Backend
async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        products = await response.json();
        displayProducts(products);
    } catch (error) {
        console.error('Error loading products:', error);
        loadSampleProducts();
    }
}

// Sample Products (fallback)
function loadSampleProducts() {
    products = [
        {
            id: 1,
            name: 'T-Shirt',
            type: 'tshirt',
            base_price: 699,
            image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=300&h=300&fit=crop',
            description: 'Soft premium cotton t-shirt with custom designs',
            customization_options: {
                colors: ['#FFFFFF', '#000000', '#FF6B6B', '#4ECDC4', '#45B7D1'],
                sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
            }
        },
        {
            id: 2,
            name: 'Pillow',
            type: 'pillow',
            base_price: 999,
            image: 'https://images.unsplash.com/photo-1558769132-cb5aea458c5e?w=300&h=300&fit=crop',
            description: 'Customizable decorative pillow',
            customization_options: {
                colors: ['#FFFFFF', '#000000', '#FFC0CB'],
                sizes: ['Small', 'Medium', 'Large']
            }
        },
        {
            id: 3,
            name: 'Chain',
            type: 'chain',
            base_price: 1499,
            image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=300&h=300&fit=crop',
            description: 'Custom chain jewelry',
            customization_options: {
                colors: ['Gold', 'Silver', 'Platinum'],
                sizes: ['16in', '18in', '20in', '24in']
            }
        }
    ];
    displayProducts(products);
}

// Display Products
function displayProducts(productsToShow) {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = '';

    productsToShow.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-price">₹${product.base_price}</p>
                <p class="product-description">${product.description}</p>
                <button class="btn btn-primary" onclick="selectProduct(${product.id})">Customize</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Filter Products
function filterProducts(category) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');

    if (category === 'all') {
        displayProducts(products);
    } else {
        const filtered = products.filter(p => p.type === category);
        displayProducts(filtered);
    }
}

// Section Navigation
function showSection(sectionId) {
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => section.classList.remove('active'));
    document.getElementById(sectionId).classList.add('active');

    if (sectionId === 'cart') {
        displayCart();
    }
}

// Select Product for Customization
function selectProduct(productId) {
    selectedProduct = products.find(p => p.id === productId);
    
    if (selectedProduct) {
        document.getElementById('productTitle').textContent = selectedProduct.name;
        document.getElementById('productDescription').textContent = selectedProduct.description;
        document.getElementById('price').textContent = selectedProduct.base_price;
        
        // Populate color options
        const colorSelect = document.getElementById('colorSelect');
        colorSelect.innerHTML = selectedProduct.customization_options.colors
            .map(color => `<option style="background: ${color};" value="${color}">${color}</option>`)
            .join('');
        
        // Populate size options
        const sizeSelect = document.getElementById('sizeSelect');
        sizeSelect.innerHTML = selectedProduct.customization_options.sizes
            .map(size => `<option value="${size}">${size}</option>`)
            .join('');
        
        updatePreview();
        showSection('customizer');
    }
}

// Update Product Preview
function updatePreview() {
    const preview = document.getElementById('productPreview');
    const color = document.getElementById('colorSelect').value;
    const size = document.getElementById('sizeSelect').value;
    const text = document.getElementById('textInput').value;

    preview.innerHTML = `
        <img src="${selectedProduct.image}" alt="${selectedProduct.name}" style="max-width: 250px; opacity: 0.8;">
        <p style="margin-top: 1rem; font-weight: 600;">Color: ${color}</p>
        <p>Size: ${size}</p>
        ${text ? `<p style="margin-top: 1rem; font-style: italic;">Text: "${text}"</p>` : ''}
    `;
}

// Add to Cart
function addToCart() {
    const customization = {
        color: document.getElementById('colorSelect').value,
        size: document.getElementById('sizeSelect').value,
        text: document.getElementById('textInput').value,
        image: document.getElementById('imageInput').files[0]?.name || null
    };

    const cartItem = {
        id: Date.now(),
        product: selectedProduct,
        customization,
        quantity: 1,
        price: selectedProduct.base_price
    };

    cartItems.push(cartItem);
    alert('Added to cart!');
    document.getElementById('textInput').value = '';
    document.getElementById('imageInput').value = '';
}

// Display Cart
function displayCart() {
    const cartTable = document.getElementById('cartItems');
    cartTable.innerHTML = '';

    let subtotal = 0;

    cartItems.forEach((item, index) => {
        const row = document.createElement('tr');
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        row.innerHTML = `
            <td>${item.product.name}</td>
            <td>${item.customization.size}</td>
            <td>${item.customization.color}</td>
            <td>₹${item.price}</td>
            <td>
                <input type="number" value="${item.quantity}" min="1" onchange="updateQuantity(${index}, this.value)">
            </td>
            <td>₹${itemTotal}</td>
            <td>
                <button class="remove-btn" onclick="removeFromCart(${index})">Remove</button>
            </td>
        `;
        cartTable.appendChild(row);
    });

    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + tax;

    document.getElementById('subtotal').textContent = subtotal;
    document.getElementById('tax').textContent = tax;
    document.getElementById('total').textContent = total;
    document.getElementById('checkoutTotal').textContent = total;
}

// Update Cart Quantity
function updateQuantity(index, quantity) {
    cartItems[index].quantity = parseInt(quantity);
    displayCart();
}

// Remove from Cart
function removeFromCart(index) {
    cartItems.splice(index, 1);
    displayCart();
}

// Process Checkout
async function processCheckout(event) {
    event.preventDefault();

    const orderData = {
        user: {
            name: document.getElementById('fullName').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            address: document.getElementById('address').value,
            city: document.getElementById('city').value,
            pincode: document.getElementById('pincode').value
        },
        items: cartItems,
        total: parseInt(document.getElementById('checkoutTotal').textContent)
    };

    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify(orderData)
        });

        if (response.ok) {
            alert('Order placed successfully!');
            cartItems = [];
            showSection('catalog');
            document.querySelector('.checkout-form').reset();
        } else {
            alert('Error placing order');
        }
    } catch (error) {
        console.error('Checkout error:', error);
        alert('Error placing order');
    }
}

// Authentication
async function handleLogin(event) {
    event.preventDefault();

    const credentials = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });

        if (response.ok) {
            const data = await response.json();
            localStorage.setItem('token', data.token);
            currentUser = data.user;
            alert('Login successful!');
            showSection('catalog');
            event.target.reset();
        } else {
            alert('Invalid credentials');
        }
    } catch (error) {
        console.error('Login error:', error);
        alert('Login failed');
    }
}

async function handleRegister(event) {
    event.preventDefault();

    const credentials = {
        name: document.getElementById('registerName').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value
    };

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });

        if (response.ok) {
            alert('Registration successful! Please login.');
            event.target.reset();
        } else {
            alert('Registration failed');
        }
    } catch (error) {
        console.error('Registration error:', error);
        alert('Registration failed');
    }
}

function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (token) {
        currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    }
}

// Upload Image
async function uploadImage() {
    const file = document.getElementById('imageInput').files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
        const response = await fetch(`${API_URL}/upload`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
            body: formData
        });

        if (response.ok) {
            const data = await response.json();
            alert('Image uploaded successfully!');
        }
    } catch (error) {
        console.error('Upload error:', error);
    }
}

// Contact Form
async function handleContact(event) {
    event.preventDefault();

    const contactData = {
        name: document.getElementById('contactName').value,
        email: document.getElementById('contactEmail').value,
        subject: document.getElementById('contactSubject').value,
        message: document.getElementById('contactMessage').value
    };

    try {
        alert('Thank you for contacting us! We will get back to you soon.');
        event.target.reset();
    } catch (error) {
        console.error('Contact error:', error);
    }
}

// AI Bot Widget
function toggleAIBot() {
    const chat = document.getElementById('aiBotChat');
    chat.style.display = chat.style.display === 'none' ? 'block' : 'none';
}

function initializeAIBot() {
    const messagesDiv = document.getElementById('aiMessages');
    const welcomeMessage = document.createElement('div');
    welcomeMessage.className = 'ai-message';
    welcomeMessage.innerHTML = `
        <div class="message-bubble">
            Hi! I'm your design assistant. Ask me for design suggestions or help with customization!
        </div>
    `;
    messagesDiv.appendChild(welcomeMessage);
}

async function sendAIMessage() {
    const input = document.getElementById('aiInput');
    const message = input.value.trim();

    if (!message) return;

    // Display user message
    const messagesDiv = document.getElementById('aiMessages');
    const userMessage = document.createElement('div');
    userMessage.className = 'ai-message user';
    userMessage.innerHTML = `<div class="message-bubble">${message}</div>`;
    messagesDiv.appendChild(userMessage);

    input.value = '';

    // Send to backend
    try {
        const response = await fetch(`${API_URL}/ai/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: JSON.stringify({
                message: message,
                conversationType: 'design'
            })
        });

        if (response.ok) {
            const data = await response.json();
            const aiMessage = document.createElement('div');
            aiMessage.className = 'ai-message';
            aiMessage.innerHTML = `<div class="message-bubble">${data.response}</div>`;
            messagesDiv.appendChild(aiMessage);
        }
    } catch (error) {
        console.error('AI Chat error:', error);
        const errorMessage = document.createElement('div');
        errorMessage.className = 'ai-message';
        errorMessage.innerHTML = `<div class="message-bubble">Sorry, I encountered an error. Please try again.</div>`;
        messagesDiv.appendChild(errorMessage);
    }

    // Scroll to bottom
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

// Initialize with catalog view
showSection('catalog');
