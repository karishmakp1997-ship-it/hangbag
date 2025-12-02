// ---------- indexslider ----------
let index = 0;
const images = document.querySelectorAll(".slider-img");

if (images.length > 0) {
  setInterval(() => {
    images.forEach((img, i) => {
      img.style.opacity = (i === index) ? "1" : "0";
    });
    index = (index + 1) % images.length;
  }, 4000);
}

// ---------- Global state ----------
let products = [];
let cart = [];

// load cart from localStorage (all pages share)
const storedCart = localStorage.getItem("myCart");
if (storedCart) {
  try {
    cart = JSON.parse(storedCart);
  } catch (e) {
    cart = [];
  }
}

// ---------- DOM references ----------
let row =
  document.getElementById("productRow") ||
  document.getElementById("shopProductRow");

const productList        = document.getElementById("productList"); // Product page only
const cartPanel          = document.getElementById("cartPanel");
const cartBackdrop       = document.getElementById("cartBackdrop");
const cartClose          = document.getElementById("cartClose");
const cartItemsContainer = document.getElementById("cartItems");
const cartTotalEl        = document.getElementById("cartTotal");
const cartSaveText       = document.getElementById("cartSaveText");
const checkoutBtn        = document.getElementById("checkoutBtn");
const navCartBtn         = document.getElementById("navCartBtn");

// ---------- AUTH DOM references ----------
const navProfileBtn  = document.getElementById("navProfileBtn");
const authEmail      = document.getElementById("authEmail");
const authPassword   = document.getElementById("authPassword");
const authTerms      = document.getElementById("authTerms");
const authPrimaryBtn = document.getElementById("authPrimaryBtn");
const authTitle      = document.getElementById("authTitle");
const toggleModeBtn  = document.getElementById("toggleModeBtn");
const toggleText     = document.getElementById("toggleText");
const authAlert      = document.getElementById("authAlert");
const termsRow       = document.getElementById("termsRow");

let authMode = "signup"; // "signup" or "login"
const authModalEl = document.getElementById("authModal");
const authModal   = authModalEl ? new bootstrap.Modal(authModalEl) : null;

// ---------- CHECKOUT MODAL DOM references ----------
const checkoutModalEl = document.getElementById("checkoutModal");
const checkoutModal   = checkoutModalEl ? new bootstrap.Modal(checkoutModalEl) : null;

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const step3 = document.getElementById("step3");

const stepShipping = document.getElementById("stepShipping");
const stepDelivery = document.getElementById("stepDelivery");
const stepPayment  = document.getElementById("stepPayment");

const btnToDelivery  = document.getElementById("btnToDelivery");
const btnToPayment   = document.getElementById("btnToPayment");
const btnPayNow      = document.getElementById("btnPayNow");
const couponInput    = document.getElementById("couponInput");
const applyCouponBtn = document.getElementById("applyCouponBtn");
const couponMsg      = document.getElementById("couponMsg");
const payAmountText  = document.getElementById("payAmountText");

// helper: save cart to localStorage
function saveCart() {
  localStorage.setItem("myCart", JSON.stringify(cart));
}

// ---------- Fetch products (only if needed) ----------
if (row || productList) {
  fetch("product.json")
    .then(res => res.json())
    .then(data => {
      products = data.products;

      // Render banners if on Home
      const bannerRow = document.getElementById("bannerRow");
      if (bannerRow && data.banners) {
        bannerRow.innerHTML = "";
        data.banners.forEach(b => {
          bannerRow.innerHTML += `
            <div class="col-md-4">
              <div class="banner-box">
                <img src="${b.img}" alt="${b.title}" class="banner-img">
              </div>
            </div>
          `;
        });
      }

      // Render Home/Shop products
      if (row) renderProducts();

      // Render Product page products
      if (productList) renderProductPage();
    });
}

// If cart UI exists on this page, render existing cart from localStorage
if (cartItemsContainer && cartTotalEl && cartSaveText) {
  renderCart();
}

