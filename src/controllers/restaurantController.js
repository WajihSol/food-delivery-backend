const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "../data/restaurants.json");

// Utility to read and write JSON
const getRestaurants = () => JSON.parse(fs.readFileSync(filePath, "utf8"));
const saveRestaurants = (data) =>
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

// 🟢 CUSTOMER: Get approved restaurants (with optional filters)
exports.getApproved = (req, res) => {
    let restaurants = getRestaurants().filter(
      (r) => r.status === "approved" || r.status === "active"
    );
  
    // Filters
    const { cuisine, rating, deliveryTime } = req.query;
  
    if (cuisine) {
      restaurants = restaurants.filter(
        (r) => r.cuisine.toLowerCase() === cuisine.toLowerCase()
      );
    }
  
    if (rating) {
      const ratingNum = parseFloat(rating);
      restaurants = restaurants.filter((r) => r.rating >= ratingNum);
    }
  
    if (deliveryTime) {
      
      restaurants = restaurants.filter((r) => r.deliveryTime.includes(deliveryTime));
    }
  
    res.json(restaurants);
  };
  

// 🟠 OWNER: Create restaurant (default pending)
exports.create = (req, res) => {
  const restaurants = getRestaurants();
  const { name, cuisine, address, phone, email, description } = req.body;

  if (!name || !cuisine) {
    return res.status(400).json({ message: "Name and cuisine are required." });
  }

  const newRestaurant = {
    id: restaurants.length + 1,
    ownerId: req.user.id, // Link restaurant to owner
    name,
    cuisine,
    address: address || "",
    phone: phone || "",
    email: email || "",
    description: description || "",
    status: "pending",
    createdAt: new Date().toISOString(),
  };

  restaurants.push(newRestaurant);
  saveRestaurants(restaurants);

  res.status(201).json({
    message: "Restaurant added and awaiting admin approval.",
    restaurant: newRestaurant,
  });
};

// 🟡 OWNER: Get owner restaurants
exports.getOwnerRestaurants = (req, res) => {
  const restaurants = getRestaurants();
  const ownerRestaurants = restaurants.filter((r) => r.ownerId === req.user.id);
  res.json(ownerRestaurants);
};

// 🟡 OWNER: Update restaurant
exports.update = (req, res) => {
  const { id } = req.params;
  const restaurants = getRestaurants();
  const restaurant = restaurants.find((r) => r.id == id);

  if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
  if (restaurant.ownerId !== req.user.id)
    return res.status(403).json({ message: "Forbidden" });

  const { name, cuisine, address, phone, email, description } = req.body;
  if (name) restaurant.name = name;
  if (cuisine) restaurant.cuisine = cuisine;
  if (address) restaurant.address = address;
  if (phone) restaurant.phone = phone;
  if (email) restaurant.email = email;
  if (description) restaurant.description = description;

  saveRestaurants(restaurants);
  res.json({ message: "Restaurant updated successfully", restaurant });
};

// 🟡 OWNER: Delete restaurant
exports.delete = (req, res) => {
  const { id } = req.params;
  const restaurants = getRestaurants();
  const index = restaurants.findIndex((r) => r.id == id);

  if (index === -1) return res.status(404).json({ message: "Restaurant not found" });
  if (restaurants[index].ownerId !== req.user.id)
    return res.status(403).json({ message: "Forbidden" });

  const deleted = restaurants.splice(index, 1)[0];
  saveRestaurants(restaurants);
  res.json({ message: "Restaurant deleted successfully", restaurant: deleted });
};

// 🔵 ADMIN: View pending restaurants
exports.getPending = (req, res) => {
  const restaurants = getRestaurants();
  const pending = restaurants.filter((r) => r.status === "pending");
  res.json(pending);
};

// 🟣 ADMIN: Approve a pending restaurant
exports.validate = (req, res) => {
  const { id } = req.params;
  const restaurants = getRestaurants();
  const restaurant = restaurants.find((r) => r.id == id);

  if (!restaurant) {
    return res.status(404).json({ message: "Restaurant not found" });
  }

  restaurant.status = "approved";
  saveRestaurants(restaurants);

  res.json({ message: "Restaurant validated successfully!", restaurant });
};
// 🟢 CUSTOMER: View single restaurant details
exports.getById = (req, res) => {
    const { id } = req.params;
    const restaurants = getRestaurants();
    const restaurant = restaurants.find((r) => r.id == id);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    res.json(restaurant);
  };
  
  // 🟢 CUSTOMER: Search / filter restaurants
  exports.searchRestaurants = (req, res) => {
    let restaurants = getRestaurants();
    restaurants = restaurants.filter((r) => r.status === "approved" || r.status === "active");
  
    const { cuisine, minRating, deliveryTime } = req.query;
  
    if (cuisine) {
      restaurants = restaurants.filter((r) =>
        r.cuisine.toLowerCase().includes(cuisine.toLowerCase())
      );
    }
  
    if (minRating) {
      restaurants = restaurants.filter((r) => r.rating >= parseFloat(minRating));
    }
  
    if (deliveryTime) {
      restaurants = restaurants.filter((r) => r.deliveryTime.includes(deliveryTime));
    }
  
    res.json(restaurants);
  };
  