const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

/* ===== DASHBOARD STATS ===== */
exports.getStats = async (req, res) => {
  try {
    const users = await User.countDocuments();
    const products = await Product.countDocuments();
    const orders = await Order.countDocuments();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = await Order.countDocuments({
      createdAt: { $gte: today }
    });

    // order status split
    const approved = await Order.countDocuments({ status: "Accepted" });
    const rejected = await Order.countDocuments({ status: "Rejected" });
    const pending = await Order.countDocuments({ status: "Pending" });

    res.json({
      users,
      products,
      orders,
      todayOrders,
      approved,
      rejected,
      pending
    });
  } catch (err) {
    res.status(500).json({ message: "Admin stats error" });
  }
};

/* ===== USERS ===== */
exports.getUsers = async (req, res) => {
  const users = await User.find({ role: "user" });
  res.json(users);
};

exports.deleteUser = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
};

/* ===== PRODUCTS ===== */
exports.getProducts = async (req, res) => {
  const products = await Product.find();
  res.json(products);
};

exports.deleteProduct = async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ message: "Product deleted" });
};

/* ===== ORDERS ===== */
exports.getOrders = async (req, res) => {
  const orders = await Order.find().populate("userId");
  res.json(orders);
};

exports.approveOrder = async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, { status: "Accepted" });
  res.json({ message: "Order approved" });
};

exports.rejectOrder = async (req, res) => {
  await Order.findByIdAndUpdate(req.params.id, {
    status: "Rejected",
    rejectReason: req.body.reason
  });
  res.json({ message: "Order rejected" });
};
