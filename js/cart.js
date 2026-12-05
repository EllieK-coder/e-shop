// Shared by every page that has the navbar cart and cart panel.
// Load after products.js and before the page's own script.

const cartCount = document.querySelector("#cart-count");
const cartLink = document.querySelector("#cart-link");
const cartPanel = document.querySelector("#cart-panel");
const cartItems = document.querySelector("#cart-items");
const cartTotal = document.querySelector("#cart-total");
const cartClose = document.querySelector("#cart-close");

// Created once and reused, instead of building a new formatter per card.
const priceFormatter = new Intl.NumberFormat("el-GR", {
  style: "currency",
  currency: "EUR",
});

/* ===== Cart state ===== */

// The current cart, from the database (logged in) or localStorage (guest).
let cart = [];
let loggedIn = false;

// One request answers two questions: are we logged in, and what is in the cart?
async function loadCart() {
  try {
    const response = await fetch("api/cart.php");

    if (response.ok) {
      loggedIn = true;
      cart = await response.json();
    } else {
      // 401 = guest, so use the browser's cart
      loggedIn = false;
      cart = JSON.parse(localStorage.getItem("cart")) || [];
    }
  } catch (error) {
    console.error(error);
    loggedIn = false;
    cart = JSON.parse(localStorage.getItem("cart")) || [];
  }

  updateCartCount();
  renderCart();
}

function getCart() {
  return cart;
}

// Guests only: save to localStorage and refresh the navbar and panel.
function saveCart(newCart) {
  cart = newCart;
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  renderCart();
}

// Logged in only: send a change to the cart API, then reload the cart from it.
async function sendCartRequest(method, body) {
  const response = await fetch("api/cart.php", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    console.error(`Cart request failed (HTTP ${response.status})`);
  }

  await loadCart();
}

/* ===== Cart actions ===== */

async function addToCart(productId) {
  if (loggedIn) {
    await sendCartRequest("POST", { productId });
    return;
  }

  const product = products.find((p) => p.id === productId);
  if (!product) {
    console.error("Product not found:", productId);
    return;
  }

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart(cart);
}

async function removeFromCart(productId) {
  if (loggedIn) {
    await sendCartRequest("DELETE", { productId });
    return;
  }

  saveCart(cart.filter((item) => item.id !== productId));
}

async function changeQuantity(productId, amount) {
  const item = cart.find((i) => i.id === productId);
  if (!item) return;

  const newQuantity = item.quantity + amount;

  if (loggedIn) {
    // The API removes the item when the quantity is 0 or less
    await sendCartRequest("PUT", { productId, quantity: newQuantity });
    return;
  }

  if (newQuantity <= 0) {
    removeFromCart(productId);
    return;
  }

  item.quantity = newQuantity;
  saveCart(cart);
}

function clearCart() {
  if (loggedIn) {
    cart = [];
    updateCartCount();
    renderCart();
  } else {
    saveCart([]);
  }
}

/* ===== Totals and display ===== */

function totalCartItems() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

function totalCartPrice() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function updateCartCount() {
  cartCount.textContent = totalCartItems();
}

function renderCart() {
  if (cart.length === 0) {
    cartItems.innerHTML = "<li>Your cart is empty.</li>";
  } else {
    cartItems.innerHTML = cart
      .map((item) => `
        <li class="cart-item">
          <div>
            <strong>${item.name}</strong><br>
            ${priceFormatter.format(item.price)}
          </div>
          <div class="cart-item-controls">
            <button class="qty-btn" data-action="decrease" data-id="${item.id}">−</button>
            <span>${item.quantity}</span>
            <button class="qty-btn" data-action="increase" data-id="${item.id}">+</button>
            <button class="remove-btn" data-action="remove" data-id="${item.id}">✕</button>
          </div>
        </li>
      `)
      .join("");
  }

  cartTotal.textContent = priceFormatter.format(totalCartPrice());
}

/* ===== Cart start ===== */

cartLink.addEventListener("click", (event) => {
  event.preventDefault();
  cartPanel.classList.toggle("open");
});

cartClose.addEventListener("click", () => {
  cartPanel.classList.remove("open");
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  if (action === "increase") changeQuantity(id, 1);
  if (action === "decrease") changeQuantity(id, -1);
  if (action === "remove") removeFromCart(id);
});

// Fill the cart once when the page opens
loadCart();