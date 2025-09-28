
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartCount = document.getElementById('cartCount');
  if (cartCount) {
    cartCount.textContent = count;
  }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  updateCartCount();
}

function addToCart(productId, name, price, image) {
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id: productId, name, price, image, quantity: 1 });
  }
  saveCart();
  showNotification('تمت الإضافة إلى السلة!');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  renderCart();
}

function updateQuantity(productId, newQuantity) {
  if (newQuantity < 1) {
    removeFromCart(productId);
    return;
  }
  const item = cart.find(item => item.id === productId);
  if (item) {
    item.quantity = newQuantity;
    saveCart();
    renderCart();
  }
}

function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  
  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p style="text-align:center; padding:2rem;">سلة التسوق فارغة</p>';
    if (cartTotal) cartTotal.style.display = 'none';
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-details">
        <h3>${item.name}</h3>
        <p>$${item.price}</p>
        <div style="display:flex; gap:10px; margin:10px 0;">
          <button class="btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
          <span style="align-self:center;">${item.quantity}</span>
          <button class="btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
        </div>
        <button class="btn" style="background:#ef4444;" onclick="removeFromCart(${item.id})">إزالة</button>
      </div>
    </div>
  `).join('');

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  if (cartTotal) {
    cartTotal.style.display = 'block';
    cartTotal.innerHTML = `المجموع: $${total.toFixed(2)}`;
  }
}

function showNotification(message) {
  let notif = document.getElementById('cartNotification');
  if (!notif) {
    notif = document.createElement('div');
    notif.id = 'cartNotification';
    notif.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: var(--success);
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      transform: translateX(200%);
      transition: transform 0.3s ease;
    `;
    document.body.appendChild(notif);
  }
  notif.textContent = message;
  notif.style.transform = 'translateX(0)';
  setTimeout(() => {
    notif.style.transform = 'translateX(200%)';
  }, 2000);
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  if (window.location.pathname.includes('cart.html')) {
    renderCart();
  }

  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const productData = JSON.parse(card.getAttribute('data-product'));
      addToCart(productData.id, productData.name, productData.price, productData.image);
      
      // تأثير مؤقت
      const originalText = btn.textContent;
      btn.textContent = '✓ تم الإضافة';
      setTimeout(() => {
        btn.textContent = originalText;
        const lang = localStorage.getItem('language') || 'en';
        translatePage(lang);
      }, 1500);
    });
  });
});