// ---------- Home & Shop Products ----------
function renderProducts(list = products) {
  if (!row) return;

  row.innerHTML = "";
  list.forEach(p => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-4";
    col.innerHTML = `
      <div class="product-card h-100" data-product-id="${p.id}">
        <button class="fav-btn" data-id="${p.id}">
          <i class="bi bi-heart"></i>
        </button>
        <div class="product-image-wrap">
          <img src="${p.img}" class="product-img" alt="${p.name}">
        </div>
        <h6 class="product-title">${p.name}</h6>
        <div class="mb-1">
          <span class="price-now">$${p.price}</span>
          <span class="price-old">$${p.oldPrice}</span>
        </div>
        <div class="d-flex align-items-center mb-2">
          <div class="stars me-1">
            ${"★".repeat(p.rating)}${"☆".repeat(5 - p.rating)}
          </div>
          <span class="review-count">(${p.reviews})</span>
        </div>
        <button class="add-btn" data-id="${p.id}">Add to cart</button>
      </div>
    `;
    row.appendChild(col);
  });

  row.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id, 10);
      addToCart(id);
      openCart();
    });
  });

  row.querySelectorAll(".fav-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      btn.classList.toggle("active");
    });
  });
}

// ---------- Product Page ----------
function renderProductPage() {
  if (!productList) return;

  const extraProducts = [
    { id: 101, name: "Luxury Gold Chain",      price: 4999, oldPrice: 6999, img: "images/q1 (10).jpg" },
    { id: 102, name: "Rose Gold Bracelet",     price: 2599, oldPrice: 3299, img: "images/q1 (11).jpg" },
    { id: 103, name: "Silver Pendant",         price: 1299, oldPrice: 1599, img: "images/q1 (13).jpg" },
    { id: 104, name: "Couple Ring Set",        price: 1999, oldPrice: 2699, img: "images/q1 (16).jpg" },
    { id: 105, name: "Kids Gold Anklet",       price: 999,  oldPrice: 1299, img: "images/q1 (15).jpg" },
    { id: 106, name: "Gold Stud Earrings",     price: 1499, oldPrice: 1999, img: "images/q1 (17).jpg" },
    { id: 107, name: "Premium Necklace",       price: 5999, oldPrice: 7999, img: "images/q1 (18).jpg" },
    { id: 108, name: "Diamond Look Ring",      price: 2999, oldPrice: 3999, img: "images/q1 (8).jpg" },
    { id: 109, name: "Stylish Charm Bracelet", price: 1799, oldPrice: 2299, img: "images/q1 (9).jpg" },
  ];

  const allProducts = [...products, ...extraProducts];

  productList.innerHTML = "";
  allProducts.forEach(p => {
    const col = document.createElement("div");
    col.className = "col-md-4 mb-4"; // 3 per row
    col.innerHTML = `
      <div class="product-card vertical-card">
        <div class="product-image-wrap">
          <img src="${p.img}" class="product-img" alt="${p.name}">
        </div>
        <h6 class="product-title mt-2">${p.name}</h6>
        <p class="mb-1">
          <span class="price-now">₹${p.price}</span>
          <span class="price-old">₹${p.oldPrice}</span>
        </p>
        <button class="add-btn" data-id="${p.id}">Add to Cart</button>
      </div>
    `;
    productList.appendChild(col);
  });

  productList.querySelectorAll(".add-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = parseInt(btn.dataset.id, 10);
      addToCart(id);
      openCart(); // same slide effect as Home/Shop
    });
  });
}

// ---------- Cart logic ----------
function addToCart(id) {
  const prod = products.find(p => p.id === id) || extraProductFallback(id);
  if (!prod) return;

  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += 1;
  else cart.push({ ...prod, qty: 1 });

  saveCart();
  renderCart();
}

function extraProductFallback(id) {
  const extraIds = [101,102,103,104,105,106,107,108,109];
  if (!extraIds.includes(id)) return null;
  return { id, name: "Extra Product", price: 1000, oldPrice: 1500, img: "img/default.png" };
}

