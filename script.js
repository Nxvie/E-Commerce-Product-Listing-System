const STORAGE_KEY = "kart_and_co_products_v1";

const starterProducts = [
  { id: 1, name: "Wireless Studio Headphones", category: "Electronics", price: 3499, stock: 12 },
  { id: 2, name: "Heavyweight Boxy Tee", category: "Clothing", price: 999, stock: 19 },
  { id: 3, name: "Daily Trail Runners", category: "Footwear", price: 2899, stock: 4 },
  { id: 4, name: "Canvas Everyday Tote", category: "Accessories", price: 1199, stock: 15 },
  { id: 5, name: "Compact Wireless Mouse", category: "Electronics", price: 1299, stock: 3 },
  { id: 6, name: "Relaxed Corduroy Overshirt", category: "Clothing", price: 2199, stock: 8 }
];

let products = JSON.parse(localStorage.getItem(STORAGE_KEY)) || starterProducts;
let activeCategory = "All";
let activeView = "catalog";

// Elements
const productGrid = document.getElementById("product-grid");
const categoryPills = document.getElementById("category-pills");
const searchInput = document.getElementById("search-input");
const pageTitle = document.getElementById("page-title");

const statTotal = document.getElementById("stat-total");
const statLowStock = document.getElementById("stat-lowstock");
const statValue = document.getElementById("stat-value");
const navLowCount = document.getElementById("nav-low-count");

const modal = document.getElementById("product-modal");
const openModalBtn = document.getElementById("open-modal-btn");
const closeModalBtn = document.getElementById("close-modal-btn");
const productForm = document.getElementById("product-form");
const themeToggle = document.getElementById("theme-toggle");

// Slider Elements
const sliderWrapper = document.querySelector(".slider-wrapper");
const slidesTrack = document.getElementById("slides-track");
const prevSlideBtn = document.getElementById("prev-slide");
const nextSlideBtn = document.getElementById("next-slide");
const dots = document.querySelectorAll(".dot");
let currentSlide = 0;
const totalSlides = 3;

function goToSlide(index) {
  currentSlide = (index + totalSlides) % totalSlides;
  slidesTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
  dots.forEach((dot, i) => dot.classList.toggle("active", i === currentSlide));
}

prevSlideBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
nextSlideBtn.addEventListener("click", () => goToSlide(currentSlide + 1));

dots.forEach((dot) => {
  dot.addEventListener("click", () => goToSlide(Number(dot.dataset.index)));
});

let slideTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);

sliderWrapper.addEventListener("mouseenter", () => clearInterval(slideTimer));
sliderWrapper.addEventListener("mouseleave", () => {
  slideTimer = setInterval(() => goToSlide(currentSlide + 1), 5000);
});

// Slide CTA Shortcuts
document.querySelectorAll("[data-jump-cat]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetCat = btn.dataset.jumpCat;
    setView("catalog");
    setCategory(targetCat);
    document.querySelector(".toolbar").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll("[data-jump-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setView(btn.dataset.jumpView);
    document.querySelector(".hero-strip").scrollIntoView({ behavior: "smooth" });
  });
});

document.getElementById("slide-add-btn").addEventListener("click", () => {
  modal.classList.remove("hidden");
});

// Persistence & Formatting
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function formatINR(amount) {
  return "₹" + amount.toLocaleString("en-IN");
}

function updateSummary() {
  const lowCount = products.filter((p) => p.stock < 5).length;
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  statTotal.textContent = products.length;
  statLowStock.textContent = lowCount;
  navLowCount.textContent = lowCount;
  statValue.textContent = formatINR(totalValue);
}

function renderGrid() {
  const query = searchInput.value.trim().toLowerCase();

  const visible = products.filter((p) => {
    const matchName = p.name.toLowerCase().includes(query);
    const matchCat = activeCategory === "All" || p.category === activeCategory;
    const matchView = activeView === "catalog" || p.stock < 5;
    return matchName && matchCat && matchView;
  });

  if (visible.length === 0) {
    productGrid.innerHTML = `<div class="empty-box">No products match your current filter.</div>`;
    return;
  }

  productGrid.innerHTML = visible
    .map((p) => {
      const isLow = p.stock < 5;
      return `
        <article class="card">
          <div>
            <div class="card-top">
              <span class="cat-tag">${p.category}</span>
              <span class="status-pill ${isLow ? "low" : "ok"}">
                ${p.stock === 0 ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
              </span>
            </div>
            <h3 class="card-title">${p.name}</h3>
            <p class="card-price">${formatINR(p.price)}</p>
          </div>

          <div class="card-bottom">
            <div class="stock-controls">
              <button class="qty-btn" onclick="changeStock(${p.id}, -1)" title="Decrease stock">−</button>
              <span class="stock-label"><strong>${p.stock}</strong> left</span>
              <button class="qty-btn" onclick="changeStock(${p.id}, 1)" title="Increase stock">+</button>
            </div>
            <button class="remove-btn" onclick="removeProduct(${p.id})">Remove</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function refreshUI() {
  updateSummary();
  renderGrid();
}

function setCategory(cat) {
  activeCategory = cat;
  categoryPills.querySelectorAll(".cat-pill").forEach((el) => {
    el.classList.toggle("active", el.dataset.category === cat);
  });
  renderGrid();
}

function setView(view) {
  activeView = view;
  document.querySelectorAll(".nav-pill").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === view);
  });
  pageTitle.textContent = view === "catalog" ? "Storefront Listings" : "Low Stock Items";
  renderGrid();
}

window.changeStock = function (id, delta) {
  products = products.map((p) => {
    if (p.id !== id) return p;
    return { ...p, stock: Math.max(0, p.stock + delta) };
  });
  save();
  refreshUI();
};

window.removeProduct = function (id) {
  products = products.filter((p) => p.id !== id);
  save();
  refreshUI();
};

// Category Pills
categoryPills.addEventListener("click", (e) => {
  const pill = e.target.closest(".cat-pill");
  if (!pill) return;
  setCategory(pill.dataset.category);
});

// Top View Tabs
document.querySelectorAll(".nav-pill").forEach((btn) => {
  btn.addEventListener("click", () => setView(btn.dataset.view));
});

// Search
searchInput.addEventListener("input", renderGrid);

// Modal
openModalBtn.addEventListener("click", () => modal.classList.remove("hidden"));
closeModalBtn.addEventListener("click", () => modal.classList.add("hidden"));
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.classList.add("hidden");
});

productForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("prod-name").value.trim();
  const category = document.getElementById("prod-category").value;
  const price = Number(document.getElementById("prod-price").value);
  const stock = Number(document.getElementById("prod-stock").value);

  if (!name || price <= 0 || stock < 0) return;

  products.unshift({
    id: Date.now(),
    name,
    category,
    price,
    stock
  });

  save();
  refreshUI();
  productForm.reset();
  modal.classList.add("hidden");
});

// Dark Mode
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeToggle.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// Start
refreshUI();