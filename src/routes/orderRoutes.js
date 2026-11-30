const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const menuController = require("../controllers/menuController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const fs = require("fs");
const path = require("path");

const menuFilePath = path.join(__dirname, "../data/menuItems.json");
const getMenuItems = () => JSON.parse(fs.readFileSync(menuFilePath, "utf8"));

/**
 * @swagger
 * tags:
 *   name: Orders
 *   description: Order management for customers, owners, drivers, and admin
 */

/**
 * @swagger
 * /orders:
 *   post:
 *     summary: Place a new order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               restaurantId:
 *                 type: integer
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     itemId:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Invalid input
 */
router.post("/orders", verifyToken, requireRole("customer"), orderController.placeOrder);

/**
 * @swagger
 * /orders/customer:
 *   get:
 *     summary: Get all orders placed by the logged-in customer
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of customer's orders
 */
router.get("/orders/customer", verifyToken, requireRole("customer"), orderController.getCustomerOrders);

/**
 * @swagger
 * /orders/restaurant/{restaurantId}:
 *   get:
 *     summary: Get all orders for a specific restaurant (owner only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: restaurantId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Restaurant ID
 *     responses:
 *       200:
 *         description: List of restaurant orders
 */
router.get("/orders/restaurant/:restaurantId", verifyToken, requireRole("owner"), orderController.getRestaurantOrders);

/**
 * @swagger
 * /orders/{id}/status:
 *   put:
 *     summary: Update order status (admin/driver/owner)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Order ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 example: delivered
 *     responses:
 *       200:
 *         description: Order status updated successfully
 */
router.put("/orders/:id/status", verifyToken, requireRole("admin", "driver", "owner"), orderController.updateStatus);

/**
 * @swagger
 * /orders:
 *   get:
 *     summary: Get all orders (admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all orders
 */
router.get("/orders", verifyToken, requireRole("admin"), orderController.getAllOrders);

/**
 * @swagger
 * /orders/available:
 *   get:
 *     summary: Get available orders for drivers
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of available orders
 */
router.get("/orders/available", verifyToken, requireRole("driver"), orderController.getAvailableOrders);

/**
 * @swagger
 * /orders/{id}/accept:
 *   put:
 *     summary: Accept an order (driver)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: integer
 *         required: true
 *         description: Order ID
 *     responses:
 *       200:
 *         description: Order accepted successfully
 */
router.put("/orders/:id/accept", verifyToken, requireRole("driver"), orderController.acceptOrder);

/**
 * @swagger
 * tags:
 *   name: Menu
 *   description: Restaurant menu management
 */

/**
 * @swagger
 * /menus/restaurant/{restaurantId}:
 *   get:
 *     summary: Get menu items for a restaurant
 *     tags: [Menu]
 *     parameters:
 *       - in: path
 *         name: restaurantId
 *         schema:
 *           type: integer
 *         required: true
 *         description: Restaurant ID
 *     responses:
 *       200:
 *         description: List of menu items
 *       500:
 *         description: Failed to load menu
 */
router.get("/menus/restaurant/:restaurantId", (req, res) => {
  try {
    const menu = getMenuItems().filter(i => i.restaurantId == req.params.restaurantId);
    res.json(menu);
  } catch (err) {
    console.error("Error reading menu:", err);
    res.status(500).json({ message: "Failed to load menu" });
  }
});

module.exports = router;
