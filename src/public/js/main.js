const API_URL = "/api";
const token = localStorage.getItem("token") || "";
if(!token) window.location.href = "index.html";

const restaurantsDiv = document.getElementById("restaurants");
const menuDiv = document.getElementById("menu");
const menuItemsDiv = document.getElementById("menuItems");
const restaurantNameH2 = document.getElementById("restaurantName");

// Load restaurants
async function loadRestaurants(cuisine=""){
  let url = `${API_URL}/restaurants`;
  if(cuisine) url += `/search?cuisine=${encodeURIComponent(cuisine)}`;
  const res = await fetch(url, { headers: {"Authorization": `Bearer ${token}`} });
  const data = await res.json();

  restaurantsDiv.innerHTML = data.map(r => `
    <div class="restaurant">
      <h3>${r.name}</h3>
      <p>Cuisine: ${r.cuisine}</p>
      <p>Delivery Time: ${r.deliveryTime}</p>
      <button onclick="viewMenu(${r.id}, '${r.name}')">View Menu</button>
    </div>
  `).join("");
}

// View menu
async function viewMenu(restaurantId, name){
  const res = await fetch(`${API_URL}/menus/restaurant/${restaurantId}`, {
    headers: {"Authorization": `Bearer ${token}`}
  });
  const data = await res.json();

  restaurantsDiv.style.display = "none";
  menuDiv.style.display = "block";
  restaurantNameH2.innerText = name;

  menuItemsDiv.innerHTML = data.map(i => `
    <div class="menu-item">
      <h4>${i.name}</h4>
      <p>${i.description}</p>
      <p>$${i.price}</p>
      <button onclick='addToCart(${JSON.stringify(i)})'>Add to Cart</button>
    </div>
  `).join("");
}

// Back button
document.getElementById("backBtn")?.addEventListener("click", () => {
  menuDiv.style.display = "none";
  restaurantsDiv.style.display = "block";
});

// Search
document.getElementById("searchForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const cuisine = document.getElementById("cuisine").value;
  loadRestaurants(cuisine);
});

// Place order with Stripe
document.getElementById("placeOrderBtn")?.addEventListener("click", async () => {
  if(cart.length === 0) return alert("Cart is empty");

  const address = document.getElementById("address").value;
  if(!address) return alert("Enter delivery address");

  const restaurantId = cart[0].restaurantId;

  const res = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      restaurantId,
      items: cart,
      deliveryAddress: address,
      paymentMethod: "stripe"
    })
  });

  const data = await res.json();
  if(res.ok){
    alert("Order created! Redirecting to Stripe Checkout...");
    // Call your backend endpoint to create Stripe session
    const stripeRes = await fetch(`${API_URL}/create-checkout-session`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
      body: JSON.stringify({ orderId: data.order.id })
    });
    const session = await stripeRes.json();
    const stripe = Stripe("YOUR_PUBLISHABLE_KEY"); // replace with your Stripe publishable key
    stripe.redirectToCheckout({ sessionId: session.id });
  } else alert(data.message);
});

// Load customer orders
async function loadCustomerOrders(){
  const res = await fetch(`${API_URL}/orders/customer`, { headers: { "Authorization": `Bearer ${token}`} });
  const orders = await res.json();
  const ordersDiv = document.getElementById("customerOrders");
  ordersDiv.innerHTML = orders.map(o => `
    <div class="order">
      <h4>${o.id} - ${o.status}</h4>
      <p>Restaurant: ${o.restaurant.name || "N/A"}</p>
      <p>Total: $${o.total.toFixed(2)}</p>
    </div>
  `).join("");
}

// Initial load
loadRestaurants();
loadCustomerOrders();
