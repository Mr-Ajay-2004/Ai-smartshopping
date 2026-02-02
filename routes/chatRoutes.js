const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const OpenAI = require("openai");
const Product = require("../models/Product");
const multer = require("multer");

const upload = multer({ storage: multer.memoryStorage() });

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});
router.post("/", auth, async (req, res) => {
  try {
    const userMessage = req.body.message.toLowerCase();

    // 🔥 GET PRODUCTS FROM DB
    const products = await Product.find().limit(5);

    let reply = "I couldn't find matching products.";

    // SIMPLE SMART MATCH (shirt / pant / tshirt)
    const matched = products.filter(p =>
      userMessage.includes(p.category?.toLowerCase()) ||
      userMessage.includes(p.name.toLowerCase())
    );

    if (matched.length > 0) {
      reply = "I found some products for you:\n";

      matched.forEach(p => {
        reply += `• ${p.name} – ₹${p.offerPrice} [product:${p._id}]\n`;
      });
    } else {
      reply =
        "Please check our products page to explore available items.";
    }

    res.json({ reply });

  } catch (err) {
    console.error("CHAT ERROR:", err);
    res.json({
      reply: "AI service is temporarily unavailable."
    });
  }
});

router.post("/image", auth, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({ reply: "No image received" });
    }

    // Convert image buffer to base64 DATA URL
    const base64 = req.file.buffer.toString("base64");
    const mimeType = req.file.mimetype; // image/jpeg, image/png
    const dataUrl = `data:${mimeType};base64,${base64}`;

    const response = await client.responses.create({
      model: "gpt-4o-mini",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: "Describe the clothing item in this image (type, color, style)."
            },
            {
              type: "input_image",
              image_url: dataUrl   // ✅ CORRECT PARAM
            }
          ]
        }
      ]
    });

    const description =
      response.output?.[0]?.content?.[0]?.text ||
      "I can see a clothing item.";

    res.json({
      reply: `I see: ${description}`
    });

  } catch (err) {
    console.error("IMAGE AI ERROR:", err.message);
    res.json({
      reply: "Unable to analyze image right now."
    });
  }
});



module.exports = router;
