const Order = require("../model/Order");
const User = require("../model/User");
const Product = require("../model/Product");

const getAdminStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments({});
    const totalUsers = await User.countDocuments({});
    const totalProducts = await Product.countDocuments({});

    // Only count revenue from PAID & verified orders
    // Cancelled / Payment Failed orders must NOT be counted
    const paidOrders = await Order.find({
      paymentStatus: "Paid",
      paymentVerified: true,
      status: { $nin: ["Cancelled", "Payment Failed"] }
    });

    const totalRevenue = paidOrders.reduce(
      (acc, order) => acc + (order.totalAmount || 0),
      0
    );

    // Orders by status breakdown
    const ordersByStatus = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } }
    ]);

    // Revenue per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const revenueByMonth = await Order.aggregate([
      {
        $match: {
          paymentStatus: "Paid",
          paymentVerified: true,
          createdAt: { $gte: sixMonthsAgo },
          status: { $nin: ["Cancelled", "Payment Failed"] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" }
          },
          revenue: { $sum: "$totalAmount" },
          orders: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Recent 5 orders for the dashboard feed
    const recentOrders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name email");

    res.status(200).json({
      totalOrders,
      totalUsers,
      totalProducts,
      totalRevenue,
      paidOrdersCount: paidOrders.length,
      ordersByStatus,
      revenueByMonth,
      recentOrders
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ message: "Error fetching admin stats", error });
  }
};

module.exports = { getAdminStats };