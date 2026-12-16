
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = require("../db");
const env = require("../config/env");

function generateToken(user) {
  if (!env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign(
    { userId: user.id, role: user.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

async function loginUser(email, password) {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query(
    `SELECT id, name, email, password_hash, role, is_active
     FROM public.users
     WHERE LOWER(email) = $1
     LIMIT 1`,
    [normalizedEmail]
  );

  const user = result.rows[0];

  if (!user || !user.is_active) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw Object.assign(new Error("Invalid email or password"), {
      statusCode: 401,
    });
  }

  return {
    token: generateToken(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

async function createAccount({ name, email, password }, role) {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);

    const result = await client.query(
      `INSERT INTO public.users
        (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, TRUE)
       RETURNING id, name, email, role, is_active, created_at`,
      [name.trim(), normalizedEmail, passwordHash, role]
    );

    const newUser = result.rows[0];

    // Create an independent default detection configuration.
    await client.query(
      `INSERT INTO public.detection_config
        (user_id, failed_login_threshold, detection_window_minutes)
       VALUES ($1, 4, 5)
       ON CONFLICT (user_id) DO NOTHING`,
      [newUser.id]
    );

    await client.query("COMMIT");

    return newUser;
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      throw Object.assign(
        new Error("Email is already registered"),
        { statusCode: 409 }
      );
    }

    throw error;
  } finally {
    client.release();
  }
}

async function registerUser({ name, email, password }) {
  return createAccount({ name, email, password }, "user");
}

async function registerAdmin({ name, email, password }) {
  return createAccount({ name, email, password }, "admin");
}

module.exports = {
  loginUser,
  loginAdmin: loginUser,
  registerUser,
  registerAdmin,
};
