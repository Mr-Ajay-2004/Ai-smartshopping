const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: String,

    gender: {
      type: String,
      enum: ["MEN", "WOMEN", "KIDS"],
      required: true
    },

    category: String,
    description: String,
    material: String,
    fit: String,

    price: Number,
    offerPrice: Number,

    sizes: [String],
    colors: [String],

    rating: Number,
    reviewsCount: Number,

    stock: Number,
    image: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
