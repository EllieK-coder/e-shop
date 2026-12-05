// Product details page. Needs products.js and cart.js loaded first.

const productDetail = document.querySelector("#product-detail");

function getProductIdFromURL() {
  const params = new URLSearchParams(window.location.search);
  return Number(params.get("id"));
}

function displayProductDetails(product) {
  const productImage = document.querySelector("#product-image");
  const productName = document.querySelector("#product-name");
  const productCategory = document.querySelector("#product-category");
  const productDescription = document.querySelector("#product-description");
  const productPrice = document.querySelector("#product-price");
  const productStock = document.querySelector("#product-stock");
  const addToCartBtn = document.querySelector("#add-to-cart-btn");

  document.title = `${product.name} · eShop`;
  productImage.src = product.image;
  productImage.alt = product.name;
  productName.textContent = product.name;
  productCategory.textContent = product.category;
  productDescription.textContent = product.description;
  productPrice.textContent = priceFormatter.format(product.price);
  productStock.textContent = product.inStock ? "In stock" : "Out of stock";
  productStock.className = `badge ${product.inStock ? "in-stock" : "out-of-stock"}`;
  addToCartBtn.disabled = !product.inStock;

  addToCartBtn.addEventListener("click", () => addToCart(product.id));
}

function showNotFound() {
  productDetail.innerHTML = `
    <p class="empty-message">
      Product not found. <a href="index.html">Back to products</a>
    </p>
  `;
}

// Ask the server for just this one product
async function initProductPage() {
  const id = getProductIdFromURL();

  try {
    const response = await fetch(`api/product.php?id=${id}`);

    if (response.status === 404) {
      showNotFound();
      return;
    }
    if (!response.ok) throw new Error(`Could not load product (HTTP ${response.status})`);

    const product = await response.json();
    products = [product];   // so cart.js can find it when a guest clicks Add to cart
    displayProductDetails(product);
  } catch (error) {
    console.error(error);
    productDetail.innerHTML = '<p class="empty-message">Sorry, this product could not be loaded.</p>';
  }
}

initProductPage();