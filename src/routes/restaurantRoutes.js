
router.get("/menus/restaurant/:restaurantId", (req, res) => {
  try {
    const menu = getMenuItems().filter(i => i.restaurantId == req.params.restaurantId);
    res.json(menu);
  } catch (err) {
    console.error("Error reading menu:", err);
    res.status(500).json({ message: "Failed to load menu" });
  }
});



/**
 * @swagger
 * /menus/restaurant/{restaurantId}:
 *   get:
 *     summary: Get all menu items for a specific restaurant
 *     description: Returns the list of menu items associated with a restaurant ID.
 *     tags: [Menu]
 *     parameters:
 *       - in: path
 *         name: restaurantId
 *         required: true
 *         schema:
 *           type: integer
 *         description: The unique ID of the restaurant
 *     responses:
 *       200:
 *         description: List of menu items retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: integer
 *                   restaurantId:
 *                     type: integer
 *                   name:
 *                     type: string
 *                   price:
 *                     type: number
 *                   description:
 *                     type: string
 *       500:
 *         description: Failed to load menu data
 */