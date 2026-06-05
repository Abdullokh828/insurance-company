const express = require("express");
const { body, param } = require("express-validator");
const adminController = require("../controllers/adminController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(authMiddleware, requireRole("admin"));
router.get("/dashboard", adminController.dashboard);
router.get("/stats", adminController.stats);
router.get("/applications", adminController.applications);
router.get("/users", adminController.users);
router.get("/policies", adminController.policies);

router.put(
  "/applications/:id/approve",
  [param("id").isInt()],
  validate,
  adminController.approveApplication
);

router.put(
  "/applications/:id/reject",
  [param("id").isInt()],
  validate,
  adminController.rejectApplication
);

router.put("/users/:id/block", [param("id").isInt()], validate, adminController.blockUser);
router.put("/users/:id/unblock", [param("id").isInt()], validate, adminController.unblockUser);

router.put(
  "/policies/:id/status",
  [
    param("id").isInt(),
    body("status").isIn(["active", "expired", "cancelled"]).withMessage("Invalid status")
  ],
  validate,
  adminController.updatePolicyStatus
);

module.exports = router;
