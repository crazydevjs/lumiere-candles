/* ============================================================
   Lumière — Scented Candles · interactivity & cart
   ============================================================ */

// ---- Store settings ----
const CONFIG = {
  currency: "₹",
  // ⚠️ Replace with your client's WhatsApp number (country code, no +, no spaces)
  whatsappNumber: "918858889733",
  freeShippingOver: 1500,
};

// ---- Products (edit freely) ----
const PRODUCTS = [
  { id: "lavender",   name: "Lavender Dreams",   notes: "Lavender · Chamomile · Vanilla", price: 899,  tag: "Best Seller", cat: "floral",
    img: "https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=600&q=80" },
  { id: "sandalwood", name: "Sandalwood Nights", notes: "Sandalwood · Cedar · Musk",      price: 1099, tag: "New",         cat: "woody",
    img: "https://images.unsplash.com/photo-1612198273689-b437f5f3a3a2?auto=format&fit=crop&w=600&q=80" },
  { id: "seasalt",    name: "Sea Salt Breeze",   notes: "Sea Salt · Sage · Citrus",       price: 949,  tag: "",            cat: "fresh",
    img: "https://images.unsplash.com/photo-1599446794254-16ca8acd0fd7?auto=format&fit=crop&w=600&q=80" },
  { id: "vanilla",    name: "Vanilla & Amber",   notes: "Vanilla · Amber · Tonka",        price: 999,  tag: "Best Seller", cat: "sweet",
    img: "https://images.unsplash.com/photo-1606914469633-bd39206ea739?auto=format&fit=crop&w=600&q=80" },
  { id: "rose",       name: "Rose Garden",       notes: "Rose · Peony · Geranium",        price: 1049, tag: "",            cat: "floral",
    img: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?auto=format&fit=crop&w=600&q=80" },
  { id: "linen",      name: "Fresh Linen",       notes: "Cotton · White Tea · Aloe",      price: 849,  tag: "",            cat: "fresh",
    img: "https://images.unsplash.com/photo-1574263867128-a3d5c1b1deae?auto=format&fit=crop&w=600&q=80" },
  { id: "spiced",     name: "Spiced Amber",      notes: "Cinnamon · Clove · Amber",       price: 1099, tag: "",            cat: "sweet",
    img: "https://images.unsplash.com/photo-1605651531144-51381895e23d?auto=format&fit=crop&w=600&q=80" },
  { id: "forest",     name: "Forest Pine",       notes: "Pine · Eucalyptus · Moss",       price: 999,  tag: "New",         cat: "woody",
    img: "https://images.unsplash.com/photo-1547043689-f2c8c4d8a35a?auto=format&fit=crop&w=600&q=80" },
];

const money = (n) => CONFIG.currency + n.toLocaleString("en-IN");

// ---- Cart state ----
let cart = JSON.parse(localStorage.getItem("lumiere_cart") || "{}");
const saveCart = () => localStorage.setItem("lumiere_cart", JSON.stringify(cart));

// ---- DOM refs ----
const $ = (sel) => document.querySelector(sel);
const grid = $("#productGrid");

// ---- Render products ----
function renderProducts(filter = "all") {
  grid.innerHTML = "";
  PRODUCTS.filter((p) => filter === "all" || p.cat === filter).forEach((p) => {
    const card = document.createElement("article");
    card.className = "product-card reveal";
    card.innerHTML = `
      <div class="product-media">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        <img src="${p.img}" alt="${p.name} scented candle" loading="lazy"
             onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22><rect width=%22400%22 height=%22400%22 fill=%22%23efe5d6%22/><text x=%2250%25%22 y=%2250%25%22 font-size=%2228%22 fill=%22%23b5683f%22 font-family=%22serif%22 text-anchor=%22middle%22 dominant-baseline=%22middle%22>${encodeURIComponent(p.name)}</text></svg>'">
      </div>
      <div class="product-body">
        <h3 class="product-name">${p.name}</h3>
        <p class="product-notes">${p.notes}</p>
        <div class="product-foot">
          <span class="product-price">${money(p.price)}</span>
          <button class="add-btn" data-id="${p.id}" aria-label="Add ${p.name} to cart">+</button>
        </div>
      </div>`;
    grid.appendChild(card);
  });
  observeReveals();
}

// ---- Cart operations ----
function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  updateCartUI();
  const p = PRODUCTS.find((x) => x.id === id);
  toast(`${p.name} added to cart`);
}
function changeQty(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  updateCartUI();
}
function removeItem(id) { delete cart[id]; saveCart(); updateCartUI(); }

function cartSubtotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find((x) => x.id === id);
    return sum + (p ? p.price * qty : 0);
  }, 0);
}
function cartCount() {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}

function updateCartUI() {
  $("#cartCount").textContent = cartCount();
  const items = $("#cartItems");
  const entries = Object.entries(cart);

  if (!entries.length) {
    items.innerHTML = `<p class="cart-empty">Your cart is empty.<br>Time to find your scent ✨</p>`;
    $("#cartFooter").style.display = "none";
  } else {
    $("#cartFooter").style.display = "block";
    items.innerHTML = entries.map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      if (!p) return "";
      return `
        <div class="cart-item">
          <img src="${p.img}" alt="${p.name}">
          <div class="cart-item-info">
            <div class="cart-item-name">${p.name}</div>
            <div class="cart-item-price">${money(p.price)}</div>
            <div class="qty">
              <button data-action="dec" data-id="${id}" aria-label="Decrease">−</button>
              <span>${qty}</span>
              <button data-action="inc" data-id="${id}" aria-label="Increase">+</button>
            </div>
          </div>
          <button class="cart-item-remove" data-action="rm" data-id="${id}">Remove</button>
        </div>`;
    }).join("");
  }
  $("#cartTotal").textContent = money(cartSubtotal());
}

