const express = require("express");
const { body, param } = require("express-validator");
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();

router.use(authMiddleware);
router.get("/profile", userController.profile);
router.get("/", requireRole("admin"), userController.listUsers);
router.patch(
  "/:id/block",
  requireRole("admin"),
  [param("id").isInt(), body("isBlocked").isBoolean()],
  validate,
  userController.setBlocked
);

module.exports = router;
