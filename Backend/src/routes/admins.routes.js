const express = require("express");

const {
  getAdmins,
  createAdminAccount,
  promoteAdminAccount,
  demoteAdminAccount,
  deleteAdminAccount,
} = require("../controllers/admins.controller");

const requireSuperAdmin = require("../middleware/requireSuperAdmin");
const { createAdminSchema } = require("../validators/admins.schema");

const router = express.Router();

// List all admin accounts (Admin + Super Admin)
router.get("/", getAdmins);

// Create a new normal admin account (Admin + Super Admin)
router.post("/", (req, res, next) => {
  const validation = createAdminSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid admin details",
      errors: validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  req.body = validation.data;
  next();
}, createAdminAccount);

// Promote Admin to Super Admin (Super Admin ONLY)
router.patch("/:id/promote", requireSuperAdmin, promoteAdminAccount);

// Demote Super Admin to Admin (Super Admin ONLY)
router.patch("/:id/demote", requireSuperAdmin, demoteAdminAccount);

// Delete an admin account (Admin can delete normal Admins; Super Admin can delete both)
router.delete("/:id", deleteAdminAccount);

module.exports = router;