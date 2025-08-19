const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");
const router = express.Router();

const jwtMiddleware = require("../middleware/authMiddleware");
const { register, login, validateToken } = require("../controllers/authController");

console.log("✅ authRoutes loaded");

// Local auth
router.post("/login", login);
router.post("/register", register);
router.get("/validate", validateToken);
router.get("/me", jwtMiddleware, validateToken);

// 🔹 Google SSO: Start Login
router.get("/google",
  passport.authenticate("google", { scope: ["profile", "email"] })
);

// 🔹 Google SSO: Callback
router.get("/google/callback",
  passport.authenticate("google", { failureRedirect: `${process.env.FRONTEND_URL}/login`, session: false }),
  (req, res) => {
    const payload = {
      id: req.user._id,
      email: req.user.email,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "1d" });

    // Redirect to your frontend dashboard with JWT token as query param
    res.redirect(`${process.env.FRONTEND_URL}/dashboard?token=${token}`);
  }
);

module.exports = router;
