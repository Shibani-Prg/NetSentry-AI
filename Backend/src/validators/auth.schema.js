
const { z } = require("zod");

// Login validation
const loginSchema = z.object({
  email: z.string()
    .trim()
    .email("Invalid email address")
    .max(255)
    .transform((email) => email.toLowerCase()),

  password: z.string()
    .min(1, "Password is required")
    .max(128),
});

// Public user signup validation
const userRegistrationSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100),

  email: z.string()
    .trim()
    .email("Invalid email address")
    .max(255)
    .transform((email) => email.toLowerCase()),

  password: z.string()
    .min(8, "Password must contain at least 8 characters")
    .max(128),
});

// Admin registration validation
const adminRegistrationSchema = z.object({
  name: z.string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(100),

  email: z.string()
    .trim()
    .email("Invalid email address")
    .max(255)
    .transform((email) => email.toLowerCase()),

  password: z.string()
    .min(8, "Password must contain at least 8 characters")
    .max(128),
});

module.exports = {
  loginSchema,
  userRegistrationSchema,
  adminRegistrationSchema,
};
