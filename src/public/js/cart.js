let cart = [];

function addToCart(item) {
  const existing = cart.find(i => i.id === item.id);
  if (existing) existing.quantity += 1;
  else cart.push({...item, quantity: 1});
  renderCart();
}

function removeFromCart(itemId) {
  cart = cart.filter(i => i.id !== itemId);
  renderCart();
}

function renderCart() {
  const cartDiv = document.getElementById("cartItems");
  if(!cartDiv) return;

  if(cart.length === 0){
    cartDiv.innerHTML = "<p>Cart is empty</p>";
    return;
  }

  cartDiv.innerHTML = cart.map(i => `
    <div class="cart-item">
      ${i.name} x ${i.quantity} - $${(i.price*i.quantity).toFixed(2)}
      <button onclick="removeFromCart(${i.id})">Remove</button>
    </div>
  `).join("");
}
