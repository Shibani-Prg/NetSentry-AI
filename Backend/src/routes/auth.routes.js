const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  login,
  register,
  getCurrentUser,
  guestLogin,
} = require("../controllers/auth.controller");

const authenticateToken = require("../middleware/auth.middleware");

const {
  loginSchema,
  userRegistrationSchema,
} = require("../validators/auth.schema");

const router = express.Router();

// Login rate limiter
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

// Signup rate limiter
const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many signup attempts. Please try again later.",
  },
});

// Reusable validation middleware
function validateRequest(schema) {
  return (req, res, next) => {
    const validation = schema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request details",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req.body = validation.data;
    next();
  };
}

// Public signup
router.post(
  "/signup",
  signupLimiter,
  validateRequest(userRegistrationSchema),
  register
);

// Public login
router.post(
  "/login",
  loginLimiter,
  validateRequest(loginSchema),
  login
);

// Public sandboxed guest login
router.post("/guest-login", loginLimiter, guestLogin);

// Authenticated user profile
router.get(
  "/me",
  authenticateToken,
  getCurrentUser
);

module.exports = router;