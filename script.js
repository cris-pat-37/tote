const products = [
  { id: "butterfly-pop", name: "Pink Butterfly Tote", image: "assets/bag-1.jpeg" },
  { id: "panda-hearts", name: "Panda Hearts Tote", image: "assets/bag-2.jpeg" },
  { id: "ghayal-quote", name: "Ghayal Hoon Quote Tote", image: "assets/bag-3.jpeg" },
  { id: "floral-heart", name: "Floral Heart Tote", image: "assets/bag-4.jpeg" },
  { id: "cherry-bow", name: "Cherry Bow Tote", image: "assets/bag-5.jpeg" },
  { id: "classic-butterfly", name: "Classic Butterfly Tote", image: "assets/bag-6.jpeg" },
  { id: "bonjour", name: "Bonjour Minimal Tote", image: "assets/bag-7.jpeg" },
  { id: "teddy", name: "Teddy Fun Tote", image: "assets/bag-8.jpeg" },
];

const ORIGINAL_PRICE = 400;
const OFFER_PRICE = 249;
const OFFER_MS = 7 * 24 * 60 * 60 * 1000;

const state = {
  cart: [],
};

const productGrid = document.querySelector("[data-products]");
const cartDrawer = document.querySelector("[data-cart-drawer]");
const cartItems = document.querySelector("[data-cart-items]");
const cartCount = document.querySelector("[data-cart-count]");
const cartTotal = document.querySelector("[data-cart-total]");
const toast = document.querySelector("[data-toast]");
const checkoutForm = document.querySelector("[data-checkout-form]");
const successModal = document.querySelector("[data-success-modal]");

function formatPrice(amount) {
  return `Rs.${amount}`;
}

function renderProducts() {
  productGrid.innerHTML = products
    .map(
      (product) => `
        <article class="product-card">
          <div class="product-media">
            <img src="${product.image}" alt="${product.name}" loading="lazy" />
          </div>
          <div class="product-info">
            <h3>${product.name}</h3>
            <div class="product-price">
              <del>${formatPrice(ORIGINAL_PRICE)}</del>
              <strong>${formatPrice(OFFER_PRICE)}</strong>
            </div>
            <button class="primary-btn add-btn" type="button" data-add-product="${product.id}">
              <i data-lucide="plus"></i>
              Add to cart
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

function addToCart(productId) {
  const item = state.cart.find((cartItem) => cartItem.id === productId);
  if (item) {
    item.quantity += 1;
  } else {
    const product = getProduct(productId);
    state.cart.push({ ...product, quantity: 1 });
  }
  renderCart();
  showToast();
}

function updateQuantity(productId, amount) {
  const item = state.cart.find((cartItem) => cartItem.id === productId);
  if (!item) return;

  item.quantity += amount;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((cartItem) => cartItem.id !== productId);
  }
  renderCart();
}

function renderCart() {
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = totalItems * OFFER_PRICE;

  cartCount.textContent = totalItems;
  cartTotal.textContent = formatPrice(totalAmount);

  if (!state.cart.length) {
    cartItems.innerHTML = `<p class="empty-cart">Your cart is waiting for something cute.</p>`;
    return;
  }

  cartItems.innerHTML = state.cart
    .map(
      (item) => `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" />
          <div>
            <h3>${item.name}</h3>
            <p>${formatPrice(OFFER_PRICE)} each</p>
          </div>
          <div class="qty-controls" aria-label="Quantity for ${item.name}">
            <button type="button" data-qty="${item.id}" data-change="-1" aria-label="Decrease quantity">-</button>
            <strong>${item.quantity}</strong>
            <button type="button" data-qty="${item.id}" data-change="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
      `
    )
    .join("");
}

function openCart() {
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
}

function closeCart() {
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
}

function showToast() {
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 1500);
}

function openSuccess() {
  successModal.classList.add("is-open");
  successModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  if (window.lucide) window.lucide.createIcons();
}

function closeSuccess() {
  successModal.classList.remove("is-open");
  successModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

function getDeadline() {
  const storedDeadline = Number(localStorage.getItem("luminatotesOfferDeadline"));
  if (storedDeadline && storedDeadline > Date.now()) return storedDeadline;

  const deadline = Date.now() + OFFER_MS;
  localStorage.setItem("luminatotesOfferDeadline", String(deadline));
  return deadline;
}

function startCountdown() {
  const deadline = getDeadline();
  const daysEl = document.querySelector("[data-days]");
  const hoursEl = document.querySelector("[data-hours]");
  const minutesEl = document.querySelector("[data-minutes]");
  const secondsEl = document.querySelector("[data-seconds]");

  const update = () => {
    const remaining = Math.max(0, deadline - Date.now());
    const days = Math.floor(remaining / (24 * 60 * 60 * 1000));
    const hours = Math.floor((remaining / (60 * 60 * 1000)) % 24);
    const minutes = Math.floor((remaining / (60 * 1000)) % 60);
    const seconds = Math.floor((remaining / 1000) % 60);

    daysEl.textContent = String(days).padStart(2, "0");
    hoursEl.textContent = String(hours).padStart(2, "0");
    minutesEl.textContent = String(minutes).padStart(2, "0");
    secondsEl.textContent = String(seconds).padStart(2, "0");
  };

  update();
  window.setInterval(update, 1000);
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add-product]");
  const qtyButton = event.target.closest("[data-qty]");

  if (addButton) {
    addToCart(addButton.dataset.addProduct);
  }

  if (qtyButton) {
    updateQuantity(qtyButton.dataset.qty, Number(qtyButton.dataset.change));
  }
});

document.querySelector("[data-open-cart]").addEventListener("click", openCart);
document.querySelector("[data-close-cart]").addEventListener("click", closeCart);
document.querySelector("[data-close-success]").addEventListener("click", closeSuccess);

cartDrawer.addEventListener("click", (event) => {
  if (event.target === cartDrawer) closeCart();
});

successModal.addEventListener("click", (event) => {
  if (event.target === successModal) closeSuccess();
});

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.cart.length) {
    openCart();
    cartItems.innerHTML = `<p class="empty-cart">Please add at least one tote before placing an order.</p>`;
    return;
  }

  checkoutForm.reset();
  state.cart = [];
  renderCart();
  closeCart();
  window.setTimeout(openSuccess, 260);
});

renderProducts();
renderCart();
startCountdown();

window.addEventListener("load", () => {
  if (window.lucide) window.lucide.createIcons();
});
