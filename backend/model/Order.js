const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    items: [{
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        name: { type: String, required: true },
        image: { type: String, default: "" },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true }
    }],
    totalAmount: { type: Number, required: true },
    address: {
        fullName: { 
            type: String, 
            required: [true, "Full name is required"],
            match: [/^[a-zA-Z\s]+$/, "Name can only contain alphabets and spaces"]
        },
        phone: { 
            type: String, 
            required: [true, "Phone is required"],
            match: [/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian phone number"]
        },
        street: { type: String, required: true },
        city: { 
            type: String, 
            required: [true, "City is required"],
            match: [/^[a-zA-Z\s]+$/, "City can only contain alphabets and spaces"]
        },
        state: { type: String, required: true },
        postalCode: { 
            type: String, 
            required: [true, "Postal code is required"],
            match: [/^\d{6}$/, "Postal code must be exactly 6 digits"]
        },
        country: { 
            type: String, 
            required: true, 
            default: "India",
            enum: {
                values: ["India", "IN"],
                message: "We currently only ship to India"
            }
        }
    },
    paymentId: { type: String, default: "" },
    razorpayOrderId: { type: String, unique: true, sparse: true },
    paymentStatus: {
        type: String,
        enum: ["Pending", "Paid", "Failed"],
        default: "Pending"
    },
    paymentVerified: { type: Boolean, default: false },
    emailSent: { type: Boolean, default: false },
    status: {
        type: String,
        enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled", "Payment Failed"],
        default: "Pending"
    }
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);