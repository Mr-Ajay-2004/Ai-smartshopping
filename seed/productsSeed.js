const mongoose = require("mongoose");
require("dotenv").config();
const Product = require("../models/Product");

mongoose.connect(process.env.MONGO_URI);

const images = [
  "https://images.unsplash.com/photo-1520975916090-3105956dac38",
  "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
  "https://images.unsplash.com/photo-1602810318383-e386cc6c8d9b",
  "https://images.unsplash.com/photo-1542060748-10c28b62716f",
  "https://images.unsplash.com/photo-1503341455253-b2e723bb3dbb"
];

const brands = ["Nike", "Adidas", "Puma", "HRX", "Zara"];
const fits = ["Slim Fit", "Regular Fit", "Oversized"];
const materials = ["Cotton", "Linen", "Poly Cotton"];

const products = [];

for (let i = 1; i <= 50; i++) {
  let gender;
  let category;
  let sizes;

  if (i % 3 === 0) {
    gender = "MEN";
    category = "Shirt";
    sizes = ["S", "M", "L", "XL"];
  } else if (i % 3 === 1) {
    gender = "WOMEN";
    category = "Top";
    sizes = ["S", "M", "L"];
  } else {
    gender = "KIDS";
    category = "Kids Wear";
    sizes = ["2Y", "4Y", "6Y", "8Y"];
  }

  products.push({
    name: `${gender} Premium Wear ${i}`,
    brand: brands[i % brands.length],
    gender,
    category,

    description: `Premium quality ${gender.toLowerCase()} wear.`,
    material: materials[i % materials.length],
    fit: fits[i % fits.length],

    price: 1200 + i * 25,
    offerPrice: 900 + i * 20,

    sizes,
    colors: ["Black", "White", "Blue", "Green"],

    rating: Number((Math.random() * 2 + 3).toFixed(1)),
    reviewsCount: Math.floor(Math.random() * 500) + 50,

    stock: 25,
    image: images[i % images.length]
  });
}

(async () => {
  await Product.deleteMany();
  await Product.insertMany(products);
  console.log("✅ PRODUCTS SEEDED WITH GENDER (MEN / WOMEN / KIDS)");
  process.exit();
})();
