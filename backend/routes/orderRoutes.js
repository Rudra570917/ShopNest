const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");
const { getOrders, myOrders, updateOrderStatus } = require("../controller/orderController");
const router = express.Router();

// Admin: get all orders
router.route("/").get(protect, admin, getOrders);
// Admin: update order status
router.route("/:id/status").put(protect, admin, updateOrderStatus);
// User: get own orders
router.route("/myorders").get(protect, myOrders);

module.exports = router;