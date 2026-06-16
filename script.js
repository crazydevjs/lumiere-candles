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

// ---- Built-in candle image generator (no internet needed) ----
// Returns a data-URI SVG of a lit candle in a coloured jar.
function candleSVG(c1, c2) {
  const svg =
`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'>
<defs>
<linearGradient id='bg' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#f6e7d2'/><stop offset='1' stop-color='#ecdac0'/></linearGradient>
<radialGradient id='glow' cx='50%' cy='42%' r='50%'><stop offset='0' stop-color='#ffe6ad' stop-opacity='0.9'/><stop offset='60%' stop-color='#f3b25e' stop-opacity='0.25'/><stop offset='100%' stop-color='#f3b25e' stop-opacity='0'/></radialGradient>
<linearGradient id='jar' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='${c1}'/><stop offset='0.5' stop-color='${c2}'/><stop offset='1' stop-color='${c1}'/></linearGradient>
<linearGradient id='fl' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff6d8'/><stop offset='0.55' stop-color='#f7b733'/><stop offset='1' stop-color='#e8772e'/></linearGradient>
</defs>
<rect width='400' height='400' fill='url(#bg)'/>
<circle cx='200' cy='180' r='140' fill='url(#glow)'/>
<rect x='130' y='230' width='140' height='145' rx='24' fill='url(#jar)'/>
<rect x='130' y='230' width='42' height='145' rx='24' fill='#ffffff' opacity='0.12'/>
<ellipse cx='200' cy='232' rx='70' ry='13' fill='#f3ddc2'/>
<ellipse cx='200' cy='230' rx='70' ry='12' fill='#efd2ad'/>
<rect x='198' y='210' width='4' height='22' rx='2' fill='#5c4636'/>
<path d='M200 163 C217 187 221 200 200 212 C179 200 183 187 200 163 Z' fill='url(#fl)'/>
<path d='M200 184 C209 196 210 205 200 211 C190 205 191 196 200 184 Z' fill='#fff3cf' opacity='0.9'/>
<text x='200' y='312' text-anchor='middle' font-family='Georgia, serif' font-size='20' fill='#fff7ec' opacity='0.92'>Lumière</text>
</svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

// ---- Products (all scented candles — edit name / notes / price freely) ----
const PRODUCTS = [
  { id: "lavender",   name: "Lavender Dreams",   notes: "Lavender · Chamomile · Vanilla", price: 899,  tag: "Best Seller", cat: "floral", img: candleSVG("#7e6aa6", "#a896cf") },
  { id: "sandalwood", name: "Sandalwood Nights", notes: "Sandalwood · Cedar · Musk",      price: 1099, tag: "New",         cat: "woody",  img: candleSVG("#8a5a3c", "#b3835a") },
  { id: "seasalt",    name: "Sea Salt Breeze",   notes: "Sea Salt · Sage · Citrus",       price: 949,  tag: "",            cat: "fresh",  img: candleSVG("#4f8a86", "#8cbfba") },
  { id: "vanilla",    name: "Vanilla & Amber",   notes: "Vanilla · Amber · Tonka",        price: 999,  tag: "Best Seller", cat: "sweet",  img: candleSVG("#c98a5e", "#e2ad7d") },
  { id: "rose",       name: "Rose Garden",       notes: "Rose · Peony · Geranium",        price: 1049, tag: "",            cat: "floral", img: candleSVG("#b1547a", "#d98aa6") },
  { id: "linen",      name: "Fresh Linen",       notes: "Cotton · White Tea · Aloe",      price: 849,  tag: "",            cat: "fresh",  img: candleSVG("#7596bb", "#a9c4dd") },
  { id: "spiced",     name: "Spiced Amber",      notes: "Cinnamon · Clove · Amber",       price: 1099, tag: "",            cat: "sweet",  img: candleSVG("#b5683f", "#db8a52") },
  { id: "forest",     name: "Forest Pine",       notes: "Pine · Eucalyptus · Moss",       price: 999,  tag: "New",         cat: "woody",  img: candleSVG("#5a7d52", "#88ab78") },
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
        <img src="${p.img}" alt="${p.name} scented candle" loading="lazy">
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
