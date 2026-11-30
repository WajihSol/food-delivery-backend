const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../data/orders.json");

// read and write JSON
const getOrders = () => JSON.parse(fs.readFileSync(filePath, "utf8"));
const saveOrders = (data) =>
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

// 🟢 CUSTOMER: Place an order
exports.placeOrder = (req, res) => {
  const orders = getOrders();
  const { restaurantId, items, deliveryAddress, specialInstructions, paymentMethod } = req.body;

  if (!restaurantId || !items || !items.length || !deliveryAddress || !paymentMethod) {
    return res.status(400).json({ message: "Missing required order data" });
  }

  // Calculate total
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const newOrder = {
    id: "FD-" + (orders.length + 1001), // Example: FD-1001
    customer: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phone || "",
    },
    restaurant: { id: restaurantId },
    items,
    total,
    status: "pending",
    deliveryAddress,
    orderTime: new Date().toISOString(),
    estimatedDelivery: new Date(Date.now() + 45 * 60 * 1000).toISOString(), // 45 mins
    specialInstructions: specialInstructions || "",
    paymentMethod,
    driver: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  orders.push(newOrder);
  saveOrders(orders);

  res.status(201).json({ message: "Order placed successfully!", order: newOrder });

};

// 🟢 CUSTOMER: View own orders
exports.getCustomerOrders = (req, res) => {
  const orders = getOrders();
  const customerOrders = orders.filter((o) => o.customer.id === req.user.id);
  res.json(customerOrders);
};

// 🟠 OWNER: View orders for their restaurant(s)
exports.getRestaurantOrders = (req, res) => {
  const orders = getOrders();
  const restaurantOrders = orders.filter((o) => o.restaurant.id === parseInt(req.params.restaurantId));
  res.json(restaurantOrders);
};

// 🔵 ADMIN / DRIVER / OWNER: Update order status
exports.updateStatus = (req, res) => {
  const { id } = req.params;
  const { status, driver } = req.body;

  const validStatuses = ["pending", "preparing","prepared","delivering", "delivered"];
  const orders = getOrders();
  const order = orders.find((o) => o.id === id);
  if (!order) return res.status(404).json({ message: "Order not found" });

  // Restrict which roles can update which statuses
  const role = req.user.role;
  if (role === "owner" && ![ "preparing","prepared"].includes(status)) {
    return res.status(403).json({ message: "Owners can only mark orders as preparing and prepared ." });
  }
  if (role === "driver" && !["delivering", "delivered"].includes(status)) {
    return res.status(403).json({ message: "Drivers can only mark orders as delivering or delivered." });
  }

  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({
      message: `Invalid status. Valid statuses are: ${validStatuses.join(", ")}`
    });
  }

  order.status = status || order.status;
  if (driver) order.driver = driver;
  order.updatedAt = new Date().toISOString();

  saveOrders(orders);
  res.json({ message: "Order status updated successfully", order });
};

// 🔵 ADMIN: View all orders
exports.getAllOrders = (req, res) => {
  const orders = getOrders();
  res.json(orders);
};


// 🟢 DRIVER: Get all available orders to deliver
exports.getAvailableOrders = (req, res) => {
  const orders = getOrders();
  const availableOrders = orders.filter(
    (o) => o.status === "prepared" && !o.driver
  );
  res.json(availableOrders);
};

// 🟢 DRIVER: Accept an order to deliver
exports.acceptOrder = (req, res) => {
  const { id } = req.params;
  const orders = getOrders();
  const order = orders.find((o) => o.id === id);

  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "prepared")
    return res.status(400).json({ message: "Order not ready for delivery" });
  if (order.driver)
    return res.status(400).json({ message: "Order already assigned to a driver" });

  order.driver = {
    id: req.user.id,
    name: req.user.name,
    phone: req.user.phone || "",
  };
  order.status = "delivering";
  order.updatedAt = new Date().toISOString();

  saveOrders(orders);
  res.json({ message: "Order accepted successfully", order });
};
