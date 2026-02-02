const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const connectDB = require("./config/db");
const passport = require("passport");

// CONNECT DB
connectDB();

// INIT APP
const app = express();

// MIDDLEWARES
// 🔥 CORS UPDATE: localhost-ku bathila ippo Netlify URL-ah whitelist panniyachu
app.use(cors({
  origin: ["https://ai-smartshooping.netlify.app", "http://localhost:5173"], // Production + Development renduமே allow pannum
  credentials: true
}));

app.use(express.json());

// Serve static folders (Invoices/Public assets)
// Render maari cloud platforms-la path issues varaama irukka intha setup correct-ah irukum
app.use("/invoices", express.static(path.join(__dirname, "public/invoices")));

// PASSPORT
require("./config/passport");
app.use(passport.initialize());

// ROUTES
app.use("/auth", require("./routes/authRoutes"));         // 🔥 GOOGLE + LOGIN
app.use("/api/auth", require("./routes/authRoutes"));    // 🔥 NORMAL LOGIN (BACKWARD SAFE)

app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/ai", require("./routes/aiRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));

// HEALTH CHECK (Render-la server thidiernu sleep aagama irukka ithu useful-ah irukum)
app.get("/", (req, res) => {
  res.send("Luxe AI Backend is Live and Running...");
});

// START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});