// Shop page. Needs products.js (the shared `products` array) and cart.js (cart + priceFormatter) loaded first.

const grid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#search-input");
const categorySelect = document.querySelector("#category-select");
const sortSelect = document.querySelector("#sort-select");
const resultsCount = document.querySelector("#results-count");
const loadMoreButton = document.querySelector("#load-more-btn");

const PAGE_SIZE = 8;
let currentPage = 1;
let hasMore = false;

/* ===== Products ===== */

function createProductCard(product) {
  const stockBadge = product.inStock
    ? '<span class="badge in-stock">In stock</span>'
    : '<span class="badge out-of-stock">Out of stock</span>';

  return `
    <article class="product-card" data-id="${product.id}">
      <img src="${product.image}" alt="${product.name}" class="product-image">
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h2 class="product-name">${product.name}</h2>
        ${stockBadge}
        <p class="product-description">${product.description}</p>
        <p class="product-price">${priceFormatter.format(product.price)}</p>
        <button class="add-to-cart-btn" data-id="${product.id}" ${product.inStock ? "" : "disabled"}>
          Add to cart
        </button>
      </div>
    </article>
  `;
}

// Ask the server for one page, using whatever the controls are set to
async function fetchProducts(page) {
  const params = new URLSearchParams({
    page: page,
    limit: PAGE_SIZE,
    search: searchInput.value.trim(),
    category: categorySelect.value,
    sort: sortSelect.value,
  });

  const response = await fetch(`api/products.php?${params.toString()}`);
  if (!response.ok) throw new Error(`Could not load products (HTTP ${response.status})`);
  return response.json();
}

function updateResults(total) {
  resultsCount.textContent = `${total} ${total === 1 ? "product" : "products"} found`;
  loadMoreButton.hidden = !hasMore;
}

// Page 1: REPLACES the grid (first load, or any filter change)
async function resetAndLoad() {
  currentPage = 1;
  grid.innerHTML = '<p class="empty-message">Loading products…</p>';

  try {
    const data = await fetchProducts(currentPage);
    products = data.products;   // cart.js looks products up in this array
    hasMore = data.hasMore;

    grid.innerHTML = products.length > 0
      ? products.map(createProductCard).join("")
      : '<p class="empty-message">No products found</p>';

    updateResults(data.total);
  } catch (error) {
    console.error(error);
    grid.innerHTML = '<p class="empty-message">Sorry, products could not be loaded.</p>';
    loadMoreButton.hidden = true;
  }
}

// Next page: ADDS to the grid
async function loadMore() {
  loadMoreButton.disabled = true;

  try {
    const data = await fetchProducts(currentPage + 1);
    currentPage += 1;
    products = [...products, ...data.products];   // cart.js looks products up in this array
    hasMore = data.hasMore;

    grid.insertAdjacentHTML("beforeend", data.products.map(createProductCard).join(""));
    updateResults(data.total);
  } catch (error) {
    console.error(error);
  } finally {
    loadMoreButton.disabled = false;
  }
}

async function fillCategoryOptions() {
  const response = await fetch("api/categories.php");
  const categories = await response.json();

  categorySelect.innerHTML += categories
    .map((category) => `<option value="${category}">${category}</option>`)
    .join("");
}

/* ===== Start ===== */

async function init() {
  await fillCategoryOptions();
  await resetAndLoad();
}

init();

// Wait until typing pauses for 300 ms, then ask the server once
let searchTimer;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(resetAndLoad, 300);
});

categorySelect.addEventListener("change", resetAndLoad);
sortSelect.addEventListener("change", resetAndLoad);
loadMoreButton.addEventListener("click", loadMore);

// One listener for the whole grid: the button adds to cart, anywhere else on a card opens its page.
grid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-to-cart-btn");
  if (button) {
    addToCart(Number(button.dataset.id));
    return;
  }

  const card = event.target.closest(".product-card");
  if (card) {
    window.location.href = `product.html?id=${card.dataset.id}`;
  }
});