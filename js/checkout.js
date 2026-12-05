const summaryItems = document.querySelector("#summary-items");
const summaryTotal = document.querySelector("#summary-total");
const form = document.querySelector("#checkout-form");
const formMessage = document.querySelector("#form-message");
const submitButton = form.querySelector(".submit-btn");

const priceFormatter = new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" });

// field name → its rule (the same pattern as register.js)
const validations = {
  cardholder: (value) => validateRequired(value, "Name on card"),
  "card-number": (value) => validateCardNumber(value),
  expiry: (value) => validateExpiry(value),
  cvv: (value) => validateCvv(value),
};

/* ===== 1. Order summary ===== */

async function loadSummary() {
  const response = await fetch("api/cart.php");

  // Not logged in → you can't check out
  if (response.status === 401) {
    window.location.href = "login.html";
    return;
  }

  const items = await response.json();

  if (items.length === 0) {
    summaryItems.innerHTML = "<li>Your cart is empty.</li>";
    summaryTotal.textContent = priceFormatter.format(0);
    submitButton.disabled = true;
    return;
  }

  summaryItems.innerHTML = items
    .map((item) => `
      <li class="cart-item">
        <span>${item.name} × ${item.quantity}</span>
        <span>${priceFormatter.format(item.price * item.quantity)}</span>
      </li>
    `)
    .join("");

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  summaryTotal.textContent = priceFormatter.format(total);
}

/* ===== 2. Validation ===== */

function validateForm() {
  let isValid = true;

  for (const [name, validate] of Object.entries(validations)) {
    const input = form.elements[name];
    const error = validate(input.value.trim());

    input.closest(".form-field").querySelector(".error-message").textContent = error;
    input.classList.toggle("invalid", error !== "");

    if (error) isValid = false;
  }

  return isValid;
}

/* ===== 3. Place the order ===== */

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formMessage.textContent = "";

  if (!validateForm()) return;

  submitButton.disabled = true;

  try {
    // Card details are NOT sent: only "place my order"
    const response = await fetch("api/checkout.php", { method: "POST" });
    const result = await response.json();

    if (response.ok) {
      /* ===== 4. Success ===== */
      form.innerHTML = `
        <p class="form-success">Order #${result.orderId} placed. Thank you!</p>
        <a href="index.html">Continue shopping</a>
      `;
      summaryItems.innerHTML = "";
      summaryTotal.textContent = priceFormatter.format(0);
    } else {
      formMessage.textContent = result.error;
    }
  } catch (err) {
    console.error(err);
    formMessage.textContent = "Could not reach the server. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});

loadSummary();