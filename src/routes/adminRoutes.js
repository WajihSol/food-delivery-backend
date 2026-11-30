const express = require("express");
const multer = require("multer");
const authController = require("../controllers/authController");
const restaurantController = require("../controllers/restaurantController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();

// ==================== FILE UPLOAD (for owner/driver signup) ====================
const upload = multer({ dest: "uploads/" }); // ensure the 'uploads/' folder exists

// ==================== AUTHENTICATION ====================

/**
 * @swagger
 * /signup:
 *   post:
 *     summary: Register a new user (owner or driver)
 *     description: Creates a new user account and uploads an optional certificate file.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [customer, owner, driver]
 *               certificate:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: User successfully registered
 *       400:
 *         description: Invalid data
 */
router.post("/signup", upload.single("certificate"), authController.signup);

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Authenticate user and get token
 *     description: Logs in a user and returns a JWT token.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful, JWT returned
 *       401:
 *         description: Invalid credentials
 */
router.post("/login", authController.login);

// ==================== CUSTOMER ROUTES ====================

/**
 * @swagger
 * /restaurants:
 *   get:
 *     summary: Get all approved restaurants
 *     description: Returns a list of all approved restaurants available for customers.
 *     tags: [Restaurants - Customer]
 *     responses:
 *       200:
 *         description: List of approved restaurants
 */
router.get("/restaurants", restaurantController.getApproved);

/**
 * @swagger
 * /restaurants/search:
 *   get:
 *     summary: Search restaurants
 *     description: Search restaurants by name, location, or cuisine.
 *     tags: [Restaurants - Customer]
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Search keyword
 *     responses:
 *       200:
 *         description: Matching restaurants returned
 */
router.get("/restaurants/search", restaurantController.searchRestaurants);

/**
 * @swagger
 * /restaurants/{id}:
 *   get:
 *     summary: Get restaurant by ID
 *     description: Returns restaurant details for the given ID.
 *     tags: [Restaurants - Customer]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Restaurant ID
 *     responses:
 *       200:
 *         description: Restaurant details
 *       404:
 *         description: Restaurant not found
 */
router.get("/restaurants/:id", restaurantController.getById);

// ==================== OWNER ROUTES ====================

/**
 * @swagger
 * /restaurants:
 *   post:
 *     summary: Create a new restaurant (Owner only)
 *     description: Allows an owner to add a new restaurant.
 *     tags: [Restaurants - Owner]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               address:
 *                 type: string
 *               cuisine:
 *                 type: string
 *     responses:
 *       201:
 *         description: Restaurant created successfully
 *       401:
 *         description: Unauthorized
 */
router.post("/restaurants", verifyToken, requireRole("owner"), restaurantController.create);

/**
 * @swagger
 * /restaurants/owner:
 *   get:
 *     summary: Get restaurants owned by the logged-in owner
 *     description: Returns all restaurants created by the authenticated owner.
 *     tags: [Restaurants - Owner]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of restaurants owned by user
 */
router.get("/restaurants/owner", verifyToken, requireRole("owner"), restaurantController.getOwnerRestaurants);

/**
 * @swagger
 * /restaurants/{id}:
 *   put:
 *     summary: Update a restaurant (Owner only)
 *     description: Allows the restaurant owner to update details of their restaurant.
 *     tags: [Restaurants - Owner]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               address:
 *                 type: string
 *               cuisine:
 *                 type: string
 *     responses:
 *       200:
 *         description: Restaurant updated successfully
 *       403:
 *         description: Not allowed to update this restaurant
 */
router.put("/restaurants/:id", verifyToken, requireRole("owner"), restaurantController.update);

/**
 * @swagger
 * /restaurants/{id}:
 *   delete:
 *     summary: Delete a restaurant (Owner only)
 *     description: Allows an owner to delete one of their restaurants.
 *     tags: [Restaurants - Owner]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Restaurant deleted successfully
 */
router.delete("/restaurants/:id", verifyToken, requireRole("owner"), restaurantController.delete);

// ==================== ADMIN ROUTES ====================

/**
 * @swagger
 * /restaurants/pending:
 *   get:
 *     summary: Get all pending restaurants (Admin only)
 *     description: Returns restaurants awaiting admin approval.
 *     tags: [Restaurants - Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending restaurants
 */
router.get("/restaurants/pending", verifyToken, requireRole("admin"), restaurantController.getPending);

/**
 * @swagger
 * /restaurants/validate/{id}:
 *   put:
 *     summary: Validate a restaurant (Admin only)
 *     description: Approves a restaurant by its ID.
 *     tags: [Restaurants - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Restaurant validated successfully
 */
router.put("/restaurants/validate/:id", verifyToken, requireRole("admin"), restaurantController.validate);

// ==================== USER VALIDATION (ADMIN ONLY) ====================

/**
 * @swagger
 * /users/pending:
 *   get:
 *     summary: Get all pending users (Admin only)
 *     description: Returns users awaiting validation.
 *     tags: [Users - Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of pending users
 */
router.get("/users/pending", verifyToken, requireRole("admin"), authController.getPendingUsers);

/**
 * @swagger
 * /users/validate/{id}:
 *   put:
 *     summary: Validate a user (Admin only)
 *     description: Approves a user account.
 *     tags: [Users - Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User validated successfully
 */
router.put("/users/validate/:id", verifyToken, requireRole("admin"), authController.validateUser);

module.exports = router;
