const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    products: [
      {
        productId: mongoose.Schema.Types.ObjectId,
        size: String,
        color: String,
        qty: Number
      }
    ],

    address: {
      name: String,
      phone: String,
      line1: String,
      city: String,
      pincode: String
    },

    totalAmount: Number,

    status: {
      type: String,
      default: "Pending"
    },

    rejectReason: {
      type: String,
      default: ""
    },
    invoice: { type: String },

  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
