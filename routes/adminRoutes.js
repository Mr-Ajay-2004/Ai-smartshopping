const router = require("express").Router();
const bcrypt = require("bcryptjs");
const auth = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// 🔔 NOTIFICATION UTILS
const { sendEmail, sendWhatsApp } = require("../utils/notify");

/* ================= STATS (FOR GRAPHS) ================= */
router.get("/stats", auth, admin, async (req, res) => {
  try {
    const users = await User.countDocuments({ role: "user" });
    const products = await Product.countDocuments();
    const ordersTotal = await Order.countDocuments();

    const ordersAccepted = await Order.countDocuments({ status: "Accepted" });
    const ordersRejected = await Order.countDocuments({ status: "Rejected" });
    const ordersPending = await Order.countDocuments({
      $or: [{ status: "Pending" }, { status: { $exists: false } }]
    });

    /* 🔥 GENDER-WISE PRODUCT SPLIT */
    const genderAgg = await Product.aggregate([
      { $group: { _id: "$gender", count: { $sum: 1 } } }
    ]);

    const genderStats = { MEN: 0, WOMEN: 0, KIDS: 0 };
    genderAgg.forEach(g => {
      if (g._id) genderStats[g._id] = g.count;
    });

    res.json({
      users,
      products,
      orders: ordersTotal,
      orderStatus: {
        accepted: ordersAccepted,
        pending: ordersPending,
        rejected: ordersRejected
      },
      genderStats
    });
  } catch (err) {
    console.error("ADMIN STATS ERROR:", err);
    res.status(500).json({ message: "Failed to load stats" });
  }
});

/* ================= USERS ================= */

router.get("/users", auth, admin, async (req, res) => {
  const users = await User.find({ role: "user" })
    .select("name email _id createdAt");
  res.json(users);
});

router.post("/users", auth, admin, async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields required" });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hash,
      role: "user"
    });

    res.json(user);
  } catch (err) {
    console.error("ADD USER ERROR:", err);
    res.status(500).json({ message: "Failed to add user" });
  }
});

router.delete("/users/:id", auth, admin, async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ================= PRODUCTS ================= */

router.get("/products", auth, admin, async (req, res) => {
  const products = await Product.find();
  res.json(products);
});

router.post("/products", auth, admin, async (req, res) => {
  const product = await Product.create({
    name: req.body.name,
    brand: req.body.brand,
    gender: req.body.gender,
    category: req.body.category,
    description: req.body.description,
    material: req.body.material,
    fit: req.body.fit,
    price: req.body.price,
    offerPrice: req.body.offerPrice,
    sizes: req.body.sizes,
    colors: req.body.colors,
    stock: req.body.stock,
    image: req.body.image
  });

  res.json(product);
});

router.delete("/products/:id", auth, admin, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

/* ================= ORDERS ================= */

router.get("/orders", auth, admin, async (req, res) => {
  const orders = await Order.find()
    .populate("userId", "name email")
    .sort({ createdAt: -1 });
  res.json(orders);
});

/* ✅ APPROVE ORDER + NOTIFY */
/* ✅ APPROVE ORDER + NOTIFY */
router.put("/orders/:id/approve", auth, admin, async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("userId", "email name");

  if (!order) return res.status(404).json({ message: "Order not found" });

  order.status = "Accepted";
  order.rejectReason = "";
  await order.save();

  // 🔔 EMAIL
  await sendEmail({
    to: order.userId.email,
    subject: "Order Accepted 🎉",
    html: "🎉 Your order has been accepted and is being processed."
  });

  // 🔔 WHATSAPP
  await sendWhatsApp({
    to: order.address.phone,
    message: "🎉 Your order has been ACCEPTED and is being processed."
  });

  res.json(order);
});

/* ❌ REJECT ORDER + NOTIFY */
router.put("/orders/:id/reject", auth, admin, async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("userId", "email name");

  if (!order) return res.status(404).json({ message: "Order not found" });

  order.status = "Rejected";
  order.rejectReason = req.body.reason || "";
  await order.save();

  // 🔔 EMAIL
  await sendEmail({
    to: order.userId.email,
    subject: "Order Rejected ❌",
    html: `❌ Your order was rejected.<br/>Reason: ${order.rejectReason}`
  });

  // 🔔 WHATSAPP
  await sendWhatsApp({
    to: order.address.phone,
    message: `❌ Your order was REJECTED.\nReason: ${order.rejectReason}`
  });

  res.json(order);
});


/* ❌ REJECT ORDER + NOTIFY */
router.put("/orders/:id/reject", auth, admin, async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("userId", "email name");

  if (!order) return res.status(404).json({ message: "Order not found" });

  order.status = "Rejected";
  order.rejectReason = req.body.reason || "";
  await order.save();

  // 🔔 NOTIFY
  await sendEmail(
    order.userId.email,
    "Order Rejected ❌",
    `❌ Your order was rejected.\nReason: ${order.rejectReason}`
  );

  await sendWhatsApp(
    order.address.phone,
    `❌ Your order was REJECTED.\nReason: ${order.rejectReason}`
  );

  res.json(order);
});

module.exports = router;
