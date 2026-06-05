const express = require("express");
const { body } = require("express-validator");
const contactController = require("../controllers/contactController");
const authMiddleware = require("../middleware/authMiddleware");
const requireRole = require("../middleware/roleMiddleware");
const validate = require("../middleware/validationMiddleware");

const router = express.Router();

router.post(
  "/",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().normalizeEmail().withMessage("Valid email is required"),
    body("message").trim().notEmpty().withMessage("Message is required")
  ],
  validate,
  contactController.createMessage
);

router.get("/", authMiddleware, requireRole("admin"), contactController.listMessages);

module.exports = router;