function renderCart() {
  if (!cartItemsContainer || !cartTotalEl || !cartSaveText) return;

  cartItemsContainer.innerHTML = "";
  if (cart.length === 0) {
    cartItemsContainer.innerHTML =
      `<p class="text-muted small mb-0">Your cart is empty.</p>`;
    cartTotalEl.textContent = "$0.00";
    cartSaveText.textContent = "You save $0.00 on this order.";
    return;
  }

  let total = 0, oldTotal = 0;
  cart.forEach(item => {
    total    += item.price    * item.qty;
    oldTotal += item.oldPrice * item.qty;

    const div = document.createElement("div");
    div.className = "cart-item d-flex align-items-center justify-content-between";
    div.innerHTML = `
      <img src="${item.img}" class="cart-item-img" alt="${item.name}"
           style="width: 60px; height: 60px; object-fit: contain;">
      <p class="cart-item-title mb-0 flex-grow-1 ms-2">${item.name}</p>
      <div class="d-flex align-items-center justify-content-center gap-2" style="width: 100px;">
        <button class="qty-btn minus-btn" data-id="${item.id}">−</button>
        <span class="small">${item.qty}</span>
        <button class="qty-btn plus-btn" data-id="${item.id}">+</button>
      </div>
      <button class="remove-item ms-2" data-id="${item.id}">
        <i class='bx bxs-trash'></i>
      </button>
    `;
    cartItemsContainer.appendChild(div);
  });

  const save = Math.max(0, oldTotal - total);
  cartTotalEl.textContent  = `$${total.toLocaleString()}`;
  cartSaveText.textContent = `You save $${save.toLocaleString()} on this order.`;

  cartItemsContainer.querySelectorAll(".plus-btn").forEach(btn => {
    btn.addEventListener("click", () =>
      changeQty(parseInt(btn.dataset.id, 10), 1));
  });
  cartItemsContainer.querySelectorAll(".minus-btn").forEach(btn => {
    btn.addEventListener("click", () =>
      changeQty(parseInt(btn.dataset.id, 10), -1));
  });
  cartItemsContainer.querySelectorAll(".remove-item").forEach(btn => {
    btn.addEventListener("click", () => {
      cart = cart.filter(i => i.id !== parseInt(btn.dataset.id, 10));
      saveCart();
      renderCart();
    });
  });
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  renderCart();
}

// ---------- Cart open / close + navbar button ----------
function openCart() {
  if (!cartPanel || !cartBackdrop) return;
  cartPanel.classList.add("open");
  cartBackdrop.classList.add("show");
  document.body.classList.add("cart-open");
}

function closeCart() {
  if (!cartPanel || !cartBackdrop) return;
  cartPanel.classList.remove("open");
  cartBackdrop.classList.remove("show");
  document.body.classList.remove("cart-open");
}

if (cartClose && cartBackdrop) {
  cartClose.addEventListener("click", closeCart);
  cartBackdrop.addEventListener("click", closeCart);
}

if (navCartBtn) {
  navCartBtn.addEventListener("click", openCart);
}

// ---------- CHECKOUT MULTI-STEP ----------
let checkoutBaseTotal = 0;
let checkoutPayTotal  = 0;
let couponApplied     = false;

function setStep(n){
  if (!step1 || !step2 || !step3) return;

  step1.classList.toggle("d-none", n !== 1);
  step2.classList.toggle("d-none", n !== 2);
  step3.classList.toggle("d-none", n !== 3);

  if (stepShipping && stepDelivery && stepPayment){
    stepShipping.classList.toggle("fw-semibold", n === 1);
    stepShipping.classList.toggle("text-muted", n !== 1);
    stepDelivery.classList.toggle("fw-semibold", n === 2);
    stepDelivery.classList.toggle("text-muted", n !== 2);
    stepPayment.classList.toggle("fw-semibold", n === 3);
    stepPayment.classList.toggle("text-muted", n !== 3);
  }
}

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    if (!checkoutModal) return;

    let raw = 0;
    if (cartTotalEl) {
      const t = cartTotalEl.textContent.replace(/[^\d.]/g, "");
      raw = parseFloat(t) || 0;
    }
    checkoutBaseTotal = raw;
    checkoutPayTotal  = raw;
    couponApplied     = false;

    if (payAmountText){
      payAmountText.textContent =
        checkoutPayTotal.toLocaleString("en-US", {style:"currency",currency:"USD"})
          .replace("$","");
    }
    if (couponMsg){
      couponMsg.textContent = "";
      couponMsg.classList.remove("text-danger");
      couponMsg.classList.add("text-success");
    }
    if (couponInput) couponInput.value = "";

    setStep(1);
    checkoutModal.show();
  });
}

if (btnToDelivery) {
  btnToDelivery.addEventListener("click", () => setStep(2));
}
if (btnToPayment) {
  btnToPayment.addEventListener("click", () => setStep(3));
}