// ---- Toast ----
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

// ---- Drawer / modal toggles ----
const openCart  = () => { $("#cartDrawer").classList.add("open"); $("#cartOverlay").classList.add("open"); };
const closeCart = () => { $("#cartDrawer").classList.remove("open"); $("#cartOverlay").classList.remove("open"); };
const openModal = () => {
  if (!cartCount()) { toast("Your cart is empty"); return; }
  buildOrderSummary();
  closeCart();
  $("#orderModal").classList.add("open"); $("#modalOverlay").classList.add("open");
};
const closeModal = () => { $("#orderModal").classList.remove("open"); $("#modalOverlay").classList.remove("open"); };

function buildOrderSummary() {
  const sub = cartSubtotal();
  const shipping = sub >= CONFIG.freeShippingOver ? 0 : 0; // shipping confirmed manually
  const lines = Object.entries(cart).map(([id, qty]) => {
    const p = PRODUCTS.find((x) => x.id === id);
    return `<div class="os-line"><span>${p.name} × ${qty}</span><span>${money(p.price * qty)}</span></div>`;
  }).join("");
  $("#orderSummary").innerHTML = lines +
    `<div class="os-total"><span>Total</span><span>${money(sub)}</span></div>`;
}

// ---- Order submit → WhatsApp ----
function submitOrder(e) {
  e.preventDefault();
  const f = e.target;
  const data = {
    name: f.name.value.trim(),
    phone: f.phone.value.trim(),
    email: f.email.value.trim(),
    address: f.address.value.trim(),
    notes: f.notes.value.trim(),
  };

  let msg = `*New Order — Lumière Candles*%0A%0A`;
  msg += `*Name:* ${data.name}%0A`;
  msg += `*Phone:* ${data.phone}%0A`;
  msg += `*Email:* ${data.email}%0A`;
  msg += `*Address:* ${data.address}%0A`;
  if (data.notes) msg += `*Notes:* ${data.notes}%0A`;
  msg += `%0A*Order:*%0A`;
  Object.entries(cart).forEach(([id, qty]) => {
    const p = PRODUCTS.find((x) => x.id === id);
    msg += `• ${p.name} × ${qty} — ${money(p.price * qty)}%0A`;
  });
  msg += `%0A*Total: ${money(cartSubtotal())}*`;

  const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${msg}`;
  window.open(url, "_blank");

  toast("Opening WhatsApp to confirm your order…");
  cart = {}; saveCart(); updateCartUI();
  f.reset();
  closeModal();
}

// ---- Scroll reveal ----
let revealObserver;
function observeReveals() {
  if (!revealObserver) {
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); revealObserver.unobserve(en.target); } });
    }, { threshold: 0.12 });
  }
  document.querySelectorAll(".reveal:not(.in)").forEach((el) => revealObserver.observe(el));
}

// ---- Init / event wiring ----
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  updateCartUI();

  // tag eligible elements for reveal
  document.querySelectorAll(".section-head, .story-text, .story-image, .feature, .review, .hero-text")
    .forEach((el) => el.classList.add("reveal"));
  observeReveals();

  // Add to cart (event delegation)
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".add-btn");
    if (btn) addToCart(btn.dataset.id);
  });

  // Cart item controls
  $("#cartItems").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "inc") changeQty(id, 1);
    if (action === "dec") changeQty(id, -1);
    if (action === "rm") removeItem(id);
  });

  // Filters
  $("#filters").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    renderProducts(chip.dataset.filter);
  });

  // Cart open/close
  $("#cartBtn").addEventListener("click", openCart);
  $("#cartClose").addEventListener("click", closeCart);
  $("#cartOverlay").addEventListener("click", closeCart);
  $("#checkoutBtn").addEventListener("click", openModal);

  // Modal
  $("#modalClose").addEventListener("click", closeModal);
  $("#modalOverlay").addEventListener("click", closeModal);
  $("#orderForm").addEventListener("submit", submitOrder);

  // Esc closes
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCart(); closeModal(); } });

  // Mobile nav
  const nav = $("#nav"), toggle = $("#menuToggle");
  toggle.addEventListener("click", () => { nav.classList.toggle("open"); toggle.classList.toggle("open"); });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { nav.classList.remove("open"); toggle.classList.remove("open"); }));

  // Header shadow on scroll
  const header = $("#siteHeader");
  window.addEventListener("scroll", () => header.classList.toggle("scrolled", window.scrollY > 10));

  // Newsletter + contact (demo handlers)
  $("#newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault(); e.target.reset();
    $("#newsletterMsg").textContent = "Thanks for subscribing! Check your inbox for 10% off 🤍";
  });
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault(); e.target.reset();
    $("#contactMsg").textContent = "Message sent! We'll reply within 24 hours.";
  });
});
