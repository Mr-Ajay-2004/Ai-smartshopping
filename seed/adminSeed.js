const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("../models/User");

mongoose.connect(process.env.MONGO_URI);

(async () => {
  const email = "ajaysuriyakumar@gmail.com";

  const exists = await User.findOne({ email });
  if (exists) {
    console.log("Admin already exists");
    process.exit();
  }

  const hashed = await bcrypt.hash("Ajay@2004", 10);

  await User.create({
    name: "Ajay",
    email,
    password: hashed,
    role: "admin"
  });

  console.log("✅ Admin user created");
  process.exit();
})();
