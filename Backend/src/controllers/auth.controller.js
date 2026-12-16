const jwt = require("jsonwebtoken");
const env = require("../config/env");

const {
  loginUser,
  registerUser,
} = require("../services/auth.service");

const pool = require("../db");

// Login for all account types
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    if (error.statusCode === 401) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    next(error);
  }
}

// Register a new ordinary user
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    const newUser = await registerUser({
      name,
      email,
      password,
    });

    return res.status(201).json({
      success: true,
      message: "Account created successfully",
      user: newUser,
    });
  } catch (error) {
    if (error.statusCode === 409 || error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    next(error);
  }
}

// Get currently authenticated user
async function getCurrentUser(req, res, next) {
  try {
    // Sandboxed Guest Session — return profile directly without querying DB
    if (req.user?.isGuest || req.user?.role === "guest") {
      return res.status(200).json({
        success: true,
        user: {
          id: "guest-sandbox",
          name: req.user.name || "Guest Evaluator",
          email: req.user.email || "guest@netsentry.sandbox",
          role: "guest",
          isGuest: true,
        },
      });
    }

    const result = await pool.query(
      `SELECT id, name, email, role
       FROM public.users
       WHERE id = $1 AND is_active = TRUE
       LIMIT 1`,
      [req.user.userId]
    );

    if (!result.rows.length) {
      return res.status(401).json({
        success: false,
        message: "User account is unavailable",
      });
    }

    return res.status(200).json({
      success: true,
      user: result.rows[0],
    });
  } catch (error) {
    next(error);
  }
}

// Start isolated 30-minute Guest Sandbox session
async function guestLogin(req, res, next) {
  try {
    const guestName =
      String(req.body?.name || "Guest Evaluator")
        .trim()
        .slice(0, 40) || "Guest Evaluator";

    const guestUser = {
      userId: "guest-sandbox",
      name: guestName,
      email: "guest@netsentry.sandbox",
      role: "guest",
      isGuest: true,
    };

    const token = jwt.sign(guestUser, env.JWT_SECRET, {
      expiresIn: "30m",
    });

    return res.status(200).json({
      success: true,
      token,
      user: guestUser,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  login,
  register,
  getCurrentUser,
  guestLogin,
};