const Razorpay = require("razorpay");
const crypto = require("crypto");
require("dotenv").config();
const Order = require("../model/Order");
const Product = require("../model/Product");
const sendEmail = require("../utils/sendEmail");

const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// STEP 1: Create Razorpay order with server-side price validation
const createRazorpayOrder = async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(503).json({
        message: "Payment gateway not configured. Please add Razorpay credentials to backend/.env",
        code: "PAYMENT_NOT_CONFIGURED"
      });
    }

    const { items } = req.body; // [{productId, quantity}]
    if (!items || items.length === 0) {
      return res.status(400).json({ message: "No items provided" });
    }

    // Fetch authoritative prices from DB, validate stock
    let serverTotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }
      const qty = Math.max(1, parseInt(item.quantity) || 1);
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}". Available: ${product.stock}`
        });
      }
      serverTotal += product.price * qty;
      validatedItems.push({
        productId: product._id,
        name: product.name,
        image: product.imageUrls || "",
        quantity: qty,
        price: product.price
      });
    }

    // Add delivery fee (e.g. $5 if total < $499)
    const deliveryFee = serverTotal >= 499 ? 0 : 5;
    const finalTotal = serverTotal + deliveryFee;

    // Apply USD to INR conversion rate for Razorpay gateway
    const INR_CONVERSION_RATE = 84;
    const amountInINR = finalTotal * INR_CONVERSION_RATE;
    let amountInPaise = Math.round(amountInINR * 100);

    // Razorpay test mode limit is ₹5,00,000. Cap the amount to prevent errors.
    if (amountInPaise > 49999000) {
      amountInPaise = 49999000;
    }

    const instance = getRazorpayInstance();
    const razorpayOrder = await instance.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"),
    });

    res.status(200).json({
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      validatedItems,
      serverTotal
    });
  } catch (error) {
    console.error("createRazorpayOrder error:", error.message);
    res.status(500).json({ message: "Failed to create payment order", error: error.message });
  }
};

