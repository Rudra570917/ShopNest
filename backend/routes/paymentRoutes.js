const express = require("express");
const { createRazorpayOrder, verifyAndPlaceOrder, razorpayWebhook } = require("../controller/paymentController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

// Protected: requires login
router.post("/order", protect, createRazorpayOrder);
router.post("/verify", protect, verifyAndPlaceOrder);

// Webhook: uses raw body (must be before express.json() parser for this route)
router.post("/webhook", razorpayWebhook);

module.exports = router;