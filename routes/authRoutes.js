const router = require("express").Router();
const passport = require("passport");
const jwt = require("jsonwebtoken");
const auth = require("../middleware/authMiddleware");

const { signup, login } = require("../controllers/authController");

/* NORMAL */
router.post("/signup", signup);
router.post("/login", login);

/* GOOGLE */
router.get(
  "/google",
  passport.authenticate("google", {
    scope: ["profile", "email"]
  })
);

router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: "https://ai-smartshopping.onrender.com/login"
  }),
  (req, res) => {
    const token = jwt.sign(
      { id: req.user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.redirect(`https://ai-smartshopping.onrender.com/google-success?token=${token}`);
  }
);

/* 🔥 THIS WAS MISSING / BROKEN */
router.get("/me", auth, (req, res) => {
  res.json(req.user);
});

module.exports = router;
