const fs = require("fs");
const path = require("path");

const menuFilePath = path.join(__dirname, "../data/menu-items.json");

const getMenuItems = () => JSON.parse(fs.readFileSync(menuFilePath, "utf8"));

// 🟢 CUSTOMER: Get menu for a restaurant
exports.getRestaurantMenu = (req, res) => {
    try {
        const menu = getMenuItems().filter(i => i.restaurantId == req.params.restaurantId);
        res.json(menu);
    } catch (err) {
        console.error("Error reading menu:", err);
        res.status(500).json({ message: "Failed to load menu" });
    }
};
