const ordersList = document.querySelector("#orders-list");

const priceFormatter = new Intl.NumberFormat("el-GR", { style: "currency", currency: "EUR" });
const dateFormatter = new Intl.DateTimeFormat("el-GR", { dateStyle: "medium", timeStyle: "short" });

// SQLite stores CURRENT_TIMESTAMP in UTC as "2026-12-05 10:13:00".
// Turn it into "2026-12-05T10:13:00Z" so the browser reads it as UTC.
function parseDbDate(text) {
  return new Date(text.replace(" ", "T") + "Z");
}

function createOrderCard(order) {
  const itemsHtml = order.items
    .map((item) => `
      <li class="cart-item">
        <span>${item.name} × ${item.quantity}</span>
        <span>${priceFormatter.format(item.unitPrice * item.quantity)}</span>
      </li>
    `)
    .join("");

  return `
    <article class="order-card">
      <div class="order-header">
        <h2>Order #${order.id}</h2>
        <span class="order-date">${dateFormatter.format(parseDbDate(order.createdAt))}</span>
      </div>
      <ul class="cart-items">${itemsHtml}</ul>
      <p class="cart-total">Total: <strong>${priceFormatter.format(order.total)}</strong></p>
    </article>
  `;
}

async function loadOrders() {
  const response = await fetch("api/orders.php");

  if (response.status === 401) {
    window.location.href = "login.html";
    return;
  }

  const orders = await response.json();

  if (orders.length === 0) {
    ordersList.innerHTML = `<p class="empty-message">No orders yet. <a href="index.html">Start shopping</a></p>`;
    return;
  }

  ordersList.innerHTML = orders.map(createOrderCard).join("");
}

loadOrders();