if (applyCouponBtn && couponInput) {
  applyCouponBtn.addEventListener("click", () => {
    const code = couponInput.value.trim().toUpperCase();
    if (!code){
      if (couponMsg){
        couponMsg.textContent = "Enter a code.";
        couponMsg.classList.add("text-danger");
      }
      return;
    }

    if (code === "BAGGIT220") {
      checkoutPayTotal = checkoutBaseTotal * 0.8; // 20% off
      couponApplied = true;
      if (couponMsg){
        couponMsg.textContent = "Coupon applied! 20% discount.";
        couponMsg.classList.remove("text-danger");
        couponMsg.classList.add("text-success");
      }
      if (payAmountText){
        payAmountText.textContent =
          checkoutPayTotal.toLocaleString("en-US", {style:"currency",currency:"USD"})
            .replace("$","");
      }
    } else {
      if (couponMsg){
        couponMsg.textContent = "Invalid code.";
        couponMsg.classList.add("text-danger");
      }
    }
  });
}

if (btnPayNow) {
  btnPayNow.addEventListener("click", () => {
    alert("Payment simulated. Order placed!");
    if (checkoutModal) checkoutModal.hide();
  });
}

// ---------- AUTH LOGIC (signup / login modal) ----------
const AUTH_KEY = "luxeUser";

function updateAuthButtonState(){
  if (!authPrimaryBtn || !authEmail || !authPassword) return;

  const hasEmail = authEmail.value.trim() !== "";
  const hasPass  = authPassword.value.trim() !== "";
  const termsOk  = (authMode === "signup") ? (authTerms && authTerms.checked) : true;

  const enable = hasEmail && hasPass && termsOk;
  authPrimaryBtn.disabled = !enable;
  authPrimaryBtn.classList.toggle("enabled", enable);
}

function setAuthMode(mode){
  if (!authTitle || !authPrimaryBtn || !toggleText || !toggleModeBtn) return;

  authMode = mode;
  if (authAlert) {
    authAlert.classList.add("d-none");
    authAlert.textContent = "";
  }

  if (authEmail) authEmail.value = "";
  if (authPassword) authPassword.value = "";
  if (authTerms) authTerms.checked = false;

  if (mode === "signup"){
    authTitle.textContent = "Sign up";
    authPrimaryBtn.textContent = "Create Account";
    toggleText.textContent = "Already have an account ?";
    toggleModeBtn.textContent = "Log in";
    if (termsRow) termsRow.classList.remove("d-none");
  } else {
    authTitle.textContent = "Log in";
    authPrimaryBtn.textContent = "Log in";
    toggleText.textContent = "New to Luxe ?";
    toggleModeBtn.textContent = "Create account";
    if (termsRow) termsRow.classList.add("d-none");
  }
  updateAuthButtonState();
}

function showAuthError(msg){
  if (!authAlert) return;
  authAlert.textContent = msg;
  authAlert.classList.remove("d-none");
}

if (authEmail) {
  authEmail.addEventListener("input", updateAuthButtonState);
}
if (authPassword) {
  authPassword.addEventListener("input", updateAuthButtonState);
}
if (authTerms) {
  authTerms.addEventListener("change", updateAuthButtonState);
}
if (toggleModeBtn) {
  toggleModeBtn.addEventListener("click", () => {
    setAuthMode(authMode === "signup" ? "login" : "signup");
  });
}

if (authPrimaryBtn) {
  authPrimaryBtn.addEventListener("click", () => {
    if (authPrimaryBtn.disabled) return;
    if (!authEmail || !authPassword) return;

    const email = authEmail.value.trim();
    const pass  = authPassword.value.trim();

    if (!email || !pass){
      showAuthError("Please fill all fields.");
      return;
    }

    const stored = localStorage.getItem(AUTH_KEY);
    let user = stored ? JSON.parse(stored) : null;

    if (authMode === "signup"){
      if (user && user.email === email){
        showAuthError("Account already exists. Please log in.");
        return;
      }
      user = { email, password: pass };
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      if (authModal) authModal.hide();
      alert("Account created. You can now log in.");
    } else {
      if (!user || user.email !== email || user.password !== pass){
        showAuthError("Invalid email or password.");
        return;
      }
      if (authModal) authModal.hide();
      alert("Login successful.");
    }
  });
}

if (navProfileBtn && authModal) {
  navProfileBtn.addEventListener("click", () => {
    setAuthMode("signup");
    authModal.show();
  });
}