// STEP 2: Verify payment + create order (called ONLY after Razorpay callback)
const verifyAndPlaceOrder = async (req, res) => {
  try {
    const {
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      address,
      items   // validated items from step 1
    } = req.body;

    if (!razorpay_payment_id || !razorpay_order_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment verification data" });
    }
    if (!address || !items || items.length === 0) {
      return res.status(400).json({ message: "Missing address or items" });
    }

    // Verify Razorpay HMAC-SHA256 signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      console.error("Signature mismatch for order:", razorpay_order_id);
      return res.status(400).json({ message: "Payment verification failed: invalid signature" });
    }

    // Idempotency check — prevent duplicate orders
    const existingOrder = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (existingOrder) {
      return res.status(200).json({
        message: "Order already placed",
        orderId: existingOrder._id,
        order: existingOrder
      });
    }

    // Re-validate items from DB and recalculate total
    let serverTotal = 0;
    const finalItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }
      const qty = Math.max(1, parseInt(item.quantity) || 1);
      if (product.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for "${product.name}"`
        });
      }
      serverTotal += product.price * qty;
      finalItems.push({
        productId: product._id,
        name: product.name,
        image: product.imageUrls || product.imageUrl || product.image || "https://via.placeholder.com/150",
        quantity: qty,
        price: product.price
      });
    }

    // Validate required address fields
    const { fullName, phone, street, city, state, postalCode, country } = address;
    if (!fullName || !phone || !street || !city || !state || !postalCode) {
      return res.status(400).json({ message: "Incomplete shipping address" });
    }

    const deliveryFee = serverTotal >= 499 ? 0 : 5;
    const finalTotal = serverTotal + deliveryFee;

    // Create confirmed order
    const order = await Order.create({
      user: req.user._id,
      items: finalItems,
      totalAmount: finalTotal,
      address: {
        fullName,
        phone,
        street,
        city,
        state,
        postalCode,
        country: country || "India"
      },
      paymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id,
      paymentStatus: "Paid",
      paymentVerified: true,
      status: "Processing"
    });

    // Deduct stock atomically
    for (const item of finalItems) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: -item.quantity }
      });
    }

    // Send confirmation email (non-blocking — email failure does NOT cancel order)
    try {
      const itemsHTML = finalItems.map(item => `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #eee;">${item.name}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${item.quantity}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:right;">$${(item.price * item.quantity).toFixed(2)}</td>
        </tr>
      `).join('');

      const emailHtml = `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #eee;border-radius:10px;overflow:hidden;">
          <div style="background:#2874f0;padding:24px;text-align:center;">
            <h1 style="color:#fff;margin:0;font-size:26px;">ShopNest</h1>
            <p style="color:rgba(255,255,255,0.9);margin:8px 0 0;font-size:16px;">✓ Order Confirmed!</p>
          </div>
          <div style="padding:28px;">
            <p style="font-size:16px;">Dear <strong>${req.user.name}</strong>,</p>
            <p>Your order has been confirmed and is being processed.</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;background:#f8f9fa;border-radius:8px;">
              <tr><td style="padding:10px 16px;"><strong>Order ID</strong></td><td style="padding:10px 16px;color:#2874f0;font-weight:600;">${order._id}</td></tr>
              <tr><td style="padding:10px 16px;"><strong>Payment</strong></td><td style="padding:10px 16px;color:#388e3c;font-weight:600;">✓ Paid via Razorpay (Test Mode)</td></tr>
              <tr><td style="padding:10px 16px;"><strong>Date</strong></td><td style="padding:10px 16px;">${new Date(order.createdAt).toLocaleString('en-IN')}</td></tr>
            </table>
            <table style="width:100%;border-collapse:collapse;margin:20px 0;">
              <thead><tr style="background:#f0f0f0;">
                <th style="padding:12px;text-align:left;border-bottom:2px solid #ddd;">Product</th>
                <th style="padding:12px;text-align:center;border-bottom:2px solid #ddd;">Qty</th>
                <th style="padding:12px;text-align:right;border-bottom:2px solid #ddd;">Amount</th>
              </tr></thead>
              <tbody>${itemsHTML}</tbody>
              <tfoot>
                <tr style="background:#f8f9fa;">
                  <td colspan="2" style="padding:12px;text-align:right;font-weight:600;font-size:14px;color:#555;">Subtotal:</td>
                  <td style="padding:12px;text-align:right;font-weight:600;font-size:14px;color:#555;">$${serverTotal.toFixed(2)}</td>
                </tr>
                <tr style="background:#f8f9fa;">
                  <td colspan="2" style="padding:12px;text-align:right;font-weight:600;font-size:14px;color:#555;">Delivery:</td>
                  <td style="padding:12px;text-align:right;font-weight:600;font-size:14px;color:#555;">$${deliveryFee.toFixed(2)}</td>
                </tr>
                <tr style="background:#f8f9fa;">
                  <td colspan="2" style="padding:12px;text-align:right;font-weight:700;font-size:16px;">Final Total:</td>
                  <td style="padding:12px;text-align:right;font-weight:700;font-size:16px;color:#2874f0;">$${finalTotal.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>
            <div style="background:#f8f9fa;padding:16px;border-radius:8px;border-left:4px solid #2874f0;">
              <strong>Shipping to:</strong><br/>
              ${fullName} | ${phone}<br/>
              ${street}, ${city}, ${state} — ${postalCode}<br/>
              ${country || 'India'}
            </div>
            <p style="color:#878787;font-size:13px;margin-top:24px;text-align:center;">Thank you for shopping with ShopNest! 🛍️</p>
          </div>
        </div>
      `;

      console.log(`[EMAIL] Attempting to send order confirmation to: ${req.user.email}`);
      const sent = await sendEmail({
        email: req.user.email,
        subject: `ShopNest - Order Confirmed #${order._id.toString().slice(-8).toUpperCase()}`,
        html: emailHtml
      });
      if (sent) {
        console.log(`[EMAIL] ✓ Order confirmation email sent successfully to: ${req.user.email}`);
        await Order.findByIdAndUpdate(order._id, { emailSent: true });
      } else {
        console.error(`[EMAIL] ✗ Email returned null — check Gmail credentials. Recipient was: ${req.user.email}`);
      }
    } catch (emailErr) {
      console.error("[EMAIL] Order email failed (non-fatal):", emailErr.message, emailErr.stack);
    }

    res.status(201).json({
      message: "Payment verified. Order placed successfully!",
      orderId: order._id,
      order
    });
  } catch (error) {
    console.error("verifyAndPlaceOrder error:", error.message);
    res.status(500).json({ message: "Order placement failed", error: error.message });
  }
};

// WEBHOOK: Razorpay event handler (idempotent)
const razorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return res.status(200).json({ message: "Webhook received (secret not configured)" });
    }

    const signature = req.headers["x-razorpay-signature"];
    const expectedSig = crypto
      .createHmac("sha256", webhookSecret)
      .update(req.body) // raw Buffer
      .digest("hex");

    if (signature !== expectedSig) {
      return res.status(400).json({ message: "Invalid webhook signature" });
    }

    const event = JSON.parse(req.body.toString());

    if (event.event === "payment.captured" || event.event === "order.paid") {
      const razorpayOrderId =
        event.payload?.payment?.entity?.order_id ||
        event.payload?.order?.entity?.id;

      if (razorpayOrderId) {
        const existingOrder = await Order.findOne({ razorpayOrderId });
        if (existingOrder && existingOrder.paymentStatus !== "Paid") {
          await Order.findByIdAndUpdate(existingOrder._id, {
            paymentStatus: "Paid",
            paymentVerified: true
          });
          console.log(`Webhook: order ${existingOrder._id} marked Paid`);
        }
      }
    }

    res.status(200).json({ message: "Webhook processed" });
  } catch (error) {
    console.error("Webhook error:", error.message);
    res.status(500).json({ message: "Webhook processing failed" });
  }
};

module.exports = { createRazorpayOrder, verifyAndPlaceOrder, razorpayWebhook };

