const Order = require("../models/Order");
const User = require("../models/User");
const { sendEmail, sendWhatsApp } = require("../utils/notify");
const generateInvoice = require("../utils/invoice");

/* ================= CREATE ORDER ================= */
exports.createOrder = async (req, res) => {
  try {
    // 1️⃣ Create order first
    let order = await Order.create({
      userId: req.user._id,
      products: req.body.products,
      address: req.body.address,
      totalAmount: req.body.totalAmount,
      status: "Pending"
    });

    const user = await User.findById(req.user._id);

    // 2️⃣ Generate Invoice
    try {
      const invoiceUrl = await generateInvoice({
        ...order.toObject(),
        userId: user
      });

      order.invoice = invoiceUrl;
      await order.save();

      // reload updated order (important for frontend)
      order = await Order.findById(order._id);

    } catch (e) {
      console.log("⚠️ Invoice generation failed");
    }

    /* EMAIL */
    try {
      await sendEmail({
        to: user.email,
        subject: "🛒 Order Placed – AI Store",
        html: `
          <h3>Your order has been placed</h3>
          <p>Order ID: ${order._id}</p>
          <p>Status: Pending</p>
          <p>Total: ₹${order.totalAmount}</p>
        `
      });
    } catch {
      console.log("⚠️ Email failed (order placed)");
    }

    /* WHATSAPP */
    try {
      if (order.address?.phone) {
        await sendWhatsApp({
          to: order.address.phone,
          message: `🛒 Order Placed!\nID: ${order._id}\nStatus: Pending\nTotal: ₹${order.totalAmount}`
        });
      }
    } catch {
      console.log("⚠️ WhatsApp failed (order placed)");
    }

    // 3️⃣ Send updated order (with invoice)
    res.json({ message: "Order placed", order });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Order failed" });
  }
};


/* ================= USER ORDERS ================= */
exports.getMyOrders = async (req, res) => {
  const orders = await Order.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .lean(); // ✅ ensures invoice field always comes clean

  res.json(orders);
};

/* ================= ADMIN ORDERS ================= */
exports.getAllOrders = async (req, res) => {
  const orders = await Order.find()
    .populate("userId", "name email")
    .sort({ createdAt: -1 });

  res.json(orders);
};

/* ================= UPDATE STATUS ================= */
exports.updateOrderStatus = async (req, res) => {
  const { status, reason } = req.body;

  const order = await Order.findById(req.params.id)
    .populate("userId", "email name");

  if (!order) return res.status(404).json({ message: "Not found" });

  order.status = status;
  order.rejectReason = status === "Rejected" ? reason : "";
  await order.save();

  /* NOTIFY */
  if (status === "Accepted") {
    try {
      await sendEmail({
        to: order.userId.email,
        subject: "🎉 Order Accepted",
        html: `<p>Your order ${order._id} is accepted</p>`
      });

      if (order.address?.phone) {
        await sendWhatsApp({
          to: order.address.phone,
          message: `🎉 Order ${order._id} accepted`
        });
      }
    } catch {
      console.log("⚠️ Notify failed (accepted)");
    }
  }

  if (status === "Rejected") {
    try {
      await sendEmail({
        to: order.userId.email,
        subject: "❌ Order Rejected",
        html: `<p>Order rejected.<br/>Reason: ${reason}</p>`
      });

      if (order.address?.phone) {
        await sendWhatsApp({
          to: order.address.phone,
          message: `❌ Order rejected\nReason: ${reason}`
        });
      }
    } catch {
      console.log("⚠️ Notify failed (rejected)");
    }
  }

  res.json(order);
};
