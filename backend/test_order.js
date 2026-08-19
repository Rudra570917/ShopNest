const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('./model/User');
const dotenv = require('dotenv');

dotenv.config();

async function testOrder() {
  await mongoose.connect(process.env.MONGO_URI);
  
  try {
    const user = await User.findOne({ isVerified: true });
    if (!user) {
      console.log("No verified user found. Please register and verify a user manually first.");
      process.exit(1);
    }
    
    console.log("Found user:", user.email);
    
    // Generate token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "30d" });
    
    const orderData = {
      items: [
        {
          productId: "647ef392ffc98288289f9805", // Dummy ID
          name: "Test Product",
          quantity: 2,
          price: 50.00
        }
      ],
      totalAmount: 100.00,
      address: {
        fullName: "Test User",
        street: "123 Main St",
        city: "New York",
        postalCode: "10001",
        country: "USA"
      },
      paymentId: "PAY_BYPASS_12345"
    };

    console.log("Placing order via HTTP...");
    const orderRes = await axios.post("http://localhost:5000/api/orders", orderData, {
      headers: { Authorization: `Bearer ${token}` }
    });

    console.log("Order successful!", orderRes.data);
  } catch (error) {
    console.error("Order API Failed:", error.response?.data || error.message);
  }
  
  process.exit(0);
}

testOrder();
