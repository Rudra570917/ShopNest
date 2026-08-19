const mongoose = require('mongoose');
const Order = require('./model/Order');
const dotenv = require('dotenv');

dotenv.config();

async function testDB() {
  await mongoose.connect(process.env.MONGO_URI);
  
  try {
    const dummyOrder = {
      user: new mongoose.Types.ObjectId(), // Fake user ID
      items: [
        {
          productId: new mongoose.Types.ObjectId(), // Fake product ID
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

    const order = await Order.create(dummyOrder);
    console.log("Order created successfully!", order._id);
  } catch (error) {
    console.error("Mongoose Error:", error.message);
  }
  
  process.exit(0);
}

testDB